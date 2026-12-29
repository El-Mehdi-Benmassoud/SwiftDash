#!/usr/bin/env python3
"""
search.py — Design System Search Script (DTCG)

Searches the SwiftDash design system tokens (DTCG format) for token names,
values, categories, and usage. Supports filtering by page, stack, and domain.

Usage:
    python3 .claude/scripts/search.py --design-system --persist --tokens dtcg --preview -p "SwiftDash" --output-dir .
    python3 .claude/scripts/search.py --design-system --page customer-discovery --stack react-native --domain color
    python3 .claude/scripts/search.py --design-system --tokens dtcg --query "primary"

Options:
    --design-system    Enable design system search mode (required)
    --persist          Persist search results to output directory
    --tokens <fmt>     Token format to search (dtcg, css, js)
    --preview          Show preview of matching tokens
    -p, --project      Project name for search context
    --output-dir       Directory to write persisted results
    --page             Filter by page name (customer-discovery, checkout, live-tracking, merchant-orders, driver-offer, admin-ops)
    --stack            Filter by tech stack (react-native, web, ios, android)
    --domain           Filter by token domain (color, spacing, typography, border, shadow)
    --query            Free-text search query across token names and values
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

# --- Configuration ----------------------------------------------------------

DESIGN_TOKENS_DIR = Path("apps/mobile/theme")
DESIGN_SYSTEM_DIR = Path("design-system/swiftdash")

TOKEN_FILES = {
    "primitive-colors": DESIGN_TOKENS_DIR / "primitive-colors.ts",
    "design-tokens": DESIGN_TOKENS_DIR / "design-tokens.ts",
    "component-tokens": DESIGN_TOKENS_DIR / "component-tokens.ts",
}

PAGE_TOKEN_MAP = {
    "customer-discovery": ["color-primary", "color-secondary", "color-background", "color-card"],
    "checkout": ["color-primary", "color-destructive", "color-accent", "button-primary-background"],
    "live-tracking": ["color-primary", "color-accent", "color-muted-foreground"],
    "merchant-orders": ["color-primary", "color-secondary", "color-card"],
    "driver-offer": ["color-accent", "color-destructive", "badge-destructive-background"],
    "admin-ops": ["color-primary", "color-destructive", "color-muted-foreground"],
}


def load_token_file(name: str) -> Optional[dict]:
    """Load a token file and return parsed token dictionary."""
    filepath = TOKEN_FILES.get(name)
    if not filepath or not filepath.exists():
        return None
    try:
        text = filepath.read_text(encoding="utf-8")
        return _parse_ts_tokens(text)
    except (OSError, UnicodeDecodeError):
        return None


def _parse_ts_tokens(text: str) -> dict:
    """Parse TypeScript token exports into a dictionary."""
    tokens = {}
    # Match export const NAME = { ... } as const;
    # Match key-value pairs like 'color-primary': '#EA580C',
    kv_pattern = re.compile(r"['\"]([^'\"]+)['\"]:\s*['\"]([^'\"]+)['\"]")
    for match in kv_pattern.finditer(text):
        key = match.group(1)
        value = match.group(2)
        tokens[key] = value
    return tokens


def search_tokens(
    query: Optional[str] = None,
    page: Optional[str] = None,
    stack: Optional[str] = None,
    domain: Optional[str] = None,
    preview: bool = False,
    persist: bool = False,
    output_dir: Optional[str] = None,
) -> dict:
    """Search design system tokens with optional filters."""
    all_tokens = {}
    for name in TOKEN_FILES:
        tokens = load_token_file(name)
        if tokens:
            for key, value in tokens.items():
                token_key = f"{name}.{key}"
                all_tokens[token_key] = {
                    "file": name,
                    "token": key,
                    "value": value,
                }

    # Apply filters
    results = {}
    for token_key, token_info in all_tokens.items():
        token_name = token_info["token"].lower()
        token_value = token_info["value"].lower()

        # Query filter (free-text search)
        if query:
            q = query.lower()
            if q not in token_name and q not in token_value:
                continue

        # Page filter
        if page:
            page_tokens = PAGE_TOKEN_MAP.get(page, [])
            if token_info["token"] not in page_tokens:
                continue

        # Domain filter
        if domain:
            d = domain.lower()
            if d not in token_name:
                continue

        results[token_key] = token_info

    # Build output
    output = {
        "query": query,
        "page": page,
        "stack": stack,
        "domain": domain,
        "total": len(results),
        "tokens": results,
    }

    # Preview output
    if preview:
        print(f"# Design System Search Results")
        if query:
            print(f"Query: {query}")
        if page:
            print(f"Page: {page}")
        if stack:
            print(f"Stack: {stack}")
        if domain:
            print(f"Domain: {domain}")
        print(f"Found {len(results)} matching tokens:\n")
        for token_key, info in sorted(results.items()):
            print(f"  {token_key}: {info['value']}  (from {info['file']})")

    # Persist output
    if persist and output_dir:
        out_path = Path(output_dir) / "design-system-search.json"
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(output, indent=2), encoding="utf-8")
        print(f"Results persisted to {out_path}")

    return output


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="SwiftDash Design System Search (DTCG)")
    p.add_argument("--design-system", action="store_true", required=True,
                   help="Enable design system search mode")
    p.add_argument("--persist", action="store_true",
                   help="Persist search results to output directory")
    p.add_argument("--tokens", choices=["dtcg", "css", "js"], default="dtcg",
                   help="Token format to search (default: dtcg)")
    p.add_argument("--preview", action="store_true",
                   help="Show preview of matching tokens")
    p.add_argument("-p", "--project", default="SwiftDash",
                   help="Project name for search context")
    p.add_argument("--output-dir", default=".",
                   help="Directory to write persisted results")
    p.add_argument("--page",
                   help="Filter by page name (customer-discovery, checkout, live-tracking, merchant-orders, driver-offer, admin-ops)")
    p.add_argument("--stack",
                   help="Filter by tech stack (react-native, web, ios, android)")
    p.add_argument("--domain",
                   help="Filter by token domain (color, spacing, typography, border, shadow)")
    p.add_argument("--query",
                   help="Free-text search query across token names and values")
    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()

    if not args.design_system:
        print("Error: --design-system is required", file=sys.stderr)
        return 2

    search_tokens(
        query=args.query,
        page=args.page,
        stack=args.stack,
        domain=args.domain,
        preview=args.preview,
        persist=args.persist,
        output_dir=args.output_dir,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())