"""Run the complete editorial screen on the local checkout."""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import fcntl
import json
import os
from pathlib import Path
import shutil
import signal
import re
import subprocess
import sys
import time
from urllib.request import Request, urlopen

from editorial import MODEL, OUT, main as screen

ROOT = Path.cwd()
# Keep this default in sync with scripts/lib/cache.sh.
BUILD = Path(
    os.environ.get("LOGOS_CACHE_DIR")
    or Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache") / "logos"
)
RUNTIME = BUILD / "ollama"
STATE = OUT / "results.json"
API = "http://127.0.0.1:11439"
IMAGE = "ollama/ollama@sha256:ceaad0844eda02ddc59d9b40551de7264a564ba7a16a90e241d1c582f0df992d"


def scope(*args):
    return json.loads(subprocess.check_output([sys.executable, "scripts/review-scope.py", *args]))


def tags():
    with urlopen(API + "/api/tags", timeout=3) as response:
        return json.load(response)["models"]


def runtime():
    bundled = RUNTIME / "bin/ollama"
    if not bundled.exists() and not shutil.which("ollama"):
        RUNTIME.mkdir(parents=True, exist_ok=True)
        container = subprocess.check_output(["docker", "create", IMAGE], text=True).strip()
        try:
            (RUNTIME / "lib/ollama").mkdir(parents=True, exist_ok=True)
            (RUNTIME / "bin").mkdir(exist_ok=True)
            subprocess.run(["docker", "cp", container + ":/lib/ollama/.", str(RUNTIME / "lib/ollama")], check=True)
            subprocess.run(["docker", "cp", container + ":/bin/ollama", str(bundled)], check=True)
        finally:
            subprocess.run(["docker", "rm", container], check=True)
    return str(bundled) if bundled.exists() else "ollama"


@contextmanager
def model_service():
    child = None
    try:
        try:
            models = tags()
        except OSError:
            binary = runtime()
            for name in ("models", "identity", "tmp"):
                (RUNTIME / name).mkdir(parents=True, exist_ok=True)
            command = [binary, "serve"]
            if sys.platform.startswith("linux") and shutil.which("bwrap"):
                home = str(Path.home())
                command = ["bwrap", "--die-with-parent", "--ro-bind", "/", "/", "--dev-bind", "/dev", "/dev",
                           "--tmpfs", "/home", "--dir", home, "--bind", str(RUNTIME / "identity"), home + "/.ollama",
                           "--bind", str(ROOT), str(ROOT), "--chdir", str(ROOT), *command]
            env = dict(os.environ, OLLAMA_HOST=API, OLLAMA_MODELS=str(RUNTIME / "models"),
                       OLLAMA_NO_CLOUD="1", TMPDIR=str(RUNTIME / "tmp"))
            with (RUNTIME / "service.log").open("a") as log:
                child = subprocess.Popen(command, env=env, stdout=log, stderr=log, start_new_session=True)
            for _ in range(150):
                if child.poll() is not None:
                    raise RuntimeError(f"Ollama stopped. See {RUNTIME / 'service.log'}")
                try:
                    models = tags()
                    break
                except OSError:
                    time.sleep(.2)
            else:
                raise RuntimeError("Local model service did not start")
        if MODEL not in {model["name"] for model in models}:
            print(f"Downloading {MODEL} to the local model service", flush=True)
            request = Request(API + "/api/pull", data=json.dumps({"model": MODEL, "stream": False}).encode(),
                              headers={"Content-Type": "application/json"})
            with urlopen(request, timeout=1800) as response:
                if json.load(response).get("status") != "success":
                    raise RuntimeError("Model download did not finish")
        yield
    finally:
        if child is not None and child.poll() is None:
            os.killpg(child.pid, signal.SIGTERM)
            child.wait(timeout=20)


def write_state(rows):
    tmp = STATE.with_suffix(".tmp")
    tmp.write_text(json.dumps(rows))
    tmp.replace(STATE)


def run(args):
    snapshot = scope("snapshot")
    targets = list(snapshot) if args.all else args.ids or scope()
    if set(targets) - snapshot.keys():
        raise ValueError("Unknown lesson: " + ", ".join(sorted(set(targets) - snapshot.keys())))
    rows = json.loads(STATE.read_text()) if STATE.exists() else {}
    if args.if_stale:
        targets = [key for key in targets if rows.get(key, {}).get("revision") != snapshot[key]
                   or rows[key]["status"] not in ("Passed", "Needs revision")]
    if not targets:
        print("No changed lessons need review.")
        return 0
    run_id = str(time.time_ns())
    (OUT / "active").write_text(run_id)
    def record(key, status, findings=(), reconstructions=()):
        rows[key] = {"lesson": key, "revision": snapshot[key], "run": run_id, "status": status, "findings": findings, "reconstructions": reconstructions,
                     "updated": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    for key in targets:
        record(key, "Review incomplete")
    write_state(rows)
    env = dict(os.environ, CARGO_HOME=str(BUILD / "cargo"), CARGO_TARGET_DIR=str(BUILD / "target"),
               LOGOS_REVIEW_TARGETS=json.dumps(targets))
    if chromium := shutil.which("chromium"):
        env.setdefault("LOGOS_CHROMIUM", chromium)
    for command in (["npm", "--prefix", "web", "run", "build"], ["cargo", "build", "--locked"],
                    ["npm", "--prefix", "web", "run", "test:e2e", "--", "editorial.spec.ts"]):
        subprocess.run(command, env=env, check=True)
    journeys = "|".join(re.escape(key) for key in targets)
    subprocess.run(["npm", "--prefix", "web", "run", "test:e2e", "--", "--pass-with-no-tests",
                    "--grep", rf"@review:(?:{journeys})(?:\s|$)"], env=env, check=True)
    findings = {key: [] for key in targets}
    reconstructions = {key: [] for key in targets}

    def publish_passage(row):
        key = row["lesson"]
        findings[key].extend(dict(f, section=row["section"]) for f in row.get("findings", []))
        reconstructions[key].append({k: row[k] for k in ("section", "part", "question", "answer", "citations", "status")})
        record(key, "Review incomplete", findings[key], reconstructions[key])
        write_state(rows)

    try:
        with model_service():
            subprocess.run([sys.executable, "scripts/editorial-calibration.py"], check=True)
            code = screen(on_passage=publish_passage)
    except Exception:
        print("Local review incomplete.", file=sys.stderr)
        raise
    for key in targets:
        record(key, "Needs revision" if findings[key] else "Passed", findings[key], reconstructions[key])
    write_state(rows)
    final = scope("snapshot")
    if any(final.get(key) != snapshot[key] for key in targets):
        raise RuntimeError("Lesson inputs changed while reviewing. Run logos review again.")
    return 3 if code else 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--if-stale", action="store_true")
    arguments = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    with (OUT / "review.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        sys.exit(run(arguments))
