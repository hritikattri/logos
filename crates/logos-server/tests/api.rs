use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use logos_core::{Catalog, Lesson, ProgressStore};
use logos_server::{AppState, app};
use serde_json::{Value, json};
use std::sync::Arc;
use tower::ServiceExt;

fn application() -> axum::Router {
    let lesson: Lesson = serde_json::from_str(include_str!(
        "../../../lessons/geometric-derivatives/lesson.json"
    ))
    .unwrap();
    app(AppState {
        catalog: Arc::new(Catalog {
            lessons: vec![lesson],
            ..Default::default()
        }),
        progress: ProgressStore::memory().unwrap(),
        authority: "127.0.0.1:43121".into(),
        workspace: None,
        preview: false,
    })
}
fn req(method: &str, path: &str, value: Value) -> Request<Body> {
    Request::builder()
        .method(method)
        .uri(path)
        .header("host", "127.0.0.1:43121")
        .header("content-type", "application/json")
        .body(Body::from(value.to_string()))
        .unwrap()
}
#[tokio::test]
async fn checkpoints_roundtrip_and_conflicts_are_explicit() {
    let app = application();
    let payload = json!({"expected_revision":0,"lesson_version":1,"checkpoint_version":1,"state":{"active":"cube"},"status":"in_progress","location":"Cube","notes":"The edges matter for finite h."});
    let response = app
        .clone()
        .oneshot(req(
            "PUT",
            "/api/progress/geometric-derivatives",
            payload.clone(),
        ))
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::OK);
    let body: Value =
        serde_json::from_slice(&response.into_body().collect().await.unwrap().to_bytes()).unwrap();
    assert_eq!(body["revision"], 1);
    let response = app
        .clone()
        .oneshot(req(
            "GET",
            "/api/progress/geometric-derivatives",
            Value::Null,
        ))
        .await
        .unwrap();
    let body: Value =
        serde_json::from_slice(&response.into_body().collect().await.unwrap().to_bytes()).unwrap();
    assert_eq!(body["notes"], payload["notes"]);
    assert_eq!(
        app.oneshot(req("PUT", "/api/progress/geometric-derivatives", payload))
            .await
            .unwrap()
            .status(),
        StatusCode::CONFLICT
    );
}
#[tokio::test]
async fn rejects_cross_origin_and_rebound_host_requests() {
    let app = application();
    for (header, value) in [
        ("origin", "https://elsewhere.example"),
        ("host", "attacker.example:43121"),
        ("sec-fetch-site", "cross-site"),
    ] {
        let mut request = req("GET", "/api/catalog", Value::Null);
        request.headers_mut().insert(header, value.parse().unwrap());
        assert_eq!(
            app.clone().oneshot(request).await.unwrap().status(),
            StatusCode::FORBIDDEN
        );
    }
}
#[tokio::test]
async fn unknown_lessons_versions_and_state_are_not_saved() {
    let app = application();
    assert_eq!(
        app.clone()
            .oneshot(req("GET", "/api/progress/missing", Value::Null))
            .await
            .unwrap()
            .status(),
        StatusCode::NOT_FOUND
    );
    let mut payload = json!({"expected_revision":0,"lesson_version":2,"checkpoint_version":1,"state":{},"status":"in_progress","location":"Cube","notes":""});
    assert_eq!(
        app.clone()
            .oneshot(req(
                "PUT",
                "/api/progress/geometric-derivatives",
                payload.clone()
            ))
            .await
            .unwrap()
            .status(),
        StatusCode::UNPROCESSABLE_ENTITY
    );
    payload["lesson_version"] = json!(1);
    payload["state"] = json!([]);
    assert_eq!(
        app.oneshot(req("PUT", "/api/progress/geometric-derivatives", payload))
            .await
            .unwrap()
            .status(),
        StatusCode::UNPROCESSABLE_ENTITY
    );
}
#[tokio::test]
async fn serves_the_spa_and_bundled_assets_but_never_workspace_files() {
    let app = application();
    for path in [
        "/research",
        "/author/review",
        "/workshop",
        "/workshop/space-exploration",
        "/design-lab?study=spatial",
        "/explanation-lab?study=context",
    ] {
        let response = app
            .clone()
            .oneshot(req("GET", path, Value::Null))
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
    }
    let response = app
        .clone()
        .oneshot(req("GET", "/lesson/geometric-derivatives", Value::Null))
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()["x-content-type-options"], "nosniff");
    for path in [
        "/api/missing",
        "/logos.toml",
        "/.logos/progress.sqlite3",
        "/MY_FILE.md",
    ] {
        assert_eq!(
            app.clone()
                .oneshot(req("GET", path, Value::Null))
                .await
                .unwrap()
                .status(),
            StatusCode::NOT_FOUND
        );
    }
}
