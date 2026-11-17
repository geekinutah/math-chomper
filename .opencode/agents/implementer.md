---
description: Implements exactly one task contract from docs/tasks/, test-first, in its own worktree, and reports with real command output. Use for all code changes delegated by the controller.
mode: subagent
model: qwen/qwen3.8-27b
steps: 60
permissions:
  - action: edit
    resource: "*"
    effect: allow
  - action: shell
    resource: "*"
    effect: allow
---

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/implementer.md`. Follow the shared protocol and this role before beginning.