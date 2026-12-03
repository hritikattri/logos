use logos_core::{
    Catalog, ProgressStore, SaveProgress, Workspace, authoring,
    content::{Migration, migrate},
    packs,
    progress::{Backup, Status},
};
use serde_json::json;
fn workspace() -> (tempfile::TempDir, Workspace) {
    let temp = tempfile::tempdir().unwrap();
    std::fs::create_dir(temp.path().join("lessons")).unwrap();
    std::fs::write(
        temp.path().join("logos.toml"),
        "[workspace]\nlessons='lessons'\ndata='.logos'\n",
    )
    .unwrap();
    let ws = Workspace::discover(Some(temp.path())).unwrap();
    (temp, ws)
}
fn draft(revision: u64, note: &str) -> SaveProgress {
    SaveProgress {
        expected_revision: revision,
        lesson_version: 1,
        checkpoint_version: 1,
        state: json!({"active":"old","version":1}),
        status: Status::InProgress,
        location: "Original".into(),
        notes: note.into(),
    }
}

fn lab_document() -> serde_json::Value {
    json!({"schema_version":1,"sections":[{"id":"explore","title":"A flow","paragraphs":["Inspect a complex rotation."],"equations":[],"lab":{"kind":"flow","mode":"rotation","title":"Rotate","instructions":"Change time.","caption":"An analytic solution.","controls":[{"key":"time","label":"Time","min":0,"max":8,"initial":3,"step":0.1}]}}]})
}
#[test]
fn authored_sequences_cannot_drop_content_or_reference_missing_items() {
    use logos_core::content::Document;
    let mut value = lab_document();
    value["sections"][0]["paragraphs"] = json!(["Choose an input.", "Calculate its output."]);
    value["sections"][0]["equations"] = json!(["y=2x"]);
    let frames = json!([
        {"title":"Choose", "paragraphs":[0], "equations":[]},
        {"title":"Calculate", "paragraphs":[1], "equations":[0]}
    ]);
    value["sections"][0]["sequence"] = frames.clone();
    serde_json::from_value::<Document>(value.clone())
        .unwrap()
        .validate()
        .unwrap();
    for broken in [
        json!([{"title":"Choose", "paragraphs":[0], "equations":[0]}]),
        json!([{"title":"Read", "paragraphs":[0,1], "equations":[]}]),
        json!([{"title":"Read", "paragraphs":[0,1,2], "equations":[0]}]),
        json!([{"title":"Read", "paragraphs":[0,1], "equations":[1]}]),
        json!([{"title":" ", "paragraphs":[0,1], "equations":[0]}]),
    ] {
        value["sections"][0]["sequence"] = broken;
        assert!(
            serde_json::from_value::<Document>(value.clone())
                .unwrap()
                .validate()
                .is_err()
        );
    }
    value["sections"][0]["sequence"] = frames;
    value["sections"][0]["question"] = json!({
        "prompt":"At x=1?", "choices":["2","1"], "correct":0,
        "explanation":"Twice one is two.", "feedback":["Correct."]
    });
    assert!(
        serde_json::from_value::<Document>(value.clone())
            .unwrap()
            .validate()
            .is_err()
    );
    value["sections"][0]["question"]["feedback"] =
        json!(["Twice one is two.", "The output is twice the input."]);
    serde_json::from_value::<Document>(value)
        .unwrap()
        .validate()
        .unwrap();
}
#[test]
fn equation_explanations_are_optional_but_must_pair_with_every_equation_when_present() {
    use logos_core::content::Document;
    let mut value = lab_document();
    value["sections"][0]["equations"] = json!(["y=x^2", "y'=2x"]);
    serde_json::from_value::<Document>(value.clone())
        .unwrap()
        .validate()
        .unwrap();
    for explanations in [
        json!(["Only one explanation"]),
        json!(["", "The derivative"]),
    ] {
        value["sections"][0]["equation_explanations"] = explanations;
        assert!(
            serde_json::from_value::<Document>(value.clone())
                .unwrap()
                .validate()
                .is_err()
        );
    }
    value["sections"][0]["equation_explanations"] = json!([
        "x is input and y its squared output.",
        "The prime denotes the output's rate of change with x."
    ]);
    let document = serde_json::from_value::<Document>(value).unwrap();
    document.validate().unwrap();
    assert_eq!(document.sections[0].equation_explanations.len(), 2);
}
#[test]
fn data_labs_reject_unsupported_controls_and_unbounded_computation() {
    use logos_core::content::Document;
    let value = lab_document();
    serde_json::from_value::<Document>(value.clone())
        .unwrap()
        .validate()
        .unwrap();
    for (field, bad) in [
        ("max", json!(1000000)),
        ("step", json!(0)),
        ("key", json!("unimplemented-control")),
    ] {
        let mut invalid = value.clone();
        invalid["sections"][0]["lab"]["controls"][0][field] = bad;
        assert!(
            serde_json::from_value::<Document>(invalid)
                .unwrap()
                .validate()
                .is_err()
        );
    }
}
#[test]
fn new_labs_require_api_two_and_legacy_packs_remain_supported() {
    let (_temp, ws) = workspace();
    authoring::create(
        &ws,
        "a-flow",
        "A flow",
        "Mathematics",
        "Differential equations",
        false,
    )
    .unwrap();
    std::fs::write(
        ws.lessons.join("a-flow/content.json"),
        serde_json::to_vec(&lab_document()).unwrap(),
    )
    .unwrap();
    let pack = packs::build(&ws, "flows", "Flows", 1, &["a-flow".into()]).unwrap();
    assert_eq!(pack.content_api, 2);
    assert!(packs::supports_content_api(1));
    assert!(packs::supports_content_api(2));
    assert!(!packs::supports_content_api(5));
    let (_target_temp, target) = workspace();
    let mut mislabeled = pack.clone();
    mislabeled.content_api = 1;
    assert!(packs::install(&target, mislabeled, false).is_err());
    packs::install(&target, pack, false).unwrap();
    assert!(
        Catalog::load(&target).unwrap().documents["a-flow"].sections[0]
            .lab
            .is_some()
    );
}
#[test]
fn model_bindings_require_a_known_id_and_api_three() {
    let (_temp, ws) = workspace();
    authoring::create(&ws, "area", "Area", "Math", "Algebra", false).unwrap();
    let mut doc = lab_document();
    let section = doc["sections"][0].as_object_mut().unwrap();
    section.remove("lab");
    section.insert("model".into(), json!("algebra.signed-area.v1"));
    std::fs::write(
        ws.lessons.join("area/content.json"),
        serde_json::to_vec(&doc).unwrap(),
    )
    .unwrap();
    let mut pack = packs::build(&ws, "areas", "Areas", 1, &["area".into()]).unwrap();
    assert_eq!(pack.content_api, 3);
    let (_target, target) = workspace();
    pack.content_api = 2;
    assert!(packs::install(&target, pack.clone(), false).is_err());
    pack.content_api = 3;
    packs::install(&target, pack, false).unwrap();
    doc["shared_activity"] = doc["sections"][0]["id"].clone();
    serde_json::from_value::<logos_core::content::Document>(doc.clone())
        .unwrap()
        .validate()
        .unwrap();
    doc["shared_activity"] = json!("missing");
    assert!(
        serde_json::from_value::<logos_core::content::Document>(doc.clone())
            .unwrap()
            .validate()
            .is_err()
    );
    doc.as_object_mut().unwrap().remove("shared_activity");
    doc["sections"][0]["model"] = json!("unregistered.v1");
    assert!(
        serde_json::from_value::<logos_core::content::Document>(doc)
            .unwrap()
            .validate()
            .is_err()
    );
}
#[test]
fn course_position_must_be_within_the_declared_series() {
    let (_temp, ws) = workspace();
    authoring::create(
        &ws,
        "a-course",
        "A course",
        "Mathematics",
        "Linear algebra",
        false,
    )
    .unwrap();
    let path = ws.lessons.join("a-course/lesson.json");
    let mut manifest: serde_json::Value =
        serde_json::from_slice(&std::fs::read(&path).unwrap()).unwrap();
    manifest["series"] = json!({"id":"a-series","title":"A series","position":0,"total":16});
    std::fs::write(&path, serde_json::to_vec(&manifest).unwrap()).unwrap();
    assert!(Catalog::load(&ws).is_err());
}
#[test]
fn scaffolding_produces_valid_immediately_loadable_packages_and_never_overwrites() {
    let (_temp, ws) = workspace();
    authoring::create(
        &ws,
        "first-idea",
        "First idea",
        "Physics",
        "Mechanics",
        false,
    )
    .unwrap();
    let catalog = Catalog::load(&ws).unwrap();
    assert_eq!(catalog.lessons.len(), 1);
    assert!(catalog.documents.contains_key("first-idea"));
    assert!(
        authoring::create(&ws, "first-idea", "Changed", "Physics", "Mechanics", false).is_err()
    );
    authoring::create(
        &ws,
        "custom-idea",
        "Custom idea",
        "Physics",
        "Mechanics",
        true,
    )
    .unwrap();
    assert!(
        ws.root
            .join("web/src/lessons/custom-idea/Lesson.tsx")
            .is_file()
    );
    assert!(authoring::create(&ws, "../escape", "Bad", "X", "Y", false).is_err());
}
#[test]
fn backups_roundtrip_history_skip_conflicts_and_replace_with_monotonic_revisions() {
    let original = ProgressStore::memory().unwrap();
    original.save("idea", draft(0, "First thought")).unwrap();
    original.save("idea", draft(1, "Later thought")).unwrap();
    let backup: Backup =
        serde_json::from_value(serde_json::to_value(original.backup().unwrap()).unwrap()).unwrap();
    let restored = ProgressStore::memory().unwrap();
    let report = restored.restore(backup.clone(), false, false).unwrap();
    assert_eq!(report.restored, 1);
    assert_eq!(
        restored.get("idea").unwrap().unwrap().notes,
        "Later thought"
    );
    assert!(restored.history("idea").unwrap().len() >= 2);
    restored
        .save("idea", draft(1, "New local thought"))
        .unwrap();
    assert_eq!(
        restored
            .restore(backup.clone(), false, false)
            .unwrap()
            .skipped,
        1
    );
    assert_eq!(
        restored.get("idea").unwrap().unwrap().notes,
        "New local thought"
    );
    let rev = restored.get("idea").unwrap().unwrap().revision;
    restored.restore(backup.clone(), true, true).unwrap();
    assert_eq!(restored.get("idea").unwrap().unwrap().revision, rev);
    restored.restore(backup, true, false).unwrap();
    assert_eq!(restored.get("idea").unwrap().unwrap().revision, rev + 1);
    assert!(
        restored
            .history("idea")
            .unwrap()
            .iter()
            .any(|r| r.record.notes == "New local thought")
    );
}
#[test]
fn malformed_backup_is_atomic_and_history_restore_checks_revision() {
    let store = ProgressStore::memory().unwrap();
    store.save("idea", draft(0, "Keep me")).unwrap();
    store.save("idea", draft(1, "Second")).unwrap();
    let mut backup = store.backup().unwrap();
    backup.records[0].state = json!([]);
    assert!(store.restore(backup, true, false).is_err());
    assert_eq!(store.get("idea").unwrap().unwrap().notes, "Second");
    let first = store
        .history("idea")
        .unwrap()
        .into_iter()
        .find(|r| r.record.notes == "Keep me")
        .unwrap();
    assert!(store.restore_revision("idea", first.id, 1).is_err());
    let restored = store.restore_revision("idea", first.id, 2).unwrap();
    assert_eq!(restored.revision, 3);
    assert_eq!(restored.notes, "Keep me");
    assert!(store.restore_revision("other", first.id, 0).is_err());
}
#[test]
fn checkpoint_migrations_preserve_values_and_refuse_overwrites_or_missing_links() {
    let rules:Vec<Migration>=serde_json::from_value(json!([{ "from":1,"to":2,"operations":[{"op":"rename","from":"/active","to":"/selected"},{"op":"default","path":"/controls/y","value":2},{"op":"set","path":"/version","value":2}] }])).unwrap();
    let before = json!({"active":"square","controls":{"x":3},"version":1});
    let after = migrate(&before, 1, 2, &rules).unwrap();
    assert_eq!(
        after,
        json!({"selected":"square","controls":{"x":3,"y":2},"version":2})
    );
    assert_eq!(before["active"], "square");
    assert!(migrate(&before, 1, 3, &rules).is_err());
    assert!(
        migrate(
            &json!({"active":"x","selected":"do-not-overwrite"}),
            1,
            2,
            &rules
        )
        .is_err()
    );
}
#[test]
fn pack_updates_are_independent_and_failed_updates_restore_the_previous_collection() {
    let (_author_temp, author) = workspace();
    authoring::create(
        &author,
        "vectors-lab",
        "Vectors",
        "Physics",
        "Mechanics",
        false,
    )
    .unwrap();
    let pack = packs::build(
        &author,
        "mechanics",
        "Mechanics",
        1,
        &["vectors-lab".into()],
    )
    .unwrap();
    let (_reader_temp, reader) = workspace();
    packs::install(&reader, pack.clone(), false).unwrap();
    assert!(
        Catalog::load(&reader)
            .unwrap()
            .documents
            .contains_key("vectors-lab")
    );
    assert!(packs::install(&reader, pack.clone(), false).is_err());
    let mut broken = pack.clone();
    broken.version = 2;
    broken.lessons[0].manifest.prerequisites = vec!["unknown".into()];
    assert!(packs::install(&reader, broken, false).is_err());
    assert_eq!(packs::list(&reader).unwrap()[0].version, 1);
    let mut update = pack;
    update.version = 2;
    update.lessons[0].document.sections[0].paragraphs = vec!["Updated explanation".into()];
    packs::install(&reader, update, false).unwrap();
    assert_eq!(
        Catalog::load(&reader).unwrap().documents["vectors-lab"].sections[0].paragraphs[0],
        "Updated explanation"
    );
}
#[test]
fn database_v1_is_upgraded_with_its_existing_record_in_history() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("old.sqlite3");
    let conn = rusqlite::Connection::open(&path).unwrap();
    conn.execute_batch("CREATE TABLE progress(lesson_id TEXT PRIMARY KEY,revision INTEGER NOT NULL,payload TEXT NOT NULL,updated_at INTEGER NOT NULL); PRAGMA user_version=1;").unwrap();
    let record = json!({"lesson_id":"idea","revision":4,"lesson_version":1,"checkpoint_version":1,"state":{},"status":"in_progress","location":"Old","notes":"Saved years ago","updated_at":1000});
    conn.execute(
        "INSERT INTO progress VALUES('idea',4,?1,1000)",
        [record.to_string()],
    )
    .unwrap();
    drop(conn);
    let store = ProgressStore::open(&path).unwrap();
    assert_eq!(store.get("idea").unwrap().unwrap().notes, "Saved years ago");
    assert_eq!(store.history("idea").unwrap().len(), 1);
}
