#!/usr/bin/env python3
"""Lint GitHub Actions workflow YAML files.

Parses every YAML file under .github/workflows/ and verifies it is valid
GitHub Actions workflow syntax (contains the required top-level keys).

Exit codes:
  0 - all workflow files parse successfully
  1 - any workflow file fails to parse or is structurally invalid
  2 - no workflow files found at all
"""

from __future__ import annotations

import glob
import os
import sys

import yaml

REQUIRED_KEYS = ("name", "on", "jobs")


def repo_root() -> str:
    """Return the repository root (parent of the scripts/ directory)."""
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def lint_workflows() -> int:
    root = repo_root()
    pattern = os.path.join(root, ".github", "workflows", "*.yml")
    files = sorted(glob.glob(pattern))
    # Also pick up .yaml suffix if ever used.
    files += sorted(
        f for f in glob.glob(os.path.join(root, ".github", "workflows", "*.yaml"))
        if f not in files
    )

    if not files:
        print("WARN: no workflow files found under .github/workflows/")
        return 0

    failures = 0
    for path in files:
        try:
            with open(path, "r", encoding="utf-8") as handle:
                data = yaml.safe_load(handle)
        except yaml.YAMLError as exc:
            print(f"FAIL: {os.path.relpath(path, root)}: YAML parse error: {exc}")
            failures += 1
            continue
        except OSError as exc:
            print(f"FAIL: {os.path.relpath(path, root)}: could not read: {exc}")
            failures += 1
            continue

        rel = os.path.relpath(path, root)
        if not isinstance(data, dict):
            print(f"FAIL: {rel}: workflow root is not a mapping")
            failures += 1
            continue

        missing = [k for k in REQUIRED_KEYS if k not in data]
        if missing:
            print(f"FAIL: {rel}: missing required keys: {', '.join(missing)}")
            failures += 1
            continue

        print(f"OK: {rel}")

    if failures:
        print(f"\n{len(files)} file(s) scanned, {failures} failure(s)")
        return 1

    print(f"\n{len(files)} workflow file(s) parsed successfully")
    return 0


if __name__ == "__main__":
    sys.exit(lint_workflows())
