use super::{ApiError, AppState, blocking, current_catalog};
use axum::{
    Json,
    extract::{Path, State},
    http::{StatusCode, header},
    response::IntoResponse,
};
use logos_core::{
    SaveProgress, content,
    progress::{Backup, Progress, RestoreReport, Revision},
};
use serde::Deserialize;
#[derive(Deserialize)]
pub struct RestoreRequest {
    pub backup: Backup,
    #[serde(default)]
    pub replace: bool,
    #[serde(default)]
    pub dry_run: bool,
}
#[derive(Deserialize)]
pub struct Expected {
    pub expected_revision: u64,
}
pub async fn backup(State(state): State<AppState>) -> Result<impl IntoResponse, ApiError> {
    let backup = blocking(move || state.progress.backup()).await?;
    Ok((
        [(
            header::CONTENT_DISPOSITION,
            "attachment; filename=logos-private-backup.json",
        )],
        Json(backup),
    ))
}
pub async fn restore(
    State(state): State<AppState>,
    Json(request): Json<RestoreRequest>,
) -> Result<Json<RestoreReport>, ApiError> {
    Ok(Json(
        blocking(move || {
            state
                .progress
                .restore(request.backup, request.replace, request.dry_run)
        })
        .await?,
    ))
}
pub async fn history(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Vec<Revision>>, ApiError> {
    Ok(Json(blocking(move || state.progress.history(&id)).await?))
}
pub async fn restore_revision(
    State(state): State<AppState>,
    Path((id, revision)): Path<(String, i64)>,
    Json(request): Json<Expected>,
) -> Result<Json<Progress>, ApiError> {
    Ok(Json(
        blocking(move || {
            state
                .progress
                .restore_revision(&id, revision, request.expected_revision)
        })
        .await?,
    ))
}
pub async fn migration_preview(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<serde_json::Value>, ApiError> {
    let catalog = current_catalog(&state).await?;
    let lesson = catalog
        .find(&id)
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "Unknown lesson".into()))?;
    let saved = blocking(move || state.progress.get(&id)).await?;
    let result = saved.as_ref().map(|p| {
        content::migrate(
            &p.state,
            p.checkpoint_version,
            lesson.checkpoint_version,
            &lesson.migrations,
        )
    });
    Ok(Json(match result {
        Some(Ok(_)) => {
            serde_json::json!({"available":true,"from":saved.unwrap().checkpoint_version,"to":lesson.checkpoint_version})
        }
        Some(Err(error)) => serde_json::json!({"available":false,"reason":error.to_string()}),
        None => serde_json::json!({"available":false,"reason":"No saved checkpoint"}),
    }))
}
pub async fn migrate(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(request): Json<Expected>,
) -> Result<Json<Progress>, ApiError> {
    let catalog = current_catalog(&state).await?;
    let lesson = catalog
        .find(&id)
        .cloned()
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "Unknown lesson".into()))?;
    let store = state.progress.clone();
    let lookup = id.clone();
    let saved = blocking(move || store.get(&lookup))
        .await?
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "No saved checkpoint".into()))?;
    if saved.revision != request.expected_revision {
        return Err(logos_core::StoreError::Conflict.into());
    }
    let next = content::migrate(
        &saved.state,
        saved.checkpoint_version,
        lesson.checkpoint_version,
        &lesson.migrations,
    )
    .map_err(|e| ApiError(StatusCode::UNPROCESSABLE_ENTITY, e.to_string()))?;
    Ok(Json(
        blocking(move || {
            state.progress.save(
                &id,
                SaveProgress {
                    expected_revision: request.expected_revision,
                    lesson_version: lesson.version,
                    checkpoint_version: lesson.checkpoint_version,
                    state: next,
                    status: saved.status,
                    location: saved.location,
                    notes: saved.notes,
                },
            )
        })
        .await?,
    ))
}
