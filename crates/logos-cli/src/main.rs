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

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let workspace = Workspace::discover(cli.root.as_deref())?;
    let catalog = Catalog::load(&workspace)?;
    let renderers = logos_server::renderer_ids()?;
    for lesson in &catalog.lessons {
        if !renderers.contains(&lesson.renderer) {
            bail!(
                "No built renderer '{}' for lesson {}. Rebuild the web app.",
                lesson.renderer,
                lesson.id
            );
        }
    }
    let route = match cli.command {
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
    let url = format!("http://{authority}{route}");
    let app = logos_server::app(logos_server::AppState {
        catalog: Arc::new(catalog),
        progress: store,
        authority,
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
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await?;
    Ok(())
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
