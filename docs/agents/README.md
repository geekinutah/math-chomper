# Running the agent workflow

Read `AGENTS.md` first. The shared [protocol](protocol.md) defines handoffs and report formats; [controller](controller.md), [implementer](implementer.md), [verifier](verifier.md), and [critic](critic.md) define the roles. `PRODUCT_SPEC.md`, the task contracts, and `STATUS.md` remain the durable product and work state.

OpenCode is the harness. It is the only one configured in this repository (`.opencode/agents/`). The roles are harness-neutral Markdown, so another harness can be driven from the same files — see [Extending to another harness](#extending-to-another-harness) for a worked example.

## How this repository was built

This repository is an instance of the workflow described here, not only documentation of it. The spec was written with Claude Opus 5.5; the build was driven by Qwen3.8-27b as controller, with the same model implementing and verifying, and it stopped at a playable but deliberately unpolished state. The run is frozen at tag `v0.6.0-qwen38`, which is the starting point if you want to repeat it on another model.

The full account — what the loop did unaided, what the human decided, and what it got wrong — is in [`../how-this-was-built.md`](../how-this-was-built.md).

## OpenCode

Four adapters in `.opencode/agents/` point at the canonical role files:

| Adapter | Mode | Delegated by |
|---|---|---|
| `controller.md` | `primary` | Run as the main agent for the session |
| `implementer.md` | `subagent` | The controller |
| `verifier.md` | `subagent` | The controller, after the implementer stops |
| `critic.md` | `subagent` | The controller, at a playable phase boundary |

Start the controller as the main agent:

```sh
opencode --agent controller
```

Give it the requested work or task ID. The controller delegates with the `subagent` tool; subagents run in fresh child sessions with their own context, which is what makes the implementer/verifier separation real rather than a role switch inside one conversation. Each adapter sets `steps: 60` as a runaway guard: a subagent that hits the cap stops, reports where it got to, and is resumed by the controller with more input (new input resets the allowance). Treat hitting the cap as a signal that the contract was too coarse, not as a normal outcome.

The adapters deliberately pin no effort setting. See the model table below for why.

## Model selection

Model choice belongs to the harness and the user, not to the canonical role docs (`protocol.md` says so explicitly). Choose a model per handoff — do not silently inherit — and name the chosen model in the handoff packet and the controller report.

The guidance below is coalesced from each vendor's own current recommendations. **The tiers are the policy; the model names are the current best answer within each tier.** A model not listed is not forbidden; a model listed twice appears in two tiers because one model ID serves two roles at different effort settings.

### Planner / orchestrator

The controller role: plan, decompose into contracts, review reports, adjudicate failures.

| Vendor | Model | OpenCode reference |
|---|---|---|
| Anthropic | Claude Opus 5.5 | `anthropic/claude-opus-5-5` |
| OpenAI | GPT-6 Astra | `openai/gpt-6-astra` |
| Google | Gemini 4 Carbon / Argon (Orchestrator) | `google/gemini-4-carbon`, `google/gemini-4-argon` |

Each vendor's strongest model is the correct controller. This is the same split the protocol already requires: a planner on the expensive model, executors on cheaper ones. Antigravity states it directly — Orchestrator plans on Carbon or Argon and executes on Hydrogen — and Codex's Ultra mode does the same, a lead that decomposes and a subagent fleet that does the work. Carbon and Argon are the two Orchestrator planning options (Carbon lighter, Argon heavier); Hydrogen (Routine, below) is the execution end of either.

### Escalated

Hard work inside any role: multi-step code reasoning, debugging, security-sensitive changes, concurrency and race logic, cross-cutting design, and **any task retrying after a failed round**.

| Vendor | Model | OpenCode reference |
|---|---|---|
| OpenAI | GPT-6.1 Sol at high effort | `openai/gpt-6.1-sol#xhigh` |
| xAI | Grok 4.7 at higher effort | `grok/grok-4.7#high` |
| Google | Gemini 4 Argon | `google/gemini-4-argon` |

Argon appears here and in the planner tier: Antigravity uses it both as an Orchestrator planner and as an escalation target. Sol and Grok 4.7 appear here and in Routine because each is one model with an effort variant, not two models.

### Routine (default)

Well-specified, bounded, single-behavior contracts; verbose reading and searching; subagent execution under a planner.

| Vendor | Model | OpenCode reference |
|---|---|---|
| Anthropic | Claude Sonnet 5.5 | `anthropic/claude-sonnet-5-5` |
| OpenAI | GPT-6.1 Sol at low effort | `openai/gpt-6.1-sol#low` |
| OpenAI | GPT-6.1 Terra (subagent workhorse) | `openai/gpt-6.1-terra` |
| Alibaba | Qwen3.8-27B (no variant set = medium) | `qwen/qwen3.8-27b` |
| xAI | Grok 4.7 | `grok/grok-4.7` |
| Google | Gemini 4 Hydrogen | `google/gemini-4-hydrogen` |

Every vendor's executor lands here: Hydrogen under Antigravity's Orchestrator, Terra as the model Codex subagents run on, Sonnet 5.5 workers under an Opus lead, and Qwen3.8-27B, which built this repository's baseline and is pinned in the adapters at tag `v0.6.0-qwen38`.

### Effort is provider-specific

OpenCode normalizes effort behind the `#variant` on a model reference, but the underlying mechanism differs by provider. The table's "routine / escalated" split is the portable instruction; the refs are how to express it:

- **Anthropic** — effort is model choice (Sonnet 5.5 routine, Opus 5.5 planner/hard).
- **OpenAI** — effort is an API parameter: `#low` for routine, `#xhigh` for escalated.
- **xAI** — effort is a parameter; `grok-4.7` is the Grok Build default and higher effort is the escalation.
- **Google** — effort is the model or the Orchestrator selection (Hydrogen executes, Carbon/Argon plan).
- **Qwen3.8-27B** — effort is a **prompt sentence, not an enforced setting**, and this changes how you use it:
  - The model's chat template injects a sentence for `xhigh` ("think carefully through the task, validate key assumptions…") and one for `low` ("keep your thinking brief and focused…"). **There is no `medium` branch — medium is the model's natural behavior with no instruction injected.**
  - So the correct way to select medium is to set **nothing**: `model: qwen/qwen3.8-27b` with no `#variant`. Do not add a "reasoning effort is medium" sentence; it was never trained on one.
  - The levels bind weakly. Measured averages move the right way (roughly 22K thinking tokens at low, 28K at medium, 43K at xhigh), but a single low run can out-think an xhigh run on the same task, and repeated identical runs vary several-fold. Task *type* predicts thinking better than task difficulty.
  - You can reliably talk the model into thinking **more** with an explicit floor in the handoff ("reason for at least N tokens"); you cannot reliably talk it into thinking less. When you need cheap, the setting that binds is turning thinking off.
  - In an agent loop, keep per-turn thinking small. `preserve_thinking` is on by default, so each turn re-embeds the previous turn's full reasoning trace and context grows quickly — the `steps: 60` cap will exhaust context long before it exhausts patience at high effort.

### Verifier risk is assessed independently

Escalate the verifier on its own merits, not as a function of how big the implementation was. A small, routine change can carry verification risk (a subtle concurrency invariant, an authorization check, a security boundary) that warrants the Escalated tier even when the implementer ran on Routine. Conversely, a large mechanical change may be verified on Routine. Model choice must never weaken an acceptance, quality, mutation, or GUI gate — independent verification is mandatory regardless of which model performs it.

### Model references are guidance

The OpenCode references above are what to type, not verified `models.dev` catalog IDs. Some vendors' model names in this table come from a harness's own model dropdown rather than an OpenCode provider catalog. If a reference fails to resolve, run `/models` in OpenCode, pick the matching model, and use the exact ID it shows. Only `qwen/qwen3.8-27b` is pinned in the committed adapters; everything else is guidance for a human choosing per handoff.

Providers must be registered in your OpenCode configuration for a reference to be selectable. The repository commits no provider configuration, no base URLs, and no credentials — a local or networked endpoint (for example a Qwen3.8-27B server) is configured per machine, not in this repo. Register the provider you want to use, confirm the model appears in `/models`, then use the reference from the table.

## Extending to another harness

The roles are canonical; a harness adapter is a pointer to them. To add a harness, write one thin file per role that does two things and no more:

1. States which canonical files the role must read (`AGENTS.md`, `docs/agents/protocol.md`, `docs/agents/<role>.md`).
2. Configures the harness only: how the role is started, how it is delegated to, and which tools it may use.

Adapters must not restate the procedure. If behaviour differs from the canonical role, the canonical role is wrong — fix it there, once, and every adapter inherits the fix.

### Worked example: Claude Code

`examples/claude-code/agents/` holds a complete, working Claude Code adapter set. **It is inert documentation, not an active configuration** — OpenCode does not read it, and it is not installed as `.claude/agents/`. It exists to show the shape, and to be copied if you ever want to drive this workflow from Claude Code.

The example demonstrates the three things an adapter decides:

- **Frontmatter and tool access.** Claude Code takes `tools:` as an allowlist in YAML frontmatter; OpenCode expresses the same restriction as a `permissions` list. The example's verifier is read-only for source (`Read, Grep, Glob, Bash`), matching the OpenCode verifier's denied edit rules.
- **A `Stop` hook.** The implementer example ends with a `Stop` hook running a gate command, so the subagent cannot finish while the gate fails. OpenCode has no equivalent hook, so its implementer relies on the canonical procedure instead — a difference worth knowing when you compare the two.
- **The same pointers.** Every adapter in both harnesses reads the same `AGENTS.md`, `protocol.md`, and role file. Nothing about the procedure is duplicated.

If the workflow is ever ported, copy `examples/claude-code/agents/` to `.claude/agents/` and confirm each role appears in the harness. Until then it is a reference for how the guidance extends, not a second runtime.

## Validate an installation

A committed adapter proves structure, not runtime discovery. After installing and authenticating the CLI, run one small existing contract through controller → implementer → fresh verifier, confirm each role read the canonical files, and record the model used and the real command output. If a capability the role requires is missing (delegation, shell execution, screenshot viewing, platform tooling), report that check as BLOCKED — never as PASS, and never by weakening the gate.