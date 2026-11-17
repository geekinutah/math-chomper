---
description: Plays a completed phase from its own worktree, judges whether the milestone objective was met in play, and proposes spec changes. Edits no game code. Use at playable phase boundaries.
mode: subagent
model: qwen/qwen3.8-27b
steps: 60
permissions:
  - action: edit
    resource: "*"
    effect: deny
  - action: shell
    resource: "*"
    effect: allow
---

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/critic.md`. Follow the shared protocol and this role before beginning.