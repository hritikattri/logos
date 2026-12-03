use crate::content::{Claim, Concept, Document, Migration, validate_concepts};
use crate::workspace::{Workspace, relative_path};
use anyhow::{Context, Result, bail};
use serde::{Deserialize, Serialize};
use std::{collections::BTreeMap, collections::BTreeSet, path::PathBuf};
use walkdir::WalkDir;

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct OutlineItem {
    pub id: String,
    pub title: String,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Standalone {
    pub entry: PathBuf,
    pub resources: Vec<PathBuf>,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Source {
    #[serde(default)]
    pub id: String,
    pub title: String,
    pub url: String,
    pub note: String,
}

#[derive(Clone, Copy, Debug, Default, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum Collection {
    #[default]
    Learn,
    Research,
    Workshop,
}

#[derive(Clone, Copy, Debug, Default, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum Format {
    #[default]
    Lesson,
    Video,
    Paper,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Lesson {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub series: Option<Series>,
    #[serde(default)]
    pub concepts: Vec<String>,
    #[serde(default)]
    pub claims: Vec<Claim>,
    #[serde(default)]
    pub migrations: Vec<Migration>,
    #[serde(default)]
    pub content_file: Option<PathBuf>,
    pub schema_version: u32,
    pub id: String,
    pub version: u32,
    pub checkpoint_version: u32,
    pub renderer: String,
    pub title: String,
    pub subtitle: String,
    pub description: String,
    pub subject: String,
    pub topic: String,
    #[serde(default)]
    pub collection: Collection,
    #[serde(default)]
    pub format: Format,
    pub tags: Vec<String>,
    pub objectives: Vec<String>,
    pub prerequisites: Vec<String>,
    pub preparation: Vec<String>,
    pub outline: Vec<OutlineItem>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub activities: Vec<OutlineItem>,
    pub suggested_minutes: u32,
    #[serde(default)]
    pub sources: Vec<Source>,
    pub standalone: Option<Standalone>,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Series {
    pub id: String,
    pub title: String,
    pub position: u32,
    pub total: u32,
}

#[derive(Clone, Debug, Default, Serialize)]
pub struct Catalog {
    pub lessons: Vec<Lesson>,
    pub concepts: Vec<Concept>,
    #[serde(skip)]
    pub documents: BTreeMap<String, Document>,
}

pub fn valid_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 100
        && id.bytes().next().is_some_and(|b| b.is_ascii_lowercase())
        && id
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-')
}

impl Catalog {
    pub fn load(workspace: &Workspace) -> Result<Self> {
        let mut lessons = BTreeMap::new();
        let mut documents = BTreeMap::new();
        for entry in WalkDir::new(&workspace.lessons).follow_links(false) {
            let entry = entry?;
            if entry.file_type().is_file() && entry.file_name() == "lesson.json" {
                let lesson: Lesson = serde_json::from_slice(&std::fs::read(entry.path())?)
                    .with_context(|| format!("Invalid manifest: {}", entry.path().display()))?;
                Self::validate_lesson(&lesson, workspace)?;
                if let Some(path) = &lesson.content_file {
                    let resolved = workspace.resolve(path)?;
                    if !resolved.starts_with(&workspace.lessons) {
                        bail!("Content documents must stay inside the lesson directory");
                    }
                    let document: Document = serde_json::from_slice(&std::fs::read(resolved)?)?;
                    document.validate()?;
                    if document.sections.iter().map(|s| &s.id).collect::<Vec<_>>()
                        != lesson.outline.iter().map(|s| &s.id).collect::<Vec<_>>()
                    {
                        bail!("{} content sections must match its outline", lesson.id);
                    }
                    documents.insert(lesson.id.clone(), document);
                }
                if lessons.insert(lesson.id.clone(), lesson).is_some() {
                    bail!("Duplicate lesson ID in {}", entry.path().display());
                }
            }
        }
        for lesson in lessons.values() {
            for prerequisite in &lesson.prerequisites {
                if !lessons.contains_key(prerequisite) {
                    bail!(
                        "{} references missing prerequisite {}",
                        lesson.id,
                        prerequisite
                    );
                }
            }
        }
        fn visit<'a>(
            id: &'a str,
            map: &'a BTreeMap<String, Lesson>,
            visiting: &mut BTreeSet<&'a str>,
            done: &mut BTreeSet<&'a str>,
        ) -> Result<()> {
            if done.contains(id) {
                return Ok(());
            }
            if !visiting.insert(id) {
                bail!("Prerequisite cycle involving {id}");
            }
            for next in &map[id].prerequisites {
                visit(next, map, visiting, done)?;
            }
            visiting.remove(id);
            done.insert(id);
            Ok(())
        }
        let (mut visiting, mut done) = (BTreeSet::new(), BTreeSet::new());
        for id in lessons.keys() {
            visit(id, &lessons, &mut visiting, &mut done)?;
        }
        let mut concepts: Vec<Concept> = if workspace.root.join("concepts.json").is_file() {
            serde_json::from_slice(&std::fs::read(
                workspace.resolve(std::path::Path::new("concepts.json"))?,
            )?)?
        } else {
            vec![]
        };
        // Installed packs contribute definitions through an explicit data-only manifest.
        let packs = workspace.lessons.join("packs");
        if packs.is_dir() {
            for entry in std::fs::read_dir(packs)? {
                let entry = entry?;
                let path = entry.path().join("pack.json");
                if path.is_file() {
                    let relative = path.strip_prefix(&workspace.root)?;
                    let pack: crate::packs::InstalledPack =
                        serde_json::from_slice(&std::fs::read(workspace.resolve(relative)?)?)?;
                    if !crate::packs::supports_content_api(pack.content_api)
                        || !valid_id(&pack.id)
                        || pack.version == 0
                    {
                        bail!("Installed pack is incompatible with this content API");
                    }
                    for c in pack.concepts {
                        if let Some(existing) = concepts.iter().find(|x| x.id == c.id) {
                            if serde_json::to_value(existing)? != serde_json::to_value(&c)? {
                                bail!("Conflicting definition for concept {}", c.id);
                            }
                        } else {
                            concepts.push(c);
                        }
                    }
                }
            }
        }
        validate_concepts(&concepts)?;
        for lesson in lessons.values() {
            for id in &lesson.concepts {
                if !concepts.iter().any(|c| &c.id == id) {
                    bail!("{} references unknown concept {id}", lesson.id);
                }
            }
        }
        Ok(Self {
            lessons: lessons.into_values().collect(),
            concepts,
            documents,
        })
    }

    pub(crate) fn validate_lesson(lesson: &Lesson, workspace: &Workspace) -> Result<()> {
        if lesson.schema_version != 1
            || lesson.version == 0
            || lesson.checkpoint_version == 0
            || !valid_id(&lesson.id)
            || !valid_id(&lesson.renderer)
        {
            bail!("Invalid ID or unsupported manifest version: {}", lesson.id);
        }
        for (name, value) in [
            ("title", &lesson.title),
            ("subject", &lesson.subject),
            ("topic", &lesson.topic),
            ("description", &lesson.description),
        ] {
            if value.trim().is_empty() {
                bail!("{} has an empty {name}", lesson.id);
            }
        }
        if lesson.objectives.is_empty()
            || lesson.outline.is_empty()
            || lesson.suggested_minutes == 0
        {
            bail!(
                "{} needs objectives, an outline, and a suggested session length",
                lesson.id
            );
        }
        let mut ids = BTreeSet::new();
        let mut source_ids = BTreeSet::new();
        for source in &lesson.sources {
            if !source.id.is_empty() && (!valid_id(&source.id) || !source_ids.insert(&source.id)) {
                bail!("Invalid or duplicate source ID in {}", lesson.id);
            }
            if source.title.trim().is_empty() || !source.url.starts_with("https://") {
                bail!(
                    "{} has an invalid source; use a title and HTTPS URL",
                    lesson.id
                );
            }
        }
        for item in lesson.outline.iter().chain(&lesson.activities) {
            if !valid_id(&item.id) || item.title.trim().is_empty() || !ids.insert(&item.id) {
                bail!("Invalid or duplicate outline entry in {}", lesson.id);
            }
        }
        let mut claims = BTreeSet::new();
        for claim in &lesson.claims {
            if !valid_id(&claim.id)
                || !claims.insert(&claim.id)
                || claim.text.trim().is_empty()
                || !lesson
                    .outline
                    .iter()
                    .chain(&lesson.activities)
                    .any(|s| s.id == claim.part)
                || claim.references.is_empty()
            {
                bail!("Invalid claim in {}", lesson.id);
            }
            for reference in &claim.references {
                if !source_ids.contains(&reference.source_id) || reference.locator.trim().is_empty()
                {
                    bail!("Claim {} has an invalid source reference", claim.id);
                }
            }
        }
        let mut from = BTreeSet::new();
        for migration in &lesson.migrations {
            if migration.from == 0
                || migration.from.checked_add(1) != Some(migration.to)
                || migration.to > lesson.checkpoint_version
                || !from.insert(migration.from)
            {
                bail!("Invalid migration chain in {}", lesson.id);
            }
        }
        if lesson.renderer == "document" && lesson.content_file.is_none() {
            bail!("Document renderer needs content_file");
        }
        if let Some(series) = &lesson.series {
            if !valid_id(&series.id)
                || series.title.trim().is_empty()
                || series.position == 0
                || series.position > series.total
                || series.total > 200
            {
                bail!("Invalid series position in {}", lesson.id);
            }
        }
        if let Some(export) = &lesson.standalone {
            if !workspace.resolve(&export.entry)?.is_file() {
                bail!("Export entry is not a file");
            }
            if !export.resources.iter().any(|p| export.entry.starts_with(p)) {
                bail!("Export entry must be included in resources");
            }
            for path in &export.resources {
                relative_path(path)?;
                workspace.resolve(path)?;
            }
        }
        Ok(())
    }

    pub fn find(&self, id: &str) -> Option<&Lesson> {
        self.lessons.iter().find(|lesson| lesson.id == id)
    }

    pub fn search(&self, query: &str) -> Vec<&Lesson> {
        let terms: Vec<_> = query.split_whitespace().map(str::to_lowercase).collect();
        self.lessons
            .iter()
            .filter(|lesson| {
                let haystack = format!(
                    "{} {} {} {} {} {} {}",
                    lesson.id,
                    lesson.title,
                    lesson.description,
                    lesson.subject,
                    lesson.topic,
                    lesson.tags.join(" "),
                    lesson.objectives.join(" ")
                )
                .to_lowercase();
                terms.iter().all(|term| haystack.contains(term))
            })
            .collect()
    }
}

#[cfg(test)]
mod activity_tests {
    use super::Lesson;

    #[test]
    fn original_manifests_do_not_require_activity_metadata() {
        let lesson: Lesson =
            serde_json::from_str(include_str!("../../../lessons/la-vectors/lesson.json")).unwrap();
        assert!(lesson.activities.is_empty());
        assert!(
            serde_json::to_value(lesson)
                .unwrap()
                .get("activities")
                .is_none()
        );
    }

    #[test]
    fn activity_metadata_roundtrips_without_replacing_reading_sections() {
        let lesson: Lesson = serde_json::from_str(include_str!(
            "../../../lessons/la-cross-products/lesson.json"
        ))
        .unwrap();
        assert_eq!(lesson.outline[0].id, "start");
        assert_eq!(lesson.activities[0].id, "cross");
        assert_eq!(lesson.activities[1].id, "inverse");
        let restored: Lesson =
            serde_json::from_value(serde_json::to_value(lesson).unwrap()).unwrap();
        assert_eq!(restored.outline.len(), 6);
        assert_eq!(restored.activities.len(), 2);
    }
}
