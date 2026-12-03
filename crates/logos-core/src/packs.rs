use crate::{
    Catalog, Lesson, Workspace,
    catalog::valid_id,
    content::{Concept, Document, validate_concepts},
};
use anyhow::{Context, Result, bail};
use serde::{Deserialize, Serialize};
use std::{
    collections::BTreeSet,
    path::Path,
    time::{SystemTime, UNIX_EPOCH},
};
pub const CONTENT_API: u32 = 4;
pub fn supports_content_api(version: u32) -> bool {
    (1..=CONTENT_API).contains(&version)
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Entry {
    pub manifest: Lesson,
    pub document: Document,
}
fn required_api(entry: &Entry) -> u32 {
    if entry.document.shared_activity.is_some() {
        return 4;
    }
    if entry
        .document
        .sections
        .iter()
        .any(|s| s.model.is_some() || s.comparison.is_some())
    {
        return 3;
    }
    if entry.manifest.series.is_some()
        || entry
            .document
            .sections
            .iter()
            .any(|section| section.lab.is_some())
    {
        2
    } else {
        1
    }
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Pack {
    pub schema_version: u32,
    pub content_api: u32,
    pub id: String,
    pub version: u32,
    pub title: String,
    pub concepts: Vec<Concept>,
    pub lessons: Vec<Entry>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct InstalledPack {
    pub id: String,
    pub version: u32,
    pub title: String,
    pub content_api: u32,
    pub concepts: Vec<Concept>,
}
pub fn write_new(path: &Path, value: &impl Serialize) -> Result<()> {
    use std::io::Write;
    let mut options = std::fs::OpenOptions::new();
    options.write(true).create_new(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600);
    }
    let mut file = options
        .open(path)
        .context("Choose a new output file; existing files are never overwritten")?;
    file.write_all(&serde_json::to_vec_pretty(value)?)?;
    file.sync_all()?;
    Ok(())
}
pub fn list(workspace: &Workspace) -> Result<Vec<InstalledPack>> {
    let root = workspace.lessons.join("packs");
    if !root.exists() {
        return Ok(vec![]);
    }
    let mut result = vec![];
    for entry in std::fs::read_dir(root)? {
        let path = entry?.path().join("pack.json");
        if path.is_file() {
            result.push(serde_json::from_slice(&std::fs::read(
                workspace.resolve(path.strip_prefix(&workspace.root)?)?,
            )?)?);
        }
    }
    result.sort_by(|a: &InstalledPack, b| a.id.cmp(&b.id));
    Ok(result)
}
pub fn build(
    workspace: &Workspace,
    id: &str,
    title: &str,
    version: u32,
    ids: &[String],
) -> Result<Pack> {
    if !valid_id(id) || title.trim().is_empty() || version == 0 || ids.is_empty() {
        bail!("A pack needs an ID, title, positive version, and lesson IDs");
    }
    let catalog = Catalog::load(workspace)?;
    let mut seen = BTreeSet::new();
    let mut entries = vec![];
    for id in ids {
        if !seen.insert(id) {
            bail!("Duplicate lesson {id}");
        }
        let mut manifest = catalog.find(id).context("Unknown pack lesson")?.clone();
        if manifest.renderer != "document" {
            bail!(
                "{} uses compiled interaction code. Data packs support the document renderer; custom simulation code is shipped with the application.",
                id
            );
        }
        let document = catalog
            .documents
            .get(id)
            .context("Lesson has no document")?
            .clone();
        manifest.standalone = None;
        manifest.content_file = None;
        entries.push(Entry { manifest, document });
    }
    Ok(Pack {
        schema_version: 1,
        content_api: entries.iter().map(required_api).max().unwrap_or(1),
        id: id.into(),
        title: title.into(),
        version,
        concepts: catalog.concepts,
        lessons: entries,
    })
}
pub fn install(workspace: &Workspace, pack: Pack, allow_downgrade: bool) -> Result<()> {
    if pack.schema_version != 1
        || !supports_content_api(pack.content_api)
        || !valid_id(&pack.id)
        || pack.version == 0
        || pack.title.trim().is_empty()
        || pack.lessons.is_empty()
        || pack.lessons.len() > 1000
        || pack
            .lessons
            .iter()
            .any(|e| required_api(e) > pack.content_api)
    {
        bail!("Unsupported or invalid content pack");
    }
    let current = Catalog::load(workspace)?;
    let root = workspace.lessons.join("packs");
    std::fs::create_dir_all(&root)?;
    if !root.canonicalize()?.starts_with(&workspace.root) {
        bail!("Pack directory escapes workspace");
    }
    let destination = root.join(&pack.id);
    let previous = list(workspace)?.into_iter().find(|p| p.id == pack.id);
    if previous.as_ref().is_some_and(|p| p.version >= pack.version) && !allow_downgrade {
        bail!("Pack version must increase; use --allow-downgrade for an intentional rollback");
    }
    if destination.exists() && previous.is_none() {
        bail!("Refusing to replace an unmanaged directory");
    }
    let own_ids: BTreeSet<String> = if destination.exists() {
        let mut ids = BTreeSet::new();
        for entry in std::fs::read_dir(&destination)? {
            let path = entry?.path().join("lesson.json");
            if path.is_file() {
                let lesson: Lesson = serde_json::from_slice(&std::fs::read(
                    workspace.resolve(path.strip_prefix(&workspace.root)?)?,
                )?)?;
                ids.insert(lesson.id);
            }
        }
        ids
    } else {
        BTreeSet::new()
    };
    let mut incoming = BTreeSet::new();
    for entry in &pack.lessons {
        let lesson = &entry.manifest;
        if !valid_id(&lesson.id)
            || !incoming.insert(lesson.id.clone())
            || (current.find(&lesson.id).is_some() && !own_ids.contains(&lesson.id))
        {
            bail!(
                "Pack has a duplicate or conflicting lesson ID: {}",
                lesson.id
            );
        }
        if lesson.renderer != "document" || lesson.standalone.is_some() {
            bail!(
                "Packs contain validated content, never executable modules or workspace resources"
            );
        }
        entry.document.validate()?;
    }
    let mut concepts = current.concepts.clone();
    for c in &pack.concepts {
        if let Some(old) = concepts.iter().find(|x| x.id == c.id) {
            if serde_json::to_value(old)? != serde_json::to_value(c)? {
                bail!("Conflicting concept {}", c.id);
            }
        } else {
            concepts.push(c.clone());
        }
    }
    validate_concepts(&concepts)?;
    // Stage outside the catalogue; a failed validation must leave the active collection intact.
    std::fs::create_dir_all(&workspace.data)?;
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH)?.as_nanos();
    let staging = workspace
        .data
        .join(format!("pack-stage-{}-{nonce}", pack.id));
    std::fs::create_dir(&staging)?;
    let result = (|| -> Result<()> {
        let installed = InstalledPack {
            id: pack.id.clone(),
            version: pack.version,
            title: pack.title,
            content_api: pack.content_api,
            concepts: pack.concepts,
        };
        write_new(&staging.join("pack.json"), &installed)?;
        for entry in pack.lessons {
            let folder = staging.join(&entry.manifest.id);
            std::fs::create_dir(&folder)?;
            let mut lesson = entry.manifest;
            lesson.content_file = Some(
                destination
                    .join(&lesson.id)
                    .join("content.json")
                    .strip_prefix(&workspace.root)?
                    .into(),
            );
            Catalog::validate_lesson(&lesson, workspace)?;
            write_new(&folder.join("lesson.json"), &lesson)?;
            write_new(&folder.join("content.json"), &entry.document)?;
        }
        Ok(())
    })();
    if let Err(error) = result {
        let _ = std::fs::remove_dir_all(&staging);
        return Err(error);
    }
    let archive = workspace
        .data
        .join(format!("pack-previous-{}-{nonce}", pack.id));
    let had_previous = destination.exists();
    if had_previous {
        std::fs::rename(&destination, &archive)?;
    }
    if let Err(error) = std::fs::rename(&staging, &destination) {
        if had_previous {
            std::fs::rename(&archive, &destination)?;
        }
        return Err(error.into());
    }
    if let Err(error) = Catalog::load(workspace) {
        std::fs::remove_dir_all(&destination)?;
        if had_previous {
            std::fs::rename(&archive, &destination)?;
        }
        return Err(error.context("Pack rejected; previous installation restored"));
    }
    Ok(())
}
