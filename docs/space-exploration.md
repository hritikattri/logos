# Space Exploration

The Workshop is a third catalogue collection alongside Learn and Research. A Workshop project is represented by a common series ID; chapters are independent lesson records ordered by series position. `/workshop/space-exploration` lists the 30 authored chapters and the seven scientific tools. All reading, evidence, progress, reflection and search paths use the existing Logos APIs.

## Content and evidence

Chapter manifests and content live in `lessons/workshop/space-exploration/`. Each chapter contains a mission question, guided explanatory frames, two checks with choice-specific feedback, and a registered interaction. The source dossiers at `docs/sources/space-exploration/` capture reference locations, worked examples and limits. Primary mission records and measured reference data are distinguished from hypothetical models. A public source can describe an unflown concept; that does not turn it into demonstrated flight performance.

The data snapshot includes round-number solar-system distances, the Voyager family portrait epoch and heliocentric distance, and a reported TRAPPIST-1 d transit solution with uncertainties. See `docs/sources/space-exploration/data-provenance.md` for provenance and limitations. The historical Voyager distance is not an exact state vector or a live ephemeris.

## Models and storage

Numerical models, figures and local reference data live in `web/src/domains/space/`. Seventeen chapters bind these models by ID. Twelve chapters store their comparison choices directly in the reading. Mission Design Studio uses a custom section for its side-by-side scenarios and exports. Opening, experiment and interpretation sections share one activity checkpoint. Changing sections preserves the learner’s inputs. Display the rule and numerical working alongside each result. Model inputs are range-validated; pure functions calculate readouts. Sampled orbits are illustrations with explicit numerical and physical assumptions. Prescribed relativistic journeys do not solve for an engine, and conceptual nuclear pulse, fusion and antimatter studies use qualitative evidence rather than operational device designs.

Mission Design Studio compares real mission records and hypothetical mission requirements separately from its two adjustable educational model scenarios. It saves up to six named comparisons in the lesson's existing checkpoint, including the selected mission records. Exports contain results and, in JSON, the corresponding model inputs. No network access is required to read or use the project after building Logos.

Run `python3 scripts/verify-space-exploration.py` to check the corpus structure and independent numerical identities; `./scripts/check` verifies the full catalogue, equations, models, and build. The browser journey in `web/e2e/workshop.spec.ts` exercises all 30 chapters, the studio, and the 3D scene in isolated workspaces.
