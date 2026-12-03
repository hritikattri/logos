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
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub shared_activity: Option<String>,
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
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub equation_explanations: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub sequence: Vec<ReadingFrame>,
    #[serde(default)]
    pub question: Option<Question>,
    #[serde(default)]
    pub experiment: Option<VectorExperiment>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub lab: Option<ExplorationLab>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub model: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub comparison: Option<Comparison>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Comparison {
    pub title: String,
    pub choices: Vec<ComparisonChoice>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ComparisonChoice {
    pub label: String,
    pub steps: Vec<String>,
    pub explanation: String,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ReadingFrame {
    pub title: String,
    pub paragraphs: Vec<usize>,
    #[serde(default)]
    pub equations: Vec<usize>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct ExplorationLab {
    pub kind: String,
    #[serde(default)]
    pub mode: String,
    pub title: String,
    pub instructions: String,
    pub caption: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub context: Option<String>,
    pub controls: Vec<LabControl>,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct LabControl {
    pub key: String,
    pub label: String,
    pub min: f64,
    pub max: f64,
    pub step: f64,
    pub initial: f64,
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
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub feedback: Vec<String>,
}
#[derive(Deserialize)]
pub struct RegisteredModel {
    pub title: String,
    pub sources: Vec<ModelSource>,
}
#[derive(Deserialize)]
pub struct ModelSource {
    pub title: String,
    pub note: String,
    pub url: String,
}
pub fn registered_model(id: &str) -> Option<&'static RegisteredModel> {
    static MODELS: std::sync::LazyLock<BTreeMap<String, RegisteredModel>> =
        std::sync::LazyLock::new(|| {
            serde_json::from_str(include_str!("../../../web/src/experiments/catalog.json"))
                .expect("bundled experiment registry")
        });
    MODELS.get(id)
}
impl Document {
    pub fn validate(&self) -> Result<()> {
        if self.schema_version != 1 || self.sections.is_empty() || self.sections.len() > 200 {
            bail!("A content document needs schema version 1 and 1–200 sections");
        }
        if self.shared_activity.as_ref().is_some_and(|id| {
            !self.sections.iter().any(|s| {
                &s.id == id
                    && (s.model.is_some()
                        || s.comparison.is_some()
                        || s.lab.is_some()
                        || s.experiment.is_some())
            })
        }) {
            bail!("Shared activity must reference a section with an experiment");
        }
        let mut ids = BTreeSet::new();
        for s in &self.sections {
            if let Some(comparison) = &s.comparison {
                let mut labels = BTreeSet::new();
                if comparison.title.trim().is_empty()
                    || !(2..=16).contains(&comparison.choices.len())
                    || comparison.choices.iter().any(|c| {
                        c.label.trim().is_empty()
                            || !labels.insert(c.label.trim())
                            || c.explanation.trim().is_empty()
                            || !(1..=12).contains(&c.steps.len())
                            || c.steps.iter().any(|step| step.trim().is_empty())
                    })
                    || s.model.is_some()
                    || s.lab.is_some()
                    || s.experiment.is_some()
                {
                    bail!("Invalid or conflicting comparison in {}", s.id);
                }
            }
            if let Some(model) = &s.model {
                if registered_model(model).is_none() || s.lab.is_some() || s.experiment.is_some() {
                    bail!("Invalid or conflicting model {model} in {}", s.id);
                }
            }
            if !s.sequence.is_empty() {
                let mut paragraphs = BTreeSet::new();
                let mut equations = BTreeSet::new();
                for frame in &s.sequence {
                    if frame.title.trim().is_empty()
                        || frame.paragraphs.is_empty()
                        || frame.paragraphs.iter().any(|&i| i >= s.paragraphs.len())
                        || frame.equations.iter().any(|&i| i >= s.equations.len())
                    {
                        bail!("Invalid authored reading frame in {}", s.id);
                    }
                    paragraphs.extend(frame.paragraphs.iter().copied());
                    equations.extend(frame.equations.iter().copied());
                }
                if paragraphs.len() != s.paragraphs.len() || equations.len() != s.equations.len() {
                    bail!("Authored sequence omits content in {}", s.id);
                }
            }
            if !s.equation_explanations.is_empty()
                && (s.equation_explanations.len() != s.equations.len()
                    || s.equation_explanations.iter().any(|p| p.trim().is_empty()))
            {
                bail!(
                    "Every equation needs its corresponding explanation in {}",
                    s.id
                );
            }
            if let Some(lab) = &s.lab {
                let kinds = [
                    "linear",
                    "space",
                    "dot",
                    "cross",
                    "polynomial",
                    "flow",
                    "heat",
                    "fourier",
                    "laplace",
                    "bayes",
                    "distribution",
                    "convolution",
                    "markov",
                    "entropy",
                    "horizon",
                    "electricity",
                    "synchronization",
                    "quantum",
                    "clocks",
                    "action",
                ];
                let mut keys = BTreeSet::new();
                if !kinds.contains(&lab.kind.as_str())
                    || lab.title.trim().is_empty()
                    || lab.instructions.trim().is_empty()
                    || lab.caption.trim().is_empty()
                    || lab.context.as_ref().is_some_and(|p| p.trim().is_empty())
                    || lab.mode.len() > 60
                    || lab.controls.is_empty()
                    || lab.controls.len() > 8
                    || lab.controls.iter().any(|c| {
                        !valid_id(&c.key)
                            || !keys.insert(&c.key)
                            || c.label.trim().is_empty()
                            || [c.min, c.max, c.step, c.initial]
                                .iter()
                                .any(|n| !n.is_finite() || n.abs() > 1e12)
                            || c.min >= c.max
                            || c.step <= 0.
                            || c.step > c.max - c.min
                            || c.initial < c.min
                            || c.initial > c.max
                            || !lab_control_domain(&lab.kind, &c.key)
                                .is_some_and(|(min, max)| c.min >= min && c.max <= max)
                    })
                {
                    bail!("Invalid or unsupported exploration lab in {}", s.id);
                }
            }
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
                    || (!q.feedback.is_empty()
                        && (q.feedback.len() != q.choices.len()
                            || q.feedback.iter().any(|p| p.trim().is_empty())))
                {
                    bail!("Invalid check in section {}", s.id);
                }
            }
        }
        Ok(())
    }
}

// Keep authored data within each numerical model's supported domain and cost.
fn lab_control_domain(kind: &str, key: &str) -> Option<(f64, f64)> {
    let keys: &[&str] = match kind {
        "linear" => &["a", "b", "c", "d", "x", "y", "blend"],
        "space" => &["angle", "z", "x", "y"],
        "dot" => &["angle", "length", "x", "y"],
        "cross" => &["angle", "u", "v", "z"],
        "polynomial" => &["a", "b", "c"],
        "flow" => &["time", "rate", "omega", "start"],
        "heat" => &["time", "diffusivity", "harmonic"],
        "fourier" => &["terms", "time", "rate"],
        "laplace" => &["sigma", "omega", "frequency", "damping"],
        "bayes" => &["prior", "sensitivity", "false-positive"],
        "distribution" => &[
            "trials",
            "probability",
            "successes",
            "failures",
            "lower",
            "upper",
            "radius",
        ],
        "convolution" => &["sum", "sides", "sigma-one", "sigma-two", "mean"],
        "markov" => &["a", "b", "initial", "steps"],
        "entropy" => &["particles", "hot", "cold"],
        "horizon" => &["radius", "mass"],
        "electricity" => &["voltage", "resistance", "distance", "wire-length"],
        "synchronization" => &["coupling", "spread", "time"],
        "quantum" => &["phase", "visibility", "paths"],
        "clocks" => &["epsilon", "distance"],
        "action" => &["bend", "paths", "scale"],
        _ => return None,
    };
    if !keys.contains(&key) {
        return None;
    }
    Some(match key {
        "a" | "b" if kind == "markov" => (0., 1.),
        "prior" | "sensitivity" | "false-positive" | "lower" | "upper" | "visibility"
        | "initial" | "blend" => (0., 1.),
        "probability" => (0.001, 0.999),
        "epsilon" => (0.01, 0.99),
        "time" => (0., 30.),
        "trials" => (2., 200.),
        "particles" => (2., 60.),
        "successes" | "failures" => (0., 200.),
        "paths" => (3., 101.),
        "terms" => (1., 40.),
        "harmonic" => (2., 20.),
        "sides" => (2., 12.),
        "sum" => (2., 24.),
        "steps" => (0., 40.),
        "hot" | "cold" => (1., 4000.),
        "angle" => (-360., 360.),
        "sigma-one" | "sigma-two" | "length" | "u" | "v" | "start" | "radius" | "diffusivity" => {
            (0.01, 10.)
        }
        "wire-length" => (0., 1e10),
        "mass" => (0.01, 1e9),
        "distance" | "resistance" => (0.01, 1e6),
        "voltage" => (0., 1000.),
        "scale" => (0.1, 100.),
        "coupling" | "spread" | "damping" => (0., 10.),
        "rate" => (-1., 1.),
        _ => (-10., 10.),
    })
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
