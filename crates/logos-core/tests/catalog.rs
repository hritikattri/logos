use logos_core::{Catalog, Workspace};
use serde_json::{Value, json};
use std::path::Path;

fn fixture(root: &Path) -> Workspace {
    std::fs::create_dir(root.join("lessons")).unwrap();
    std::fs::write(
        root.join("logos.toml"),
        "[workspace]\nlessons='lessons'\ndata='.logos'\n",
    )
    .unwrap();
    Workspace::discover(Some(root)).unwrap()
}
fn manifest(id: &str, prerequisites: &[&str]) -> Value {
    json!({"schema_version":1,"id":id,"version":1,"checkpoint_version":1,"renderer":"test", "title":"An orbit", "subtitle":"A model", "description":"Investigate conserved energy", "subject":"Physics","topic":"Mechanics","tags":["gravity"],"objectives":["Understand energy"],"prerequisites":prerequisites,"preparation":[],"outline":[{"id":"orbit","title":"An orbit"}],"suggested_minutes":20})
}
fn write(root: &Path, folder: &str, value: Value) {
    let path = root.join("lessons").join(folder);
    std::fs::create_dir_all(&path).unwrap();
    std::fs::write(path.join("lesson.json"), value.to_string()).unwrap();
}
#[test]
fn discovers_nested_lessons_and_searches_multiple_fields() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    write(temp.path(), "physics/orbit", manifest("orbit", &[]));
    let catalog = Catalog::load(&ws).unwrap();
    assert_eq!(catalog.search("PHYSICS energy").len(), 1);
    assert_eq!(catalog.search("gravity missing").len(), 0);
}
#[test]
fn rejects_duplicates_missing_prerequisites_and_cycles() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    write(temp.path(), "one", manifest("one", &["two"]));
    assert!(
        Catalog::load(&ws)
            .unwrap_err()
            .to_string()
            .contains("missing prerequisite")
    );
    write(temp.path(), "two", manifest("two", &["one"]));
    assert!(
        Catalog::load(&ws)
            .unwrap_err()
            .to_string()
            .contains("cycle")
    );
    write(temp.path(), "two", manifest("one", &[]));
    assert!(
        Catalog::load(&ws)
            .unwrap_err()
            .to_string()
            .contains("Duplicate")
    );
}
#[test]
fn rejects_resources_outside_the_workspace() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    let mut value = manifest("orbit", &[]);
    value["standalone"] = json!({"entry":"../private.html","resources":["../private.html"]});
    write(temp.path(), "one", value);
    assert!(Catalog::load(&ws).is_err());
}
#[cfg(unix)]
#[test]
fn rejects_symlink_escapes() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    let outside = tempfile::tempdir().unwrap();
    std::fs::write(outside.path().join("private.txt"), "private").unwrap();
    std::os::unix::fs::symlink(outside.path(), temp.path().join("escape")).unwrap();
    assert!(ws.resolve(Path::new("escape/private.txt")).is_err());
}
#[test]
fn export_copies_only_whitelisted_resources_and_never_overwrites() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    std::fs::write(temp.path().join("public.html"), "lesson").unwrap();
    std::fs::write(temp.path().join("private.txt"), "reflection").unwrap();
    let mut value = manifest("orbit", &[]);
    value["standalone"] = json!({"entry":"public.html","resources":["public.html"]});
    write(temp.path(), "one", value);
    let catalog = Catalog::load(&ws).unwrap();
    let output = temp.path().join("export");
    logos_core::export::standalone(&ws, &catalog.lessons[0], &output).unwrap();
    assert_eq!(
        std::fs::read_to_string(output.join("public.html")).unwrap(),
        "lesson"
    );
    assert!(!output.join("private.txt").exists());
    assert!(logos_core::export::standalone(&ws, &catalog.lessons[0], &output).is_err());
}

#[test]
fn a_root_html_entry_is_not_replaced_by_its_own_redirect() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    std::fs::write(temp.path().join("index.html"), "the actual lesson").unwrap();
    let mut value = manifest("orbit", &[]);
    value["standalone"] = json!({"entry":"index.html","resources":["index.html"]});
    write(temp.path(), "one", value);
    let catalog = Catalog::load(&ws).unwrap();
    let output = temp.path().join("export");
    logos_core::export::standalone(&ws, &catalog.lessons[0], &output).unwrap();
    assert_eq!(
        std::fs::read_to_string(output.join("index.html")).unwrap(),
        "the actual lesson"
    );
}

#[test]
fn public_exports_refuse_personal_records() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    std::fs::create_dir(&ws.data).unwrap();
    std::fs::write(ws.data.join("reflection.html"), "private").unwrap();
    let mut value = manifest("orbit", &[]);
    value["standalone"] = json!({"entry":".logos/reflection.html","resources":[".logos"]});
    write(temp.path(), "one", value);
    let catalog = Catalog::load(&ws).unwrap();
    let output = temp.path().join("export");
    assert!(logos_core::export::standalone(&ws, &catalog.lessons[0], &output).is_err());
    assert!(!output.exists());
}

#[test]
fn collection_and_format_are_backward_compatible_and_validated() {
    let temp = tempfile::tempdir().unwrap();
    let ws = fixture(temp.path());
    write(temp.path(), "old", manifest("old", &[]));
    let catalog = Catalog::load(&ws).unwrap();
    let old = serde_json::to_value(&catalog.lessons[0]).unwrap();
    assert_eq!(old["collection"], "learn");
    assert_eq!(old["format"], "lesson");
    let mut research = manifest("dirac", &[]);
    research["collection"] = json!("research");
    research["format"] = json!("video");
    write(temp.path(), "research", research.clone());
    let catalog = Catalog::load(&ws).unwrap();
    let entry = serde_json::to_value(catalog.find("dirac").unwrap()).unwrap();
    assert_eq!(entry["collection"], "research");
    assert_eq!(entry["format"], "video");
    let mut workshop = manifest("space-mission", &[]);
    workshop["collection"] = json!("workshop");
    write(temp.path(), "workshop", workshop);
    let catalog = Catalog::load(&ws).unwrap();
    assert_eq!(
        serde_json::to_value(catalog.find("space-mission").unwrap()).unwrap()["collection"],
        "workshop"
    );
    research["format"] = json!("unrecognized");
    write(temp.path(), "research", research);
    assert!(Catalog::load(&ws).is_err());
}
