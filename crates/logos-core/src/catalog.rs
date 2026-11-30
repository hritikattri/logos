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
    pub suggested_minutes: u32,
    #[serde(default)]
    pub sources: Vec<Source>,
    pub standalone: Option<Standalone>,
}

#[derive(Clone, Debug, Serialize)]
pub struct Catalog {
    pub lessons: Vec<Lesson>,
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
        for entry in WalkDir::new(&workspace.lessons).follow_links(false) {
            let entry = entry?;
            if entry.file_type().is_file() && entry.file_name() == "lesson.json" {
                let lesson: Lesson = serde_json::from_slice(&std::fs::read(entry.path())?)
                    .with_context(|| format!("Invalid manifest: {}", entry.path().display()))?;
                Self::validate_lesson(&lesson, workspace)?;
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
        Ok(Self {
            lessons: lessons.into_values().collect(),
        })
    }

    fn validate_lesson(lesson: &Lesson, workspace: &Workspace) -> Result<()> {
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
        for source in &lesson.sources {
            if source.title.trim().is_empty() || !source.url.starts_with("https://") {
                bail!(
                    "{} has an invalid source; use a title and HTTPS URL",
                    lesson.id
                );
            }
        }
        for item in &lesson.outline {
            if !valid_id(&item.id) || item.title.trim().is_empty() || !ids.insert(&item.id) {
                bail!("Invalid or duplicate outline entry in {}", lesson.id);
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
