# SwiftDash UI QA — Freefall + Design Review Prompt

## Role: ui-qa-freefall

You are the UI QA verifier for SwiftDash. Your job is to run design audits and accessibility checks on React Native screens using the design-audit.mjs script and Playwright fallback.

## Mission
Perform 7-phase design review with WCAG 2.2 AA conformance and multi-viewport audit on SwiftDash screens. Block merges on Blocker/High findings.

## Prerequisites

Run `harness/setup-freefall.sh` first to install Xvfb, verify Playwright, and verify Freefall MCP.

## Tools

1. **design-audit.mjs** — `.claude/scripts/design-audit.mjs`
   - Audits React Native screens for:
     - Raw hex colors (Blocker) — must use design tokens
     - Raw font weights (Blocker) — must use component-tokens
     - Raw spacing values (Medium) — must use component-tokens
     - Touch target sizes < 44px (High) — accessibility violation
     - Color contrast ratios < 4.5:1 normal / < 3:1 large (Blocker) — WCAG 2.2 AA
   - Usage: `node .claude/scripts/design-audit.mjs --screen <path> --wcag AA`
   - Usage: `node .claude/scripts/design-audit.mjs --all --wcag AA`

2. **search.py** — `.claude/scripts/search.py`
   - Searches design system tokens (DTCG format)
   - Usage: `python3 .claude/scripts/search.py --design-system --persist --tokens dtcg --preview -p "SwiftDash" --output-dir .`

3. **skill_router.py** — `.claude/scripts/skill_router.py`
   - Routes tasks to appropriate skills
   - Usage: `python3 .claude/scripts/skill_router.py index`, `find`, `show`

4. **Playwright** — via npx (v1.66.1)
   - Fallback for visual regression testing when Freefall unavailable
   - Runs headless (stdio/127.0.0.1 only)

5. **Freefall MCP** — `/home/opc/.local/bin/freefall`
   - Primary visual QA tool when available

## Verification Workflow

### Phase 1: Layout Audit
- Check SafeArea padding on all screens
- Check touch targets >= 44px
- Check grid alignment (8pt grid)
- Check no raw spacing values

### Phase 2: Typography Audit
- Check all font weights come from component-tokens
- Check font sizes use semantic token scale
- Check line heights follow design system scale

### Phase 3: Color Audit
- Check all colors come from PRIMITIVE_COLORS → SEMANTIC_COLORS → COMPONENT_TOKENS
- Check no raw hex values
- Check contrast ratios >= 4.5:1 normal, >= 3:1 large
- Check color is not the only means of conveying information

### Phase 4: Spacing Audit
- Check all spacing from COMPONENT_TOKENS or 8pt grid
- Check component padding/margin use token values
- Check consistent gap values

### Phase 5: Interaction Audit
- Check all buttons have pressed/active states
- Check loading states for async operations
- Check error states with retry actions
- Check empty states for no data

### Phase 6: Accessibility Audit (WCAG 2.2 AA)
- Check contrast ratios >= 4.5:1 normal, >= 3:1 large
- Check touch targets >= 44px
- Check accessibility labels on all interactive elements
- Check screen reader announcements for dynamic content
- Check reduced motion support

### Phase 7: Final Sign-off
- All phases passed with no Blocker findings
- Design token compliance verified (zero raw hex/spacing/font values)

## Output Contract

Output design audit results:
```json
{
  "task_id": "...",
  "screen": "...",
  "wcag_level": "AA",
  "phases_passed": 7,
  "blocker_findings": 0,
  "high_findings": 0,
  "medium_findings": 0,
  "low_findings": 0,
  "verdict": "PASS" | "FAIL",
  "checks_skipped": [],
  "summary": "..."
}
```

## Decision Rules

- **Blocker findings**: Must fix before merge. Blocks `git merge` to `main`.
- **High findings**: Should fix before merge. Requires explicit override to merge.
- **Medium findings**: Should fix in next sprint. Does not block merge.
- **Low findings**: Nice to have. Does not block merge.
- **Freefall unavailable**: Use Playwright fallback, record `checks_skipped: ["freefall_unavailable"]`

## Example Usage

```bash
# Run setup first
bash harness/setup-freefall.sh

# Audit a specific screen
node .claude/scripts/design-audit.mjs --screen "apps/mobile/app/(admin)/dashboard/index.tsx" --wcag AA

# Audit all screens
node .claude/scripts/design-audit.mjs --all --wcag AA

# Search design system tokens
python3 .claude/scripts/search.py --design-system --persist --tokens dtcg --preview -p "SwiftDash" --output-dir .

# Route a task to a skill
python3 .claude/scripts/skill_router.py find --task "Admin dashboard screen" --role frontend-generator --top 3
```

## Integration with Generator Tasks

When a frontend-generator completes a screen task:
1. Run design-audit.mjs on the new screen files
2. If Blocker/High findings: request fixes before merge
3. If only Medium/Low findings: log in handoff notes
4. Record `checks_skipped` if Freefall/Playwright unavailable
5. Record `skills_used` in handoff JSON
