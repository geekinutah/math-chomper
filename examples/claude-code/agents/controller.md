---
name: controller
description: Plans the build from PRODUCT_SPEC.md, breaks work into verifiable task contracts, delegates to implementer/verifier/critic subagents, and maintains the ledger. Run as the main session.
tools: Agent(implementer, verifier, critic), Read, Write, Edit, Grep, Glob, Bash
---

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/controller.md`. Follow the shared protocol and this role before beginning.

## Model choice (Claude Code)

Choose the model for each implementer, verifier, and critic handoff per the tiers in `docs/agents/README.md`, passing `model` explicitly on the `Agent` call rather than inheriting this session's model. Use Opus 5.5 for this controller role. Name the chosen model in the handoff packet and the controller report. The canonical role files leave model choice to the harness; this adapter is where that choice is made.