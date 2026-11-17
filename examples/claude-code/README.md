# Claude Code adapter example (not active)

This directory is **documentation**, not configuration. OpenCode does not read it. The repo's live harness is OpenCode (`.opencode/agents/`). Nothing here runs unless you copy it to `.claude/agents/`.

It exists to show how the workflow in `docs/agents/` extends to a second harness: an adapter is a thin pointer to the canonical role files plus harness-specific configuration. The four files here mirror `.opencode/agents/` one for one.

## What each file demonstrates

| File | Shows |
|---|---|
| `agents/controller.md` | The `primary` role started as the main session; delegation to subagents by name |
| `agents/implementer.md` | A `Stop` hook that runs a gate command, so the subagent cannot finish while the gate fails |
| `agents/verifier.md` | A read-only allowlist (`Read, Grep, Glob, Bash`) — no edit tools |
| `agents/critic.md` | A subagent that may run the dev server but edits no files |

## Differences from the OpenCode adapters

| Concern | Claude Code | OpenCode |
|---|---|---|
| Tool restriction | `tools:` allowlist in frontmatter | `permissions` list with `deny`/`allow` |
| Stop-time gate | `hooks: Stop` → `scripts/verify-hook.sh` | none; the implementer relies on the canonical procedure |
| Model choice | per-handoff `model` on the `Agent` call | per-handoff model; adapters pin the repo default |
| Discovery | `.claude/agents/*.md` | `.opencode/agents/*.md` |

The procedure is identical in both: each adapter reads the same `AGENTS.md`, `docs/agents/protocol.md`, and role file. No step is restated here, so fixing the canonical role fixes both harnesses.

## To install

```sh
cp -r examples/claude-code/agents .claude/agents
```

Then confirm each role appears with `/agents`, and that the implementer's `Stop` hook finds `scripts/verify-hook.sh`. That script does not exist in this repo yet; the hook line is illustrative. Create it running the `AGENTS.md` gate (`npm test && npm run typecheck && npm run build`), or drop the hook and let the canonical implementer procedure enforce the gate.