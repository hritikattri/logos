use crate::catalog::valid_id;
use anyhow::{Result, bail};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Clone, Debug, Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Concept {
    pub id: String,
    pub title: String,
    pub description: String,
    #[serde(default)]
    pub aliases: Vec<String>,
    #[serde(default)]
    pub prerequisites: Vec<String>,
    #[serde(default)]
    pub related: Vec<String>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Reference {
    pub source_id: String,
    pub locator: String,
    #[serde(default)]
    pub note: String,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ClaimKind {
    Established,
    Model,
    Interpretation,
    Open,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Claim {
    pub id: String,
    pub text: String,
    pub kind: ClaimKind,
    pub part: String,
    pub references: Vec<Reference>,
    #[serde(default)]
    pub assumptions: Vec<String>,
    #[serde(default)]
    pub corrections: Vec<String>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Document {
    pub schema_version: u32,
    pub sections: Vec<Section>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Section {
    pub id: String,
    pub title: String,
    pub paragraphs: Vec<String>,
    #[serde(default)]
    pub equations: Vec<String>,
    #[serde(default)]
    pub question: Option<Question>,
    #[serde(default)]
    pub experiment: Option<VectorExperiment>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct VectorExperiment {
    pub kind: String,
    pub a: [f64; 2],
    pub b: [f64; 2],
    pub first_label: String,
    pub second_label: String,
    #[serde(default)]
    pub unit: String,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Question {
    pub prompt: String,
    pub choices: Vec<String>,
    pub correct: usize,
    pub explanation: String,
}
impl Document {
    pub fn validate(&self) -> Result<()> {
        if self.schema_version != 1 || self.sections.is_empty() || self.sections.len() > 200 {
            bail!("A content document needs schema version 1 and 1–200 sections");
        }
        let mut ids = BTreeSet::new();
        for s in &self.sections {
            if let Some(e) = &s.experiment {
                if e.kind != "vector-addition"
                    || e.a
                        .iter()
                        .chain(&e.b)
                        .any(|v| !v.is_finite() || v.abs() > 2.)
                    || e.first_label.is_empty()
                    || e.second_label.is_empty()
                    || e.first_label.len() > 60
                    || e.second_label.len() > 60
                    || e.unit.len() > 30
                {
                    bail!("Invalid or unsupported experiment in {}", s.id);
                }
            }
            if !valid_id(&s.id)
                || !ids.insert(&s.id)
                || s.title.trim().is_empty()
                || s.paragraphs.is_empty()
                || s.paragraphs.iter().any(|p| p.trim().is_empty())
            {
                bail!("Invalid or duplicate content section {}", s.id);
            }
            if let Some(q) = &s.question {
                if q.prompt.trim().is_empty()
                    || q.choices.len() < 2
                    || q.choices.len() > 8
                    || q.correct >= q.choices.len()
                    || q.explanation.trim().is_empty()
                    || q.choices.iter().any(|c| c.trim().is_empty())
                {
                    bail!("Invalid check in section {}", s.id);
                }
            }
        }
        Ok(())
    }
}
pub fn validate_concepts(concepts: &[Concept]) -> Result<()> {
    let map: BTreeMap<_, _> = concepts.iter().map(|c| (c.id.as_str(), c)).collect();
    if map.len() != concepts.len() {
        bail!("Duplicate concept ID");
    }
    for c in concepts {
        if !valid_id(&c.id) || c.title.trim().is_empty() || c.description.trim().is_empty() {
            bail!("Invalid concept {}", c.id);
        }
        for id in c.prerequisites.iter().chain(&c.related) {
            if !map.contains_key(id.as_str()) || id == &c.id {
                bail!("Unknown or self-referencing concept {id}");
            }
        }
    }
    fn visit<'a>(
        id: &'a str,
        map: &BTreeMap<&'a str, &'a Concept>,
        active: &mut BTreeSet<&'a str>,
        done: &mut BTreeSet<&'a str>,
    ) -> Result<()> {
        if done.contains(id) {
            return Ok(());
        }
        if !active.insert(id) {
            bail!("Concept prerequisite cycle at {id}");
        }
        for p in &map[id].prerequisites {
            visit(p, map, active, done)?;
        }
        active.remove(id);
        done.insert(id);
        Ok(())
    }
    let (mut active, mut done) = (BTreeSet::new(), BTreeSet::new());
    for id in map.keys() {
        visit(id, &map, &mut active, &mut done)?;
    }
    Ok(())
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Migration {
    pub from: u32,
    pub to: u32,
    pub operations: Vec<Operation>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
pub enum Operation {
    Rename {
        from: String,
        to: String,
    },
    Default {
        path: String,
        value: serde_json::Value,
    },
    Set {
        path: String,
        value: serde_json::Value,
    },
    Remove {
        path: String,
    },
}
fn segments(path: &str) -> Result<Vec<String>> {
    if !path.starts_with('/') || path == "/" {
        bail!("Migration paths must be nonempty JSON pointers");
    }
    let parts: Vec<_> = path[1..]
        .split('/')
        .map(|p| p.replace("~1", "/").replace("~0", "~"))
        .collect();
    if parts.iter().any(|s| s.is_empty() || s == "__proto__") {
        bail!("Invalid migration path");
    }
    Ok(parts)
}
fn put(
    state: &mut serde_json::Value,
    path: &str,
    value: Option<serde_json::Value>,
    only_missing: bool,
) -> Result<()> {
    let parts = segments(path)?;
    let mut node = state;
    for part in &parts[..parts.len() - 1] {
        let map = node
            .as_object_mut()
            .ok_or_else(|| anyhow::anyhow!("Migration traverses a non-object"))?;
        node = map
            .entry(part.clone())
            .or_insert_with(|| serde_json::json!({}));
    }
    let map = node
        .as_object_mut()
        .ok_or_else(|| anyhow::anyhow!("Migration target is not an object"))?;
    let key = parts.last().unwrap();
    match value {
        Some(v) => {
            if !only_missing || !map.contains_key(key) {
                map.insert(key.clone(), v);
            }
        }
        None => {
            map.remove(key);
        }
    }
    Ok(())
}
pub fn migrate(
    state: &serde_json::Value,
    from: u32,
    to: u32,
    rules: &[Migration],
) -> Result<serde_json::Value> {
    if from > to {
        bail!("Cannot migrate a newer checkpoint backwards");
    }
    let mut next = state.clone();
    for version in from..to {
        let rule = rules
            .iter()
            .find(|r| r.from == version && r.to == version + 1)
            .ok_or_else(|| anyhow::anyhow!("No migration from checkpoint {version}"))?;
        for op in &rule.operations {
            match op {
                Operation::Rename { from, to } => {
                    segments(from)?;
                    segments(to)?;
                    if from == to || to.starts_with(&format!("{from}/")) {
                        bail!("A rename cannot move a value inside itself");
                    }
                    if let Some(value) = next.pointer(from).cloned() {
                        if next.pointer(to).is_some() {
                            bail!("Migration would overwrite {to}");
                        }
                        put(&mut next, to, Some(value), false)?;
                        put(&mut next, from, None, false)?;
                    }
                }
                Operation::Default { path, value } => {
                    put(&mut next, path, Some(value.clone()), true)?
                }
                Operation::Set { path, value } => put(&mut next, path, Some(value.clone()), false)?,
                Operation::Remove { path } => put(&mut next, path, None, false)?,
            }
        }
    }
    if !next.is_object() || serde_json::to_vec(&next)?.len() > 65_536 {
        bail!("Migrated checkpoint is invalid or too large");
    }
    Ok(next)
}
