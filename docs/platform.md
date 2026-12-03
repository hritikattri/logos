# Authoring, knowledge, and durable records

Logos keeps its Rust service, React interface, and local SQLite storage. These additions support a growing library without requiring every subject to use the same lesson layout. Review scheduling and an experiment notebook are outside this change.

## Use the new pages

- **Search** finds authored explanations, equations, definitions, source descriptions, claims, and your saved lesson reflections. Notes are searched by the local service; they are never copied into the public content index.
- **Concepts** connects foundations, related ideas, and lessons across subjects. The first catalogue connects calculus, vectors, matrices, waves, energy, relativity, and quantum states. These links describe dependencies, not a claim that you have mastered a concept.
- **Workspace data** downloads a private backup and previews or applies restoration. Existing records are skipped by default. Explicit replacement keeps their earlier saved revisions.
- Lesson pages have a collapsed **Related concepts** disclosure, claim-level research references where supplied, and recovery history below the reflection editor.

## Author a data lesson

```bash
./logos new first-force --title "Explore a force" --subject Physics --topic Mechanics
./logos preview first-force
```

The command creates `lessons/first-force/lesson.json`, `content.json`, and `AUTHORING.md`. Edit the metadata and section content; preview reloads valid changes automatically. Invalid edits show an error while retaining the last valid content. Paragraphs are plain text, equations are TeX, and each section may have a choice question and a supported interactive block. Section IDs must match the manifest outline.

The built-in `document` renderer is always available. Data lessons need no JavaScript installation or binary rebuild. Their checkpoints use the existing save and conflict-handling service. A section check records exploration; it does not certify mastery.

For a custom interaction:

```bash
./logos new custom-force --title "Investigate a force" --subject Physics --topic Mechanics --interactive
./logos preview custom-force --interactive
```

This also scaffolds `web/src/lessons/custom-force/Lesson.tsx`. The starter delegates to the document reading; add an original model and experiment using the existing lesson props and diagram framework. Node and installed web dependencies are required for this authoring mode. The command generates the lazy renderer registry, starts the Rust API and Vite on available loopback ports, opens the preview, and stops Vite when interrupted. React edits use Vite’s live reload.

`web/scripts/catalog.mjs` generates `web/src/lessons/generated.ts`, `web/public/renderer-ids.json`, and `web/public/knowledge-index.json`. The imports remain explicit in the generated module so Vite can split and audit bundles. Do not edit generated inventories manually. Existing custom renderers and MDX readings remain supported.

## Interactive data blocks

Content API 1 supports the original vector-addition block in addition to reading and choice questions:

```json
{
  "kind": "vector-addition",
  "a": [1, 0],
  "b": [0, 1],
  "first_label": "First force",
  "second_label": "Second force",
  "unit": "N"
}
```

Put this object in a section’s `experiment` field. It uses the shared scene, attached labels, and pointer/keyboard controls. Vectors are bounded to components between −2 and 2; the resultant uses the sum. Changes save as normal lesson checkpoints. New diagram kinds require a compatible application release; arbitrary JavaScript is not executed from a content file.

## Versioned collections

```bash
./logos pack build mechanics --title "Mechanics" --lessons first-force --output outputs/mechanics.json
./logos pack install outputs/mechanics.json
./logos pack list
```

Pack builds contain only selected data lessons, their content, and concept definitions. Package schema, content API, IDs, source references, concept dependencies, lesson prerequisites, and documents are validated. Installation stages outside the active catalogue, then validates the resulting collection; a failed update restores the previous installation. Earlier successful package versions remain under `.logos/pack-previous-*`. Existing personal records are independent of lesson installation.

Versions must increase. `--allow-downgrade` supports an intentional package rollback. Compatibility is explicit through `content_api`; this release supports APIs 1 through 4. Reading and vector packs use API 1. Exploration labs and series metadata require API 2. Registered model bindings and authored comparisons require API 3. Chapter-wide activity references require API 4. Packs are data-only. Custom React simulations continue to ship with the application, while new readings, exercises, and supported data experiments can install without rebuilding it. See [the learning library](learning-library.md) for the new lab families and source audit.

`examples/packs/vectors.json` is a complete installable example. It is not added to your catalogue until you install it. Refresh the browser after installing a collection.

## Backup, restore, and recovery

```bash
./logos backup --output outputs/private-progress.json
./logos restore outputs/private-progress.json --dry-run
./logos restore outputs/private-progress.json
./logos restore outputs/private-progress.json --replace
```

Outputs must be new files. CLI backup files use owner-only permissions on Unix. Backups contain versioned checkpoints, reflections, timestamps, and saved revision history. A consistent SQLite transaction captures the export. Restoration validates the entire input before applying it transactionally. Replacement assigns a new current revision, preserving conflict detection and the previous history. Unknown lesson IDs remain in the backup/store, allowing removed lessons to be recovered later.

The browser restores JSON files up to 64 MB; the CLI can handle larger files. Preview restoration reports affected/skipped records without applying them. Browser data operations require pending edits to be saved first. After restoring, other open tabs must reload; stale writes receive a revision conflict.

SQLite schema 1 upgrades transactionally to schema 2. Existing current records become history entries. Newer unknown database schemas are refused. Every successful save records a recovery revision. The lesson UI lists the latest 100; the backup contains the full retained history. Recovery is for replacing a checkpoint/reflection after an unwanted edit, not an experiment notebook or manually curated collection of snapshots.

## Checkpoint migrations

Add an explicit migration to the lesson manifest when its checkpoint shape changes:

```json
{
  "from": 1,
  "to": 2,
  "operations": [
    { "op": "rename", "from": "/oldControl", "to": "/renamedControl" },
    { "op": "default", "path": "/newOption", "value": 0 },
    { "op": "set", "path": "/version", "value": 2 }
  ]
}
```

Declare it in `migrations`, and increment `checkpoint_version`. Operations use JSON pointers into objects: `rename`, `default`, `set`, and `remove`. A rename refuses to overwrite an existing destination or move a value inside itself. Missing migration links or invalid traversal leave the record untouched. Keep model-specific validation in the renderer.

The lesson host previews compatibility and offers **Update saved progress**. A compatible content-version update with the same checkpoint shape can retain the existing state. Incompatible updates retain the old record and reflection and still offer an explicit restart. Earlier revisions remain recoverable.

## Concepts, claims, and search

`concepts.json` defines stable IDs, descriptions, aliases, prerequisites, and related concepts. Lessons reference IDs in `concepts`. Prerequisites must exist and form an acyclic graph; related links may connect across subjects. Installed collections can contribute matching definitions; conflicting definitions are rejected.

Sources may have stable `id` values. A `claim` supplies an ID, explanatory text, a chapter/part, a kind (`established`, `model`, `interpretation`, or `open`), source references with locators, assumptions, and corrections. Claim references must resolve to source IDs and outline parts. The Dirac exploration supplies examples while keeping Veritasium as its teaching source and the technical references optional. Source links and mathematical verification remain editorial responsibilities; validation cannot prove a scientific explanation correct.

The build index extracts MDX readings and static prose/TeX from existing React lessons without executing them. Structured sections have direct destinations; some older React matches open the lesson as a whole. Runtime documents, source metadata, concepts, claims, and private reflection text are combined by the local search endpoint. No remote embedding or search service is required.

## Shared interface and checks

`web/src/theme.css` defines text sizes, spacing, surfaces, borders, and control sizes. New UI uses `components/ui`; legacy lesson typography now uses shared tokens, with a common control/prose floor. Existing scene and math components remain available. The author reference page is `/design`, with checked-in desktop and mobile visual baselines.

Browser tests now create an independent marked workspace, database, loopback service, and Chromium process for each journey. Each calculus lesson has its own case. Other cases cover application recovery, research, exponentials, function combinations, diagrams, package authoring/install/update, backups, migration, search, concept navigation, and a failed lesson that leaves the surrounding application usable. Traces are retained on failures. No personal records are used.

Run `./scripts/check` and the browser checks before release. Update visual baselines only after reviewing the actual change. For an individual journey, use `npm --prefix web run test:e2e -- --grep "limits"`. The independent fixtures allow targeted reruns without executing unrelated lessons.
