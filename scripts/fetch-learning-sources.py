#!/usr/bin/env python3
"""Fetch/verify the audited public source texts; all output stays in this repository.

No account, browser profile, API key, or third-party Python dependency is needed.
Downloaded text is an ignored editorial cache, never a product asset.
"""
import argparse
import concurrent.futures
import hashlib
import json
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "outputs/source-audit"
AUDIT = ROOT / "docs/sources/learning-library.json"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="verify the cached snapshot without using the network")
    parser.add_argument("--refresh", action="store_true", help="download again; report changes without rewriting the source ledger")
    args = parser.parse_args()
    entries = json.loads(AUDIT.read_text())["source_files"]
    CACHE.mkdir(parents=True, exist_ok=True)
    def process(entry):
        destination = CACHE / entry["cache_file"]
        if destination.parent != CACHE or destination.name != entry["cache_file"]:
            raise ValueError("Invalid cache path in source ledger")
        if not args.verify and (args.refresh or not destination.exists()):
            request = urllib.request.Request(entry["url"], headers={"User-Agent": "Logos source audit/1.0"})
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = response.read(8_000_001)
            if len(payload) > 8_000_000:
                raise ValueError("Source response exceeded 8 MB")
            destination.write_bytes(payload)
        digest = hashlib.sha256(destination.read_bytes()).hexdigest()
        return destination.name, digest == entry["sha256"]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(process, entries))
    changed = [name for name, matches in results if not matches]
    print(f"Checked {len(results)} source texts; {len(changed)} differ from the audited snapshot.")
    for name in changed:
        print("Changed:", name)
    if changed:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
