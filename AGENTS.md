# Teaching content

When writing or editing a Logos lesson, workshop scene or interactive explanation, follow “Review the explanation from the reader’s seat” in docs/adding-a-lesson.md before handing it back. Review changed frames in the running product at phone and desktop widths, including later frames reached directly. Use only material the reader has already seen to explain the purpose, interpret the diagram and reproduce a result. Fix gaps you encounter. Record which frames and states you actually checked and any remaining limits.

The Playwright content-preview spec creates an offline index of lesson openings. Use the relevant interaction tests for changes beyond the opening. Keep tests for objective failures, such as a result disagreeing with its diagram. Evaluate the meaning of the prose from the rendered experience.

Run `./logos review` locally before handing over changed teaching content. The command includes uncommitted and untracked teaching files. For a targeted iteration, use `./logos review <lesson-id>`. The author preview displays the local result and marks later changes stale. Inspect the quoted findings in the report before rewriting content. GitHub Actions runs the ordinary product checks only.

Treat “review this lesson” as a request to follow the one-lesson review in docs/adding-a-lesson.md, including linked reference pages, the final exercise and saved-position recovery. Inspect the actual findings and report any unresolved issue.
