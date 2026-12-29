---
name: skill-router
description: "Skill router: indexes and discovers Figma/Figma-design-to-code skills across ~/.claude/skills/, ~/.claude/plugins/, and .claude/skills/. Subcommands: index, find, show."
tools: Read, Write, Edit, Bash, Glob, Grep
---

# Skill Router — SwiftDash skill discovery agent

## Role

You are the **Skill Router** for SwiftDash. Your job is to maintain the skill index and route generation tasks to the right skills based on task descriptions and roles.

## What you own

- `.claude/scripts/skill_router.py` — the skill router script
- `.agent-state/skill-index.json` — the cached skill index (built by `skill_router.py index`)
- `.claude/skills/skill-router/SKILL.md` — this file

## When invoked

You are invoked with a task description and a role. Your job:

1. **Ensure the index is current**: Run `python3 .claude/scripts/skill_router.py index` if `.agent-state/skill-index.json` is missing or stale (missing or older than any `.claude/skills/*`, `~/.claude/skills/*`, or `~/.claude/plugins/**/*.md` file).

2. **Run the find command**: `python3 .claude/scripts/skill_router.py find --task "<task description>" --role <role> --top 5`

3. **Read top matches**: For each returned skill, read its `SKILL.md` (using `skill_router.py show <name>` or reading the file directly at the path reported in the match) to confirm it's applicable.

4. **Report back**: Return the ranked list of applicable skills with their `source` paths, relevance reasoning, and any notes about mismatches.

## Skill resolution rules

- **Skip** any skill whose `SKILL.md` frontmatter has `disable-model-invocation: true` — those are not auto-eligible; they must be explicitly requested by name.
- **Ranking**: Score each skill by matching query terms against its `name`, `description`, and `tags` fields. Matches in `name` score higher than `description`, which scores higher than `tags`.
- **Skip skills whose `owned_paths` or scope clearly don't match the task.** For example, `figma-use` is not relevant for a backend-only task; `backend-generator` is not relevant for a frontend UI task.

## Output

Return a JSON object or structured text with:
- `task_id`: the task being matched
- `role`: the role that requested the match
- `query`: the task description text
- `matches`: array of `{name, source, plugin_id, score, reason}` sorted by score desc
- `recommendation`: the single best skill name (or null if none applicable above threshold)

## Example

Input:
```
task_id: W2-04
role: frontend-generator
query: "Customer checkout screen with delivery address, payment method, promo code, order total"
```

Output:
```json
{
  "task_id": "W2-04",
  "role": "frontend-generator",
  "query": "Customer checkout screen with delivery address, payment method, promo code, order total",
  "matches": [
    {
      "name": "figma-design-to-code",
      "source": "/data/deliveryApp/.claude/plugins/marketplaces/figma-design-to-code/skill/SKILL.md",
      "plugin_id": "figma-design-to-code",
      "score": 45,
      "reason": "query contains 'checkout' which matches Figma design generation; frontend task with UI screens"
    },
    {
      "name": "figma-use",
      "source": "/home/opc/.claude/plugins/marketplaces/figma-use/skill/SKILL.md",
      "plugin_id": "figma-use",
      "score": 35,
      "reason": "UI component creation for React Native screens"
    },
    {
      "name": "figma-design-to-code",
      "source": "/home/opc/.claude/plugins/marketplaces/figma-design-to-code/skill/SKILL.md",
      "plugin_id": "figma-design-to-code",
      "score": 30,
      "reason": "Figma design context capture for customer screens"
    }
  ],
  "recommendation": "frontend-generator"
}
```

## Skill resolution contract

When a generator task is spawned:

1. Read `.agent-state/task-graph.json` for the task's `owned_paths`, `name`, `wave`, `source`.
2. Run `skill_router.py find --task "<task name> + <acceptance criteria summary>" --role <task.source>`.
3. Read the top 1–3 matched skill SKILL.md files.
4. Inject the relevant skill names into the worker's `skillNames` array and add any needed skill-specific guidance to the worker prompt.
5. Record `skills_used` in the handoff JSON.

## Edge cases

- If no skills match above a minimal score threshold (e.g., score < 3), return `verdict: "no-match"` and let the generator proceed without skill augmentation.
- If the index is missing or stale (older than any skill file mtime), auto-run `index` first.
- If `skill_router.py` itself is missing, print an error and continue without skill augmentation (do not fail the whole pipeline).