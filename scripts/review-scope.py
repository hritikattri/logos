"""Local review revisions. Both CLI and preview use this file (embedded in the server)."""
import fcntl
import hashlib
import json
import subprocess
import sys
from pathlib import Path

STATE = Path("outputs/editorial/results.json")
INPUTS = ["lessons", "web/src", "web/public", "web/scripts", "assets", "crates",
          "mathematics", "physics", "astronomy", "simulations", "concepts.json",
          "web/package*.json", "web/vite.config.ts", "Cargo.*", "scripts/editorial*",
          "scripts/review*", "scripts/local-review*", "web/e2e/*.ts"]


def git(*args):
    return subprocess.check_output(["git", *args], stderr=subprocess.DEVNULL)


def paths(*args):
    return [Path(p.decode()) for p in git(*args, "--", *INPUTS).split(b"\0") if p]


def revisions():
    owners = {p.parent: json.loads(p.read_text())["id"] for p in Path("lessons").rglob("lesson.json")}
    groups = {name: hashlib.sha256() for name in [*owners.values(), "@dyson-review", "*"]}
    def owner(p):
        if str(p).startswith(("web/src/pages/DysonReview", "web/src/pages/dyson-review", "web/public/dyson-sky/")):
            return "@dyson-review"
        return next((owners[parent] for parent in p.parents if parent in owners), "*")
    for path in sorted(set(paths("ls-files", "-z", "--cached", "--others", "--exclude-standard"))):
        # The build regenerates this from the authored sources already included here.
        if path == Path("web/public/knowledge-index.json"):
            continue
        if path.is_file() and not path.is_symlink():
            groups[owner(path)].update(str(path).encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    shared = groups.pop("*").hexdigest()
    return {name: shared + group.hexdigest() for name, group in groups.items()}, owner


def state():
    return json.loads(STATE.read_text()) if STATE.exists() else {}


def status():
    if not STATE.exists():
        return []
    revisions_now, _ = revisions()
    rows = [dict(row, current=row["revision"] == revisions_now[key]) for key, row in state().items() if key in revisions_now]
    lockfile = STATE.parent / "review.lock"
    if lockfile.exists():
        with lockfile.open() as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_SH | fcntl.LOCK_NB)
            except BlockingIOError:
                for row in rows:
                    if row["status"] == "Review incomplete" and row.get("run") == (STATE.parent / "active").read_text():
                        row["status"] = "Review running"
    return rows


def main():
    if sys.argv[1:] == ["status"]:
        print(json.dumps(status()))
        return
    current, owner = revisions()
    if sys.argv[1:] == ["snapshot"]:
        print(json.dumps(current))
        return
    base = subprocess.run(["git", "merge-base", "HEAD", "main"], capture_output=True, text=True)
    changed = set(paths("diff", "--name-only", "--no-renames", "-z", base.stdout.strip() or "HEAD"))
    changed.update(paths("ls-files", "-z", "--others", "--exclude-standard"))
    targets = {owner(path) for path in changed}
    previous = state()
    candidates = set(current) if "*" in targets else targets
    # Previously reviewed entries can also go stale after a branch is merged into main.
    candidates.update(key for key in previous if key in current)
    print(json.dumps(sorted(key for key in candidates if key in current and
          (previous.get(key, {}).get("revision") != current[key] or previous[key].get("status") != "Passed"))))


if __name__ == "__main__":
    main()
