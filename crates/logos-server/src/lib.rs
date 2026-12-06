use axum::{
    Json, Router,
    body::Body,
    extract::{DefaultBodyLimit, Path, Request, State},
    http::{StatusCode, header},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::get,
};
use include_dir::{Dir, include_dir};
use logos_core::{Catalog, ProgressStore, SaveProgress, StoreError, Workspace};
use std::sync::Arc;

static WEB: Dir<'_> = include_dir!("$CARGO_MANIFEST_DIR/../../web/dist");
mod knowledge;
mod recovery;

#[derive(Clone)]
pub struct AppState {
    pub catalog: Arc<Catalog>,
    pub progress: ProgressStore,
    pub authority: String,
    pub workspace: Option<Workspace>,
    pub preview: bool,
}

pub(crate) struct ApiError(StatusCode, String);
impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.0, Json(serde_json::json!({"error": self.1}))).into_response()
    }
}
impl From<StoreError> for ApiError {
    fn from(error: StoreError) -> Self {
        let status = match &error {
            StoreError::Conflict => StatusCode::CONFLICT,
            StoreError::Invalid(_) => StatusCode::UNPROCESSABLE_ENTITY,
            _ => {
                eprintln!("Progress storage: {error}");
                StatusCode::INTERNAL_SERVER_ERROR
            }
        };
        Self(status, error.to_string())
    }
}

pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/api/catalog", get(catalog))
        .route("/api/editorial", get(editorial))
        .route("/api/content/{id}", get(knowledge::document))
        .route("/api/search", get(knowledge::search))
        .route("/api/concepts", get(knowledge::concepts))
        .route("/api/packs", get(knowledge::packs))
        .route("/api/backup", get(recovery::backup))
        .route("/api/restore", axum::routing::post(recovery::restore))
        .route("/api/progress/{id}/history", get(recovery::history))
        .route(
            "/api/progress/{id}/history/{revision}",
            axum::routing::post(recovery::restore_revision),
        )
        .route(
            "/api/progress/{id}/migration",
            get(recovery::migration_preview).post(recovery::migrate),
        )
        .route("/api/progress", get(progress_list))
        .route("/api/progress/{id}", get(progress_get).put(progress_save))
        .fallback(assets)
        .layer(DefaultBodyLimit::max(64 * 1024 * 1024))
        .layer(middleware::from_fn_with_state(state.clone(), guard))
        .with_state(state)
}

async fn guard(State(state): State<AppState>, request: Request, next: Next) -> Response {
    let headers = request.headers();
    if headers.get(header::HOST).and_then(|h| h.to_str().ok()) != Some(&state.authority) {
        return ApiError(
            StatusCode::FORBIDDEN,
            "Use the local address printed by logos".into(),
        )
        .into_response();
    }
    if let Some(origin) = headers.get(header::ORIGIN) {
        if origin.to_str().ok() != Some(&format!("http://{}", state.authority)) {
            return ApiError(
                StatusCode::FORBIDDEN,
                "Cross-origin requests are disabled".into(),
            )
            .into_response();
        }
    }
    if headers
        .get("sec-fetch-site")
        .is_some_and(|h| h == "cross-site")
    {
        return ApiError(
            StatusCode::FORBIDDEN,
            "Cross-site requests are disabled".into(),
        )
        .into_response();
    }
    let path = request.uri().path();
    let compute_worker =
        path.starts_with("/assets/") && path.contains(".worker-") && path.ends_with(".js");
    let mut response = next.run(request).await;
    let h = response.headers_mut();
    h.insert(header::CACHE_CONTROL, "no-store".parse().unwrap());
    h.insert(header::X_CONTENT_TYPE_OPTIONS, "nosniff".parse().unwrap());
    h.insert(header::REFERRER_POLICY, "no-referrer".parse().unwrap());
    h.insert(header::CONTENT_SECURITY_POLICY, "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'".parse().unwrap());
    if compute_worker {
        h.insert(
            header::CONTENT_SECURITY_POLICY,
            "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'"
                .parse()
                .unwrap(),
        );
    }
    response
}

async fn current_catalog(state: &AppState) -> Result<Catalog, ApiError> {
    if let Some(workspace) = state.workspace.clone() {
        tokio::task::spawn_blocking(move || Catalog::load(&workspace))
            .await
            .map_err(|_| {
                ApiError(
                    StatusCode::INTERNAL_SERVER_ERROR,
                    "Catalogue worker failed".into(),
                )
            })?
            .map_err(|e| ApiError(StatusCode::UNPROCESSABLE_ENTITY, e.to_string()))
    } else {
        Ok((*state.catalog).clone())
    }
}
async fn editorial(State(state): State<AppState>) -> Result<Json<serde_json::Value>, ApiError> {
    let Some(workspace) = state.workspace else {
        return Ok(Json(serde_json::json!([])));
    };
    if !workspace
        .root
        .join("outputs/editorial/results.json")
        .is_file()
    {
        return Ok(Json(serde_json::json!([])));
    }
    let rows = tokio::task::spawn_blocking(move || -> anyhow::Result<serde_json::Value> {
        let output = std::process::Command::new("python3")
            .args([
                "-I",
                "-c",
                include_str!("../../../scripts/review-scope.py"),
                "status",
            ])
            .current_dir(workspace.root)
            .output()?;
        anyhow::ensure!(output.status.success(), "Local review status unavailable");
        Ok(serde_json::from_slice(&output.stdout)?)
    })
    .await
    .map_err(|e| ApiError(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?
    .map_err(|e| ApiError(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    Ok(Json(rows))
}
async fn catalog(State(state): State<AppState>) -> Result<Json<serde_json::Value>, ApiError> {
    let mut value = serde_json::to_value(current_catalog(&state).await?).unwrap();
    value["preview"] = serde_json::json!(state.preview);
    Ok(Json(value))
}

async fn blocking<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, StoreError> + Send + 'static,
) -> Result<T, ApiError> {
    tokio::task::spawn_blocking(work)
        .await
        .map_err(|_| {
            ApiError(
                StatusCode::INTERNAL_SERVER_ERROR,
                "Progress worker failed".into(),
            )
        })?
        .map_err(Into::into)
}
async fn progress_list(
    State(state): State<AppState>,
) -> Result<Json<Vec<logos_core::Progress>>, ApiError> {
    Ok(Json(blocking(move || state.progress.list()).await?))
}
async fn progress_get(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Option<logos_core::Progress>>, ApiError> {
    if current_catalog(&state).await?.find(&id).is_none() {
        return Err(ApiError(StatusCode::NOT_FOUND, "Unknown lesson".into()));
    }
    Ok(Json(blocking(move || state.progress.get(&id)).await?))
}
async fn progress_save(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(draft): Json<SaveProgress>,
) -> Result<Json<logos_core::Progress>, ApiError> {
    let catalog = current_catalog(&state).await?;
    let lesson = catalog
        .find(&id)
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "Unknown lesson".into()))?;
    if draft.lesson_version != lesson.version
        || draft.checkpoint_version != lesson.checkpoint_version
    {
        return Err(ApiError(
            StatusCode::UNPROCESSABLE_ENTITY,
            "Lesson version changed; reload the lesson".into(),
        ));
    }
    Ok(Json(
        blocking(move || state.progress.save(&id, draft)).await?,
    ))
}
async fn assets(request: Request) -> Response {
    let path = request.uri().path().trim_start_matches('/');
    if path.starts_with("api/")
        || !matches!(
            *request.method(),
            axum::http::Method::GET | axum::http::Method::HEAD
        )
    {
        return StatusCode::NOT_FOUND.into_response();
    }
    let file = WEB.get_file(path).or_else(|| {
        if path.is_empty()
            || path == "practice"
            || path == "research"
            || path == "workshop"
            || path.starts_with("workshop/")
            || path == "search"
            || path == "concepts"
            || path == "workspace"
            || matches!(path, "author/experiments" | "author/review")
            || path == "design"
            || path == "design-lab"
            || path == "explanation-lab"
            || path.starts_with("lesson/")
        {
            WEB.get_file("index.html")
        } else {
            None
        }
    });
    match file {
        Some(file) => {
            let mime = mime_guess::from_path(file.path()).first_or_octet_stream();
            let body = if request.method() == axum::http::Method::HEAD {
                Body::empty()
            } else {
                Body::from(file.contents())
            };
            ([(header::CONTENT_TYPE, mime.as_ref())], body).into_response()
        }
        None => StatusCode::NOT_FOUND.into_response(),
    }
}

pub fn renderer_ids() -> anyhow::Result<Vec<String>> {
    let file = WEB
        .get_file("renderer-ids.json")
        .ok_or_else(|| anyhow::anyhow!("Build web assets before compiling logos"))?;
    Ok(serde_json::from_slice(file.contents())?)
}
