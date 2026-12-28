#!/usr/bin/env python3
"""Scan the codebase for forbidden backend libraries.

Forbidden (per docs/BUILD-SPEC.md):
  Ribbon, Hystrix, Zuul, Spring Cloud Sleuth, RestTemplate

The scan searches Java sources and build manifests under services/ (and
root-level build files) for any occurrence of these tokens. Use of these
libraries is a hard build failure.

Exit codes:
  0 - no forbidden library references found
  1 - one or more forbidden library references found
  2 - scan could not be performed
"""

from __future__ import annotations

import os
import re
import sys

FORBIDDEN = ["Ribbon", "Hystrix", "Zuul", "Sleuth", "RestTemplate"]

# File extensions / names worth scanning.
EXTENSIONS = (".java", ".kt", ".gradle", ".kts")
BUILD_FILES = ("pom.xml", "build.gradle", "build.gradle.kts", "settings.gradle")


def repo_root() -> str:
    """Return the repository root (parent of the scripts/ directory)."""
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def should_scan(path: str) -> str:
    """Return a reason string if the file should be scanned, else None."""
    basename = os.path.basename(path)
    if basename in BUILD_FILES:
        return "build manifest"
    if path.endswith(EXTENSIONS):
        return "source"
    return None


def scan_forbidden_libs() -> int:
    root = repo_root()
    # Compile one case-insensitive regex with word boundaries for speed.
    pattern = re.compile(
        r"\b(" + "|".join(re.escape(token) for token in FORBIDDEN) + r")\b",
        re.IGNORECASE,
    )

    hits: list[tuple[str, int, str]] = []
    scanned_dirs = [os.path.join(root, "services"), root]

    visited_files = set()
    for scan_dir in scanned_dirs:
        if not os.path.isdir(scan_dir):
            continue
        for dirpath, _dirnames, filenames in os.walk(scan_dir):
            # Skip build/target directories to avoid compiled artifacts.
            if "/target/" in dirpath or dirpath.endswith("/target"):
                continue
            for filename in filenames:
                full = os.path.join(dirpath, filename)
                if full in visited_files:
                    continue
                reason = should_scan(full)
                if not reason:
                    continue
                # When scanning the repo root, limit to build files only;
                # services/ covers the source code.
                if scan_dir == root and reason != "build manifest":
                    continue
                visited_files.add(full)
                try:
                    with open(full, "r", encoding="utf-8", errors="replace") as handle:
                        for lineno, line in enumerate(handle, start=1):
                            match = pattern.search(line)
                            if match:
                                hits.append(
                                    (os.path.relpath(full, root), lineno, match.group(0))
                                )
                except OSError:
                    continue

    if hits:
        print("FAIL: forbidden library references detected:")
        for path, lineno, token in hits:
            print(f"  {path}:{lineno}: {token}")
        print(
            "Forbidden libraries (Ribbon, Hystrix, Zuul, Sleuth, RestTemplate) "
            "are strictly forbidden. Use RestClient / @HttpExchange and "
            "Spring Cloud LoadBalancer / Resilience4j instead."
        )
        return 1

    print("OK: no forbidden library references found")
    return 0


if __name__ == "__main__":
    sys.exit(scan_forbidden_libs())
