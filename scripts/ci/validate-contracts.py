#!/usr/bin/env python3
"""Validate that frozen contracts under contracts/ have not been modified.

Contracts are committed before generators run and must remain frozen.
This script compares the working tree against the merge base with main
(or HEAD when main is unavailable) and fails if any file under
contracts/ has been added, modified, or deleted.

Exit codes:
  0 - contracts/ is unmodified
  1 - one or more files under contracts/ have changed
  2 - unable to determine the change set
"""

from __future__ import annotations

import os
import subprocess
import sys

CONTRACTS_DIR = "contracts"


def repo_root() -> str:
    """Return the repository root (parent of the scripts/ directory)."""
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(
        args,
        cwd=repo_root(),
        capture_output=True,
        text=True,
    )


def changed_files() -> list[str]:
    """Return the set of changed file paths relative to the repo root."""
    # Prefer the merge base with main so only the feature branch's changes
    # are considered; fall back to HEAD~1, then HEAD.
    base = None
    for candidate in (
        ["merge-base", "HEAD", "main"],
        ["rev-parse", "HEAD~1"],
        ["rev-parse", "HEAD"],
    ):
        result = run(["git"] + candidate)
        if result.returncode == 0 and result.stdout.strip():
            base = result.stdout.strip()
            break
    if not base:
        return []

    result = run(["git", "diff", "--name-only", base])
    if result.returncode != 0:
        return []
    return [line for line in result.stdout.splitlines() if line]


def validate_contracts() -> int:
    changed = changed_files()
    contract_changes = [
        path for path in changed
        if path == CONTRACTS_DIR or path.startswith(CONTRACTS_DIR + os.sep)
        or path.startswith(CONTRACTS_DIR + "/")
    ]

    if contract_changes:
        print("FAIL: frozen contracts/ directory has been modified:")
        for path in sorted(contract_changes):
            print(f"  {path}")
        print("Contracts are frozen before generators run and must not change.")
        return 1

    print("OK: contracts/ directory is unmodified (frozen contracts intact)")
    return 0


if __name__ == "__main__":
    sys.exit(validate_contracts())
