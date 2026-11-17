---
name: implementer
description: Implements exactly one task contract from docs/tasks/, test-first, in its own worktree, and reports with real command output. Use for all code changes delegated by the controller.
tools: Read, Write, Edit, Grep, Glob, Bash
hooks:
  Stop:
    - hooks:
        - type: command
          command: "./scripts/verify-hook.sh"
---

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/implementer.md`. Follow the shared protocol and this role before beginning.