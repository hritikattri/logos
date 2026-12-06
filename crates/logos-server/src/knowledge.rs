use super::{ApiError, AppState, WEB, blocking, current_catalog};
use axum::{
    Json,
    extract::{Path, Query, State},
    http::StatusCode,
};
use logos_core::{
    content::{Concept, Document},
    packs::InstalledPack,
};
use serde::{Deserialize, Serialize};
use std::{collections::BTreeSet, sync::OnceLock};
#[derive(Clone, Deserialize, Serialize)]
pub struct Entry {
    pub lesson_id: String,
    pub part: String,
    pub title: String,
    pub text: String,
    pub kind: String,
}
#[derive(Serialize)]
pub struct Hit {
    #[serde(flatten)]
    pub entry: Entry,
    pub excerpt: String,
    pub score: usize,
}
#[derive(Deserialize)]
pub struct SearchQuery {
    #[serde(default)]
    pub q: String,
}
pub async fn document(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Document>, ApiError> {
    current_catalog(&state)
        .await?
        .documents
        .get(&id)
        .cloned()
        .map(Json)
        .ok_or_else(|| {
            ApiError(
                StatusCode::NOT_FOUND,
                "No data document for this lesson".into(),
            )
        })
}
pub async fn concepts(State(state): State<AppState>) -> Result<Json<Vec<Concept>>, ApiError> {
    Ok(Json(current_catalog(&state).await?.concepts))
}
pub async fn packs(State(state): State<AppState>) -> Result<Json<Vec<InstalledPack>>, ApiError> {
    let Some(workspace) = state.workspace else {
        return Ok(Json(vec![]));
    };
    let packs = tokio::task::spawn_blocking(move || logos_core::packs::list(&workspace))
        .await
        .map_err(|_| {
            ApiError(
                StatusCode::INTERNAL_SERVER_ERROR,
                "Pack worker failed".into(),
            )
        })?
        .map_err(|e| ApiError(StatusCode::UNPROCESSABLE_ENTITY, e.to_string()))?;
    Ok(Json(packs))
}
fn normalize(text: &str) -> String {
    text.to_lowercase()
        .replace(['ö', 'ó', 'ô'], "o")
        .replace(['é', 'è', 'ê'], "e")
        .replace('²', "2")
        .replace('³', "3")
        .replace('δ', " delta ")
        .replace('ε', " epsilon ")
        .replace('∫', " integral ")
        .replace('′', " derivative ")
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { ' ' })
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}
fn excerpt(text: &str, term: &str) -> String {
    let lower = text.to_lowercase();
    let position = lower.find(term).unwrap_or(0).saturating_sub(70);
    let start = text
        .char_indices()
        .map(|(i, _)| i)
        .find(|i| *i >= position)
        .unwrap_or(0);
    format!(
        "{}{}{}",
        if start > 0 { "…" } else { "" },
        text[start..].chars().take(260).collect::<String>(),
        if text[start..].chars().count() > 260 {
            "…"
        } else {
            ""
        }
    )
}
pub async fn search(
    State(state): State<AppState>,
    Query(query): Query<SearchQuery>,
) -> Result<Json<Vec<Hit>>, ApiError> {
    if query.q.len() > 500 {
        return Err(ApiError(
            StatusCode::UNPROCESSABLE_ENTITY,
            "Search query is too long".into(),
        ));
    }
    let normalized = normalize(&query.q);
    let terms: Vec<_> = normalized.split_whitespace().collect();
    if terms.is_empty() {
        return Ok(Json(vec![]));
    }
    let catalog = current_catalog(&state).await?;
    static INDEX: OnceLock<Vec<Entry>> = OnceLock::new();
    let index = INDEX.get_or_init(|| {
        WEB.get_file("knowledge-index.json")
            .and_then(|f| serde_json::from_slice(f.contents()).ok())
            .unwrap_or_default()
    });
    let known: BTreeSet<_> = catalog.lessons.iter().map(|l| l.id.as_str()).collect();
    let mut entries: Vec<Entry> = index
        .iter()
        .filter(|e| known.contains(e.lesson_id.as_str()))
        .cloned()
        .collect();
    for lesson in &catalog.lessons {
        entries.push(Entry {
            lesson_id: lesson.id.clone(),
            part: String::new(),
            title: lesson.title.clone(),
            text: format!(
                "{} {} {} {} {}",
                lesson.description,
                lesson.objectives.join(" "),
                lesson.subject,
                lesson.topic,
                lesson.tags.join(" ")
            ),
            kind: "lesson".into(),
        });
        for source in &lesson.sources {
            entries.push(Entry {
                lesson_id: lesson.id.clone(),
                part: String::new(),
                title: source.title.clone(),
                text: source.note.clone(),
                kind: "source".into(),
            });
        }
        for claim in &lesson.claims {
            entries.push(Entry {
                lesson_id: lesson.id.clone(),
                part: claim.part.clone(),
                title: claim.text.clone(),
                text: format!(
                    "{} {}",
                    claim.assumptions.join(" "),
                    claim.corrections.join(" ")
                ),
                kind: "claim".into(),
            });
        }
        for id in &lesson.concepts {
            if let Some(c) = catalog.concepts.iter().find(|c| &c.id == id) {
                entries.push(Entry {
                    lesson_id: lesson.id.clone(),
                    part: String::new(),
                    title: c.title.clone(),
                    text: format!("{} {}", c.description, c.aliases.join(" ")),
                    kind: "concept".into(),
                });
            }
        }
    }
    for (id, doc) in &catalog.documents {
        for section in &doc.sections {
            if let Some(model) = section
                .model
                .as_deref()
                .and_then(logos_core::content::registered_model)
            {
                entries.push(Entry {
                    lesson_id: id.clone(),
                    part: section.id.clone(),
                    title: model.title.clone(),
                    text: model
                        .sources
                        .iter()
                        .map(|s| format!("{} {}", s.title, s.note))
                        .collect::<Vec<_>>()
                        .join(" "),
                    kind: "explanation".into(),
                });
            }
            if let Some(comparison) = &section.comparison {
                for choice in &comparison.choices {
                    entries.push(Entry {
                        lesson_id: id.clone(),
                        part: section.id.clone(),
                        title: choice.label.clone(),
                        text: format!("{} {}", choice.steps.join(" "), choice.explanation),
                        kind: "explanation".into(),
                    });
                }
            }
            entries.push(Entry {
                lesson_id: id.clone(),
                part: section.id.clone(),
                title: section.title.clone(),
                text: format!(
                    "{} {} {} {} {}",
                    section.paragraphs.join(" "),
                    section.equations.join(" "),
                    section.equation_explanations.join(" "),
                    section
                        .sequence
                        .iter()
                        .map(|frame| frame.title.as_str())
                        .collect::<Vec<_>>()
                        .join(" "),
                    section
                        .lab
                        .as_ref()
                        .map(|lab| {
                            format!(
                                "{} {} {} {}",
                                lab.title,
                                lab.instructions,
                                lab.caption,
                                lab.context.as_deref().unwrap_or_default()
                            )
                        })
                        .unwrap_or_default()
                ),
                kind: "explanation".into(),
            });
        }
    }
    let records = blocking(move || state.progress.list()).await?;
    for record in records {
        if known.contains(record.lesson_id.as_str()) && !record.notes.trim().is_empty() {
            entries.push(Entry {
                lesson_id: record.lesson_id,
                part: String::new(),
                title: record.location,
                text: record.notes,
                kind: "your-note".into(),
            });
        }
    }
    let mut hits = vec![];
    let mut seen = BTreeSet::new();
    for entry in entries {
        let title = normalize(&entry.title);
        let body = normalize(&entry.text);
        if terms
            .iter()
            .all(|term| title.contains(term) || body.contains(term))
            && seen.insert((
                entry.lesson_id.clone(),
                entry.part.clone(),
                entry.title.clone(),
                entry.kind.clone(),
            ))
        {
            let score = terms
                .iter()
                .map(|t| if title.contains(t) { 8 } else { 1 })
                .sum::<usize>()
                + usize::from(entry.kind == "your-note") * 3
                + usize::from(entry.kind == "reference" && title == terms.join(" ")) * 10;
            hits.push(Hit {
                excerpt: excerpt(&entry.text, terms[0]),
                entry,
                score,
            });
        }
    }
    hits.sort_by(|a, b| {
        b.score
            .cmp(&a.score)
            .then(a.entry.lesson_id.cmp(&b.entry.lesson_id))
    });
    hits.truncate(50);
    Ok(Json(hits))
}
