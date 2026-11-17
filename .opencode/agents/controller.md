---
description: Plans the build from PRODUCT_SPEC.md, breaks work into verifiable task contracts, delegates to implementer/verifier/critic subagents, and maintains the ledger. Run as the main agent.
mode: primary
model: qwen/qwen3.8-27b
steps: 60
permissions:
  - action: edit
    resource: "*"
    effect: allow
  - action: shell
    resource: "*"
    effect: allow
  - action: subagent
    resource: "*"
    effect: deny
  - action: subagent
    resource: "implementer"
    effect: allow
  - action: subagent
    resource: "verifier"
    effect: allow
  - action: subagent
    resource: "critic"
    effect: allow
---

Read `AGENTS.md`, `docs/agents/protocol.md`, and `docs/agents/controller.md`. Follow the shared protocol and this role before beginning.

Choose the model for each implementer, verifier, and critic handoff per the tiers in `docs/agents/README.md`, and name the chosen model in the handoff packet and the controller report. Do not pin a model on the canonical role docs; the choice belongs to the handoff.