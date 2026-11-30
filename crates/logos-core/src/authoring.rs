use crate::{Catalog, Workspace, catalog::valid_id, content::Document};
use anyhow::{Result, bail};
use serde_json::json;
use std::path::PathBuf;

pub fn create(
    workspace: &Workspace,
    id: &str,
    title: &str,
    subject: &str,
    topic: &str,
    interactive: bool,
) -> Result<PathBuf> {
    if !valid_id(id) || [title, subject, topic].iter().any(|s| s.trim().is_empty()) {
        bail!("Use a lowercase hyphenated ID and nonempty title, subject, and topic");
    }
    if Catalog::load(workspace)?.find(id).is_some() {
        bail!("Lesson {id} already exists");
    }
    let folder = workspace.lessons.join(id);
    let module = workspace.root.join("web/src/lessons").join(id);
    if folder.exists() || (interactive && module.exists()) {
        bail!("Destination already exists");
    }
    let relative = folder.strip_prefix(&workspace.root)?.join("content.json");
    let manifest = json!({"schema_version":1,"id":id,"version":1,"checkpoint_version":1,"renderer":if interactive {id} else {"document"},"title":title,"subtitle":"An exploration to develop","description":"Replace this draft with a concrete description of what the learner will investigate.","subject":subject,"topic":topic,"tags":[],"objectives":["Replace this with an observable learning outcome"],"prerequisites":[],"concepts":[],"preparation":[],"outline":[{"id":"explore","title":"Explore the idea"}],"suggested_minutes":20,"content_file":relative});
    let document = json!({"schema_version":1,"sections":[{"id":"explore","title":"Explore the idea","paragraphs":["Introduce the problem, define the terms, and explain what the learner can try. Replace this draft before publishing."],"equations":[],"question":null}]});
    let parsed: Document = serde_json::from_value(document.clone())?;
    parsed.validate()?;
    std::fs::create_dir(&folder)?;
    let result = (|| -> Result<()> {
        std::fs::write(
            folder.join("lesson.json"),
            serde_json::to_vec_pretty(&manifest)?,
        )?;
        std::fs::write(
            folder.join("content.json"),
            serde_json::to_vec_pretty(&document)?,
        )?;
        std::fs::write(
            folder.join("AUTHORING.md"),
            "# Authoring\n\nEdit lesson.json for metadata, concepts, sources, claims, and checkpoint migrations. Edit content.json for reading sections, TeX equations, and checks. Section IDs must match the outline. Run `logos preview ID` for live data preview and `logos check` before building a pack.\n\nCustom experiments can be scaffolded with --interactive; their model and layout remain ordinary TypeScript. Use the shared reading, diagram, control, and progress components. See docs/adding-a-lesson.md.\n",
        )?;
        if interactive {
            std::fs::create_dir_all(module.parent().unwrap())?;
            std::fs::create_dir(&module)?;
            std::fs::write(
                module.join("Lesson.tsx"),
                "import type { LessonProps } from '../registry';\nimport { DocumentLesson } from '../document/Lesson';\n\n// Add an original experiment here; retain the host’s reading and save contract.\nexport default function Lesson(props: LessonProps) {\n  return <DocumentLesson {...props} />;\n}\n",
            )?;
        }
        Catalog::load(workspace)?;
        Ok(())
    })();
    if let Err(error) = result {
        let _ = std::fs::remove_dir_all(&folder);
        if interactive {
            let _ = std::fs::remove_dir_all(&module);
        }
        return Err(error);
    }
    Ok(folder)
}
