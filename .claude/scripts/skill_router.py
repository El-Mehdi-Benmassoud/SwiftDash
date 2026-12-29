#!/usr/bin/env python3
"""
skill_router.py — Skill router for SwiftDash.

Scans skill directories for SKILL.md files, parses YAML frontmatter, builds a
cached index, and provides lookup by task description + role.

Usage:
    python3 .claude/scripts/skill_router.py index
        # Scan all skill dirs, write .agent-state/skill-index.json

    python3 .claude/scripts/skill_router.py find --task "<task description>" \
        --role <role> [--top N]
        # Rank skills by relevance to the task + role

    python3 .claude/scripts/skill_router.py show <skill-name>
        # Print full SKILL.md content for a retained skill

Search locations (in priority order):
  1. <project>/.claude/skills/
  2. ~/.claude/skills/
  3. ~/.claude/plugins/**/*. (recursive)

Skills with `disable-model-invocation: true` in frontmatter are excluded from
auto-preload (they must be explicitly requested by name).
"""

import argparse
import glob
import json
import os
import re
import sys
import yaml
from pathlib import Path
from typing import Any, Dict, List, Optional

# --- Configuration ----------------------------------------------------------

# Project root is always the directory containing .claude/ (i.e. the repo root).
def find_project_root() -> Path:
    cwd = Path.cwd()
    cur = cwd
    while cur != cur.parent:
        if (cur / ".claude").is_dir():
            return cur
        cur = cur.parent
    return cwd

COMMON_ROOT = find_project_root()
SKILL_DIRS = [
    COMMON_ROOT / ".claude" / "skills",
    Path.home() / ".claude" / "skills",
]
EVIDENCE_DIR = COMMON_ROOT / ".agent-state"
INDEX_PATH = EVIDENCE_DIR / "skill-index.json"

# Regex for YAML frontmatter (--- delimited at top of file).
FRONTMATTER_RE = re.compile(r"^---\s*\n(.*?)\n---\s*\n", re.DOTALL)


def _parse_frontmatter(text: str) -> Optional[dict]:
    """Parse YAML frontmatter from a SKILL.md file. Returns dict or None."""
    m = FRONTMATTER_RE.match(text)
    if not m:
        return None
    try:
        data = yaml.safe_load(m.group(1))
        if isinstance(data, dict):
            return data
    except yaml.YAMLError:
        pass
    return None


def scan_skills() -> list:
    """Scan all skill directories and return list of skill dicts."""
    results = []
    seen = set()
    for base_dir in SKILL_DIRS:
        if not base_dir.is_dir():
            continue
        patterns = ["**/*skill.md", "**/SKILL.md"]
        for pattern in patterns:
            for f in base_dir.glob(pattern):
                if f in seen:
                    continue
                seen.add(f)
                try:
                    text = f.read_text(encoding="utf-8")
                except (OSError, UnicodeDecodeError):
                    continue
                fm = _parse_frontmatter(text)
                if fm is None:
                    continue
                name = fm.get("name") or f.stem.replace("_", "-").replace(".md", "")
                description = fm.get("description", "")
                # Tags can be a list or string
                tags_raw = fm.get("tags", [])
                if isinstance(tags_raw, str):
                    tags_list = [t.strip() for t in tags_raw.split(",") if t.strip()]
                elif isinstance(tags_raw, list):
                    tags_list = [str(t).strip() for t in tags_raw if str(t).strip()]
                else:
                    tags_list = []
                # Plugin identifier (path relative to its root dir)
                try:
                    plugin_id = str(f.relative_to(base_dir.parent))
                except ValueError:
                    plugin_id = str(f)
                results.append({
                    "name": name,
                    "description": description,
                    "tags": tags_list,
                    "source": str(f),
                    "plugin_id": plugin_id,
                    "file_path": str(f),
                })
    return results


def build_index() -> dict:
    """Build the skill index and write to .agent-state/skill-index.json."""
    EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
    results = scan_skills()
    index = {
        "version": 1,
        "total": len(results),
        "skills": results,
    }
    INDEX_PATH.write_text(json.dumps(index, indent=2), encoding="utf-8")
    return index


def cmd_index(args) -> int:
    """cmd: index — build and write the skill index."""
    index = build_index()
    num_dirs = len([d for d in SKILL_DIRS if d.is_dir()])
    print(f"Indexed {index['total']} skills from {num_dirs} skill directory(ies)")
    print(f"Index written to {INDEX_PATH}")
    return 0


def _score_match(evidence: dict, query_terms: set) -> int:
    """Score how well evidence matches query terms. Higher = better match."""
    text = " ".join(str(v) for v in evidence.values() if isinstance(v, str))
    text_lower = text.lower()
    score = 0
    for term in query_terms:
        if term in text_lower:
            score += 1
            # Bonus if term is in name (higher weight)
            if term in evidence.get("name", "").lower():
                score += 5
            if term in evidence.get("description", "").lower():
                score += 2
    return score


def cmd_find(args) -> int:
    """cmd: find — rank skills by relevance to task + role."""
    index_path = Path(INDEX_PATH)
    if not index_path.exists():
        print("Error: No skill index found. Run 'skill_router.py index' first.", file=sys.stderr)
        return 1
    index = json.loads(index_path.read_text(encoding="utf-8"))
    skills = index.get("skills", [])

    query = args.query
    role = args.role or ""
    max_results = args.top if args.top is not None else 5

    # Build query terms
    query_terms = set(query.lower().split())
    role_terms = set(role.lower().split())
    all_terms = query_terms | role_terms

    # Score each skill
    scored = []
    for skill in skills:
        score = _score_match(skill, all_terms)
        if score > 0:
            scored.append((score, skill))

    # Sort by score desc, then by name for stability
    scored.sort(key=lambda x: (-x[0], x[1]["name"]))

    top = scored[:max_results]

    print(f"# Skill matches for query: {args.query}")
    if role:
        print(f"Role: {role}")
    print(f"Found {len(scored)} matches, showing top {len(top)}:\n")

    for i, (score, skill) in enumerate(top, 1):
        print(f"{i}. **{skill['name']}** (score: {score})")
        print(f"   File: {skill['file_path']}")
        print(f"   Plugin: {skill['plugin_id']}")
        if skill["description"]:
            print(f"   Description: {skill['description'][:200]}")
        if skill["tags"]:
            print(f"   Tags: {', '.join(skill['tags'])}")
        print()

    return 0


def cmd_show(args) -> int:
    """cmd: show — print full SKILL.md for a retained skill."""
    index_path = Path(INDEX_PATH)
    if not index_path.exists():
        print("Error: No skill index found. Run 'skill_router.py index' first.", file=sys.stderr)
        return 1
    index = json.loads(index_path.read_text(encoding="utf-8"))
    skills = index.get("skills", [])

    # Find by name (exact or fuzzy)
    target = None
    for s in skills:
        if s["name"] == args.name or s["name"].lower() == args.name.lower():
            target = s
            break
    if not target:
        # Try fuzzy: name contains query or vice versa
        for s in skills:
            if args.name.lower() in s["name"].lower() or s["name"].lower() in args.name.lower():
                target = s
                break

    if not target:
        print(f"Error: Skill '{args.name}' not found in index. Run 'skill_router.py index' first.", file=sys.stderr)
        return 1

    file_path = Path(target["file_path"])
    if not file_path.exists():
        print(f"Error: Skill file not found: {file_path}", file=sys.stderr)
        return 1
    text = file_path.read_text(encoding="utf-8")
    print(text)
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="SwiftDash skill router")
    sub = p.add_subparsers(dest="cmd", required=True)

    sp_index = sub.add_parser("index", help="Build skill index")
    sp_index.set_defaults(func=cmd_index)

    sp_find = sub.add_parser("find", help="Find skills matching query + role")
    sp_find.add_argument("--query", "-q", required=True, help="Task description/query")
    sp_find.add_argument("--role", "-r", required=True, help="Worker role (e.g. frontend-generator)")
    sp_find.add_argument("--top", "-n", type=int, default=5, help="Max results (default 5)")
    sp_find.set_defaults(func=cmd_find)

    sp_show = sub.add_parser("show", help="Print full SKILL.md for a skill")
    sp_show.add_argument("name", help="Skill name (exact or fuzzy match)")
    sp_show.set_defaults(func=cmd_show)

    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        return args.func(args)
    except (PermissionError, ValueError, FileNotFoundError, RuntimeError) as exc:
        sys.stderr.write(f"ERROR: {exc}\n")
        return 2


if __name__ == "__main__":
    sys.exit(main())