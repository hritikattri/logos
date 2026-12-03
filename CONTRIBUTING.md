# Working on Logos

Keep `main` stable. Start each wave from an up-to-date main and keep related work on one feature branch.

```sh
git switch main
git pull --ff-only
git switch -c feature/short-description
```

On a new clone, enable the versioned hooks once with `git config --local core.hooksPath .githooks`. The pre-commit hook checks the staged diff for whitespace errors. The message hook accepts ordinary descriptive subjects such as “Show the light-year conversion in the distance ladder”. Longer subjects receive a suggestion.

Push the branch with `git push -u origin HEAD` and open a pull request into main. Before merging a wave, run the full suite with `./scripts/check --browser` using the dependencies described in the README. Keep the feature branch current with main and merge after the GitHub Actions job **check** passes. A solo maintainer can merge their own pull request. A squash merge works well when the wave includes exploratory commits.

## GitHub setup

The repository ruleset in `.github/rulesets/stable-main.json` requires a pull request and a passing check, and blocks force pushes and deletion of main. A repository administrator can import it under **Settings → Rules → Rulesets → New ruleset → Import a ruleset**. Verify that **Stable main** is active and targets main after import. GitHub stores the active rule server-side.
