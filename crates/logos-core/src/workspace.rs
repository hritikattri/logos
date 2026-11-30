use anyhow::{Context, Result, bail};
use serde::Deserialize;
use std::path::{Component, Path, PathBuf};

#[derive(Clone, Debug)]
pub struct Workspace {
    pub root: PathBuf,
    pub lessons: PathBuf,
    pub data: PathBuf,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Config {
    workspace: Paths,
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Paths {
    lessons: PathBuf,
    data: PathBuf,
}

pub fn relative_path(path: &Path) -> Result<()> {
    if path.as_os_str().is_empty()
        || path
            .components()
            .any(|part| !matches!(part, Component::Normal(_)))
    {
        bail!(
            "Expected a nonempty relative path without '.' or '..': {}",
            path.display()
        );
    }
    Ok(())
}

impl Workspace {
    pub fn discover(explicit: Option<&Path>) -> Result<Self> {
        let start = match explicit {
            Some(path) => path.to_path_buf(),
            None => std::env::var_os("LOGOS_ROOT")
                .map(PathBuf::from)
                .unwrap_or(std::env::current_dir()?),
        };
        let root = if explicit.is_some() || std::env::var_os("LOGOS_ROOT").is_some() {
            start.canonicalize()?
        } else {
            start
                .ancestors()
                .find(|p| p.join("logos.toml").is_file())
                .context("No logos.toml found. Run inside Logos or use --root PATH.")?
                .canonicalize()?
        };
        let config: Config = toml::from_str(
            &std::fs::read_to_string(root.join("logos.toml"))
                .context("Could not read logos.toml")?,
        )?;
        relative_path(&config.workspace.lessons)?;
        relative_path(&config.workspace.data)?;
        let lessons = root.join(config.workspace.lessons).canonicalize()?;
        if !lessons.starts_with(&root) {
            bail!("Lesson directory must stay inside the workspace");
        }
        let data = root.join(config.workspace.data);
        // Reject a symlink escape before creating the data directory.
        let ancestor = data
            .ancestors()
            .find(|p| p.exists())
            .context("Invalid data path")?;
        if !ancestor.canonicalize()?.starts_with(&root) {
            bail!("Data directory must stay inside the workspace");
        }
        Ok(Self {
            root,
            lessons,
            data,
        })
    }

    pub fn resolve(&self, path: &Path) -> Result<PathBuf> {
        relative_path(path)?;
        let resolved = self.root.join(path).canonicalize()?;
        if !resolved.starts_with(&self.root) {
            bail!("Resource escapes workspace: {}", path.display());
        }
        Ok(resolved)
    }

    /// Refuse to follow a database or sidecar symlink outside this workspace.
    pub fn progress_path(&self) -> Result<PathBuf> {
        let database = self.data.join("progress.sqlite3");
        for filename in [
            "progress.sqlite3",
            "progress.sqlite3-wal",
            "progress.sqlite3-shm",
        ] {
            let candidate = self.data.join(filename);
            if candidate.symlink_metadata().is_ok()
                && !candidate.canonicalize()?.starts_with(&self.root)
            {
                bail!("Progress storage must stay inside the workspace");
            }
        }
        Ok(database)
    }
}
