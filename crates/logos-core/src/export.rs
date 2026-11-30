use crate::{Lesson, Workspace};
use anyhow::{Context, Result, bail};
use std::{collections::BTreeMap, path::Path};
use walkdir::WalkDir;

/// Export only explicitly authored public resources. Never traverse the workspace wholesale.
pub fn standalone(workspace: &Workspace, lesson: &Lesson, output: &Path) -> Result<()> {
    let export = lesson
        .standalone
        .as_ref()
        .context("This lesson has no standalone edition")?;
    if output.exists() {
        bail!("Output already exists; choose a new directory");
    }
    let entry = export.entry.to_str().context("Export entry is not UTF-8")?;
    if entry.contains(['"', '\'', '<', '>', '&', '%', '?', '#', ';', '\\'])
        || entry.chars().any(char::is_whitespace)
    {
        bail!("Export entry must be a URL-safe relative HTML path");
    }
    let mut files = BTreeMap::new();
    for resource in &export.resources {
        let mut component = workspace.root.clone();
        for part in resource.components() {
            component.push(part);
            if component.symlink_metadata()?.file_type().is_symlink() {
                bail!("Standalone resources cannot contain symlinks");
            }
        }
        let source = workspace.resolve(resource)?;
        let data = workspace
            .data
            .canonicalize()
            .unwrap_or_else(|_| workspace.data.clone());
        for entry in WalkDir::new(&source).follow_links(false) {
            let entry = entry?;
            if entry.path().starts_with(&data) {
                bail!("Personal progress cannot be included in a public lesson export");
            }
            if entry.file_type().is_symlink() {
                bail!("Standalone resources cannot contain symlinks");
            }
            if entry.file_type().is_file() {
                let relative = entry.path().strip_prefix(&workspace.root)?.to_path_buf();
                files.insert(relative, entry.path().to_path_buf());
            }
        }
    }
    if !files.contains_key(&export.entry) {
        bail!("Export entry is missing from its resources");
    }
    if files.contains_key(Path::new("index.html")) && export.entry != Path::new("index.html") {
        bail!("The export launcher needs index.html; remove that unrelated resource");
    }
    // mkdir is exclusive: an existing directory is never merged or overwritten.
    std::fs::create_dir(output).context("Cannot create export directory; its parent must exist")?;
    for (relative, source) in files {
        let target = output.join(relative);
        std::fs::create_dir_all(target.parent().context("Invalid export target")?)?;
        std::fs::copy(source, target)?;
    }
    if export.entry != Path::new("index.html") {
        std::fs::write(
            output.join("index.html"),
            format!(
                "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta http-equiv=\"refresh\" content=\"0;url={entry}\"><title>Logos lesson</title><a href=\"{entry}\">Open the lesson</a></html>"
            ),
        )?;
    }
    Ok(())
}
