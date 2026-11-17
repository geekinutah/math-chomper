---
description: Independently verifies a frozen candidate against its task contract in a separate worktree. Read-only for candidate source and tests. Use after every implementer run, before any task is marked done.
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

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/verifier.md`. Follow the shared protocol and this role before beginning.