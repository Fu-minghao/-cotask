# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Directory Is

This is a **skill definition directory** for `agent-browser`, not a traditional software project. It contains:

- `SKILL.md` — Skill registration stub (YAML frontmatter + discovery pointers)
- `desktop-pet-*` — Design artifacts for an interactive virtual pet website project
- `.claude/settings.local.json` — Local tool permissions

There is no build system, test runner, or executable source code here. The `agent-browser` CLI itself is installed globally via `npm i -g agent-browser`.

## agent-browser Usage

agent-browser is a native Rust CLI for browser automation via Chrome/Chromium CDP. Before running any command, load the runtime skill guide:

```bash
agent-browser skills get core             # workflows, patterns, troubleshooting
agent-browser skills get core --full      # full command reference
```

Core workflow pattern:
1. `agent-browser open <url>` — Navigate to a page
2. `agent-browser snapshot -i` — Get interactive elements with `@eN` refs
3. `agent-browser click @e1` / `agent-browser fill @e2 "text"` — Interact using refs
4. Re-snapshot after page changes

Specialized skills: `electron`, `slack`, `dogfood`, `vercel-sandbox`, `agentcore`

Use `--session <name>` for multi-tab workflows. Observability dashboard runs on port 4848.

## Desktop Pet Project

The `desktop-pet-*.md` and `desktop-pet-*.html` files are design artifacts for an interactive virtual pet website (React + TypeScript). They contain research, wireframes, style guides, and technical specs. These are reference documents, not runnable code — the actual implementation has not been started yet.

## Tool Permissions

`.claude/settings.local.json` pre-approves: `Bash(npm root *)`, `Bash(ls ... agent-browser/bin/)`, `WebSearch`, `WebFetch(domain:www.google.com)`.
