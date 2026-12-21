#!/usr/bin/env python3
import json
import re
import sys
import time
import urllib.request

BASE_URL = "https://rpcs3.net/compatibility?api=v1&r={per_page}&p={page}"
PER_PAGE = 200
MAX_PAGES = 200          # safety net
MIN_ENTRIES = 5000       # refuse to overwrite with a suspiciously small list
OUTPUT = sys.argv[1] if len(sys.argv) > 1 else "compatibility.json"
UA = "ps3-game-randomizer-updater (+https://github.com/FlexBy420/ps3-game-randomizer)"


def fetch(page, retries=4):
    url = BASE_URL.format(per_page=PER_PAGE, page=page)
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = json.load(r)
            if data.get("return_code") not in (0, None):
                raise RuntimeError(f"return_code={data.get('return_code')}")
            return data.get("results") or {}
        except Exception as e:
            print(f"  page {page} attempt {attempt} failed: {e}", file=sys.stderr)
            if attempt == retries:
                raise
            time.sleep(5 * attempt)


def main():
    results = {}
    for page in range(1, MAX_PAGES + 1):
        chunk = fetch(page)
        new = {k: v for k, v in chunk.items() if k not in results}
        print(f"page {page}: {len(chunk)} entries, {len(new)} new")
        if not new:
            break
        results.update(new)
        time.sleep(0.5)  # be nice to the server

    if len(results) < MIN_ENTRIES:
        sys.exit(f"Only {len(results)} entries fetched (< {MIN_ENTRIES}), aborting.")

    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump({"return_code": 0, "results": results}, f, ensure_ascii=False, indent=4)
    print(f"Saved {len(results)} entries to {OUTPUT}")


if __name__ == "__main__":
    main()
