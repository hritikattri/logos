use anyhow::{Context, Result, bail};
use clap::{Parser, Subcommand};
use logos_core::{Catalog, ProgressStore, Workspace};
use std::{path::PathBuf, sync::Arc};

#[derive(Parser)]
#[command(
    name = "logos",
    version,
    about = "A local workbench for understanding."
)]
struct Cli {
    /// Workspace containing logos.toml (or set LOGOS_ROOT).
    #[arg(long, global = true)]
    root: Option<PathBuf>,
    /// Serve without opening a browser.
    #[arg(long, global = true)]
    no_open: bool,
    /// Loopback port; 0 selects an available port.
    #[arg(long, default_value_t = 0, global = true)]
    port: u16,
    #[command(subcommand)]
    command: Option<Command>,
}
#[derive(Subcommand)]
enum Command {
    /// Create a lesson package. Data lessons run immediately; --interactive also adds React source.
    New {
        id: String,
        #[arg(long)]
        title: String,
        #[arg(long)]
        subject: String,
        #[arg(long)]
        topic: String,
        #[arg(long)]
        interactive: bool,
    },
    /// Preview a lesson; data edits reload live. --interactive starts Vite for React edits.
    Preview {
        id: String,
        /// Open a registered model on its own, without saving lesson progress.
        #[arg(long)]
        model: bool,
        #[arg(long)]
        interactive: bool,
    },
    /// Export portable checkpoints, reflections, and recovery history to a new private file.
    Backup {
        #[arg(short, long)]
        output: PathBuf,
    },
    /// Restore a backup; existing records are skipped unless --replace is explicit.
    Restore {
        file: PathBuf,
        #[arg(long)]
        replace: bool,
        #[arg(long)]
        dry_run: bool,
    },
    /// Build, install, and inspect versioned data lesson collections.
    Pack {
        #[command(subcommand)]
        command: PackCommand,
    },
    /// Review changed lessons on this machine and open the findings.
    Review {
        /// Optional lesson IDs (or @dyson-review). Defaults to working-tree changes.
        #[arg(conflicts_with = "all")]
        ids: Vec<String>,
        #[arg(long)]
        all: bool,
    },
    /// Open the lesson library.
    Serve,
    /// List available lessons.
    List {
        #[arg(long)]
        json: bool,
    },
    /// Search lesson titles, subjects, tags, and objectives.
    Search { query: String },
    /// Open a lesson by its ID.
    Open { id: String },
    /// Reopen the most recently saved lesson.
    Resume,
    /// Inspect saved checkpoints; --json includes reflections for portable backups.
    Progress {
        #[arg(long)]
        json: bool,
    },
    /// Validate lesson manifests, prerequisites, assets, and renderers.
    Check,
    /// Export a standalone HTML lesson edition, without personal records.
    Export {
        id: String,
        #[arg(short, long)]
        output: PathBuf,
    },
}
#[derive(Subcommand)]
enum PackCommand {
    List,
    Build {
        id: String,
        #[arg(long)]
        title: String,
        #[arg(long, default_value_t = 1)]
        version: u32,
        #[arg(long, value_delimiter = ',', required = true)]
        lessons: Vec<String>,
        #[arg(short, long)]
        output: PathBuf,
    },
    Install {
        file: PathBuf,
        #[arg(long)]
        allow_downgrade: bool,
    },
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let workspace = Workspace::discover(cli.root.as_deref())?;
    let catalog = Catalog::load(&workspace)?;
    let preview = matches!(&cli.command, Some(Command::Preview { .. }));
    let interactive_preview = matches!(
        &cli.command,
        Some(Command::Preview {
            interactive: true,
            ..
        })
    );
    let requires_built = matches!(
        &cli.command,
        None | Some(Command::Serve | Command::Open { .. } | Command::Resume)
    );
    let renderers = logos_server::renderer_ids()?;
    for lesson in &catalog.lessons {
        if requires_built && !renderers.contains(&lesson.renderer) {
            bail!(
                "No built renderer '{}' for lesson {}. Rebuild the web app.",
                lesson.renderer,
                lesson.id
            );
        }
    }
    let route = match cli.command {
        Some(Command::Review { ids, all }) => {
            let mut reviewer = local_reviewer(&workspace)?;
            reviewer.args(ids);
            if all {
                reviewer.arg("--all");
            }
            let status = reviewer
                .status()
                .context("Start the local editorial reviewer")?;
            if !status.success() && status.code() != Some(3) {
                bail!("Local review did not complete");
            }
            if cli.no_open {
                if !status.success() {
                    bail!("Review found passages that need revision");
                }
                return Ok(());
            }
            "/author/review".into()
        }
        Some(Command::New {
            id,
            title,
            subject,
            topic,
            interactive,
        }) => {
            let path = logos_core::authoring::create(
                &workspace,
                &id,
                &title,
                &subject,
                &topic,
                interactive,
            )?;
            println!(
                "Created {}\nPreview: logos preview {}{}",
                path.display(),
                id,
                if interactive { " --interactive" } else { "" }
            );
            return Ok(());
        }
        Some(Command::Backup { output }) => {
            let database = workspace.progress_path()?;
            let store = if database.exists() {
                ProgressStore::open(&database)?
            } else {
                ProgressStore::memory()?
            };
            logos_core::packs::write_new(&output, &store.backup()?)?;
            println!("Saved private progress backup to {}", output.display());
            return Ok(());
        }
        Some(Command::Restore {
            file,
            replace,
            dry_run,
        }) => {
            let backup: logos_core::progress::Backup =
                serde_json::from_slice(&std::fs::read(&file)?)?;
            std::fs::create_dir_all(&workspace.data)?;
            let store = ProgressStore::open(&workspace.progress_path()?)?;
            let report = store.restore(backup, replace, dry_run)?;
            println!(
                "{}{} record(s); {} existing record(s) skipped",
                if dry_run {
                    "Would restore "
                } else {
                    "Restored "
                },
                report.restored,
                report.skipped
            );
            return Ok(());
        }
        Some(Command::Pack { command }) => {
            match command {
                PackCommand::List => {
                    for pack in logos_core::packs::list(&workspace)? {
                        println!("{} · version {} · {}", pack.id, pack.version, pack.title);
                    }
                }
                PackCommand::Build {
                    id,
                    title,
                    version,
                    lessons,
                    output,
                } => {
                    let pack =
                        logos_core::packs::build(&workspace, &id, &title, version, &lessons)?;
                    logos_core::packs::write_new(&output, &pack)?;
                    println!("Built {}", output.display());
                }
                PackCommand::Install {
                    file,
                    allow_downgrade,
                } => {
                    let pack = serde_json::from_slice(&std::fs::read(file)?)?;
                    logos_core::packs::install(&workspace, pack, allow_downgrade)?;
                    println!("Installed collection. Refresh Logos to load it.");
                }
            }
            return Ok(());
        }
        Some(Command::Preview {
            id, model: true, ..
        }) => {
            logos_core::content::registered_model(&id).context("Unknown experiment ID")?;
            format!("/author/experiments?model={id}")
        }
        Some(Command::Preview { id, .. }) => {
            let lesson = catalog.find(&id).context("Unknown lesson ID")?;
            if lesson.renderer != "document" && !interactive_preview {
                bail!("Use logos preview {id} --interactive for a coded lesson");
            }
            if let Ok(mut reviewer) = local_reviewer(&workspace) {
                let mut child = reviewer.arg("--if-stale").arg(&id).spawn()?;
                std::thread::spawn(move || {
                    let _ = child.wait();
                });
            }
            format!("/lesson/{id}?preview=1")
        }
        Some(Command::List { json }) => {
            if json {
                println!("{}", serde_json::to_string_pretty(&catalog)?);
            } else {
                for lesson in &catalog.lessons {
                    println!("{:<30} {} · {}", lesson.id, lesson.subject, lesson.title);
                }
            }
            return Ok(());
        }
        Some(Command::Search { query }) => {
            let found = catalog.search(&query);
            if found.is_empty() {
                println!("No lessons match {query:?}");
            }
            for lesson in found {
                println!("{:<30} {}", lesson.id, lesson.title);
            }
            return Ok(());
        }
        Some(Command::Check) => {
            for lesson in &catalog.lessons {
                if !renderers.contains(&lesson.renderer)
                    && !workspace
                        .root
                        .join("web/src/lessons")
                        .join(&lesson.renderer)
                        .join("Lesson.tsx")
                        .is_file()
                {
                    bail!("Missing renderer {} for {}", lesson.renderer, lesson.id);
                }
            }
            println!(
                "✓ {} lesson(s): manifests, prerequisites, resources, and renderers are valid.",
                catalog.lessons.len()
            );
            return Ok(());
        }
        Some(Command::Progress { json }) => {
            let database = workspace.progress_path()?;
            let records = if database.exists() {
                ProgressStore::open(&database)?.list()?
            } else {
                vec![]
            };
            if json {
                println!("{}", serde_json::to_string_pretty(&records)?);
            } else if records.is_empty() {
                println!("No saved practice yet. Open a lesson with logos.");
            } else {
                for record in records {
                    println!("{:<30} {}", record.lesson_id, record.location);
                }
            }
            return Ok(());
        }
        Some(Command::Export { id, output }) => {
            let lesson = catalog
                .find(&id)
                .context("Unknown lesson ID. Use logos list.")?;
            logos_core::export::standalone(&workspace, lesson, &output)?;
            println!(
                "Exported {} to {}\nOpen index.html. Your reflections and checkpoints are excluded.",
                lesson.title,
                output.display()
            );
            return Ok(());
        }
        Some(Command::Open { id }) => {
            catalog
                .find(&id)
                .context("Unknown lesson ID. Use logos list.")?;
            format!("/lesson/{id}")
        }
        Some(Command::Resume) => {
            let db = workspace.progress_path()?;
            if db.exists() {
                ProgressStore::open(&db)?
                    .list()?
                    .iter()
                    .find(|p| catalog.find(&p.lesson_id).is_some())
                    .map(|p| format!("/lesson/{}", p.lesson_id))
                    .unwrap_or_else(|| "/".into())
            } else {
                "/".into()
            }
        }
        Some(Command::Serve) | None => "/".into(),
    };
    std::fs::create_dir_all(&workspace.data)?;
    let store = ProgressStore::open(&workspace.progress_path()?)?;
    let listener = tokio::net::TcpListener::bind((std::net::Ipv4Addr::LOCALHOST, cli.port))
        .await
        .context("Could not bind the local port. Try --port 0.")?;
    let authority = listener.local_addr()?.to_string();
    let mut vite = None;
    let url = if interactive_preview {
        let status = std::process::Command::new("node")
            .arg(workspace.root.join("web/scripts/catalog.mjs"))
            .current_dir(&workspace.root)
            .status()?;
        if !status.success() {
            bail!("Could not generate the authoring registry");
        }
        let probe = std::net::TcpListener::bind((std::net::Ipv4Addr::LOCALHOST, 0))?;
        let web_port = probe.local_addr()?.port();
        drop(probe);
        let mut child = std::process::Command::new("node")
            .arg(workspace.root.join("web/node_modules/vite/bin/vite.js"))
            .args([
                "--host",
                "127.0.0.1",
                "--port",
                &web_port.to_string(),
                "--strictPort",
            ])
            .env("LOGOS_API_URL", format!("http://{authority}"))
            .current_dir(workspace.root.join("web"))
            .spawn()?;
        let address = std::net::SocketAddr::from((std::net::Ipv4Addr::LOCALHOST, web_port));
        let mut ready = false;
        for _ in 0..200 {
            if std::net::TcpStream::connect_timeout(&address, std::time::Duration::from_millis(50))
                .is_ok()
            {
                ready = true;
                break;
            }
            if child.try_wait()?.is_some() {
                bail!("The authoring server exited before starting");
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        if !ready {
            let _ = child.kill();
            let _ = child.wait();
            bail!("The authoring server did not start in time");
        }
        vite = Some(child);
        format!("http://127.0.0.1:{web_port}{route}")
    } else {
        format!("http://{authority}{route}")
    };
    let app = logos_server::app(logos_server::AppState {
        catalog: Arc::new(catalog),
        progress: store,
        authority,
        workspace: Some(workspace.clone()),
        preview,
    });
    println!(
        "\n  logos · a workbench for understanding\n\n  {url}\n\n  Workspace: {}\n  Progress:  {}\n  Ctrl+C to stop.\n",
        workspace.root.display(),
        workspace.data.display()
    );
    if !cli.no_open {
        if let Err(error) = open_browser(&url) {
            eprintln!("Could not open your browser ({error}). Open the address above.");
        }
    }
    axum::serve(listener, app)
        .with_graceful_shutdown(async move {
            let _ = tokio::signal::ctrl_c().await;
            if let Some(mut child) = vite {
                let _ = child.kill();
                let _ = child.wait();
            }
        })
        .await?;
    Ok(())
}

fn local_reviewer(workspace: &Workspace) -> Result<std::process::Command> {
    // Opening an imported workspace must never execute Python supplied by that workspace.
    let checkout = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../..")
        .canonicalize()?;
    if workspace.root.canonicalize()? != checkout {
        bail!("Run editorial review in the Logos source checkout");
    }
    let mut command = std::process::Command::new("python3");
    command
        .arg(checkout.join("scripts/local-review.py"))
        .current_dir(checkout);
    Ok(command)
}

fn open_browser(url: &str) -> std::io::Result<()> {
    #[cfg(target_os = "linux")]
    let mut command = std::process::Command::new("xdg-open");
    #[cfg(target_os = "macos")]
    let mut command = std::process::Command::new("open");
    #[cfg(target_os = "windows")]
    let mut command = {
        let mut command = std::process::Command::new("rundll32");
        command.arg("url.dll,FileProtocolHandler");
        command
    };
    command
        .arg(url)
        .stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .spawn()?;
    Ok(())
}
