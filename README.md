# Math Chomper

A browser math-fluency game — and a worked example of a simple agent coding loop you can copy and point at your own model.

Behavior is in `PRODUCT_SPEC.md`. How agents build it is in `AGENTS.md`. The ledger is `STATUS.md`. How this run actually went is in [`docs/how-this-was-built.md`](docs/how-this-was-built.md).

## What this demonstrates

The game was built in two stages, with two different models:

1. **Spec** — written with a frontier reasoning model, Claude Opus 5.5.
2. **Build** — driven by a routine model, Qwen3.8-27b, acting as *controller*. It decomposed the spec into small task contracts and delegated each one to implementer and verifier subagents running in their own git worktrees. A critic played each finished phase and proposed spec changes.

Cheap execution under an expensive planner is the point. The tier guidance in [`docs/agents/README.md`](docs/agents/README.md) predicts that split; this repository is what it looks like in practice.

The result is playable through six phases and **deliberately unpolished**. That gap is the exercise, not an oversight, and it is listed honestly in [`docs/tasks/BACKLOG.md`](docs/tasks/BACKLOG.md) — 18 known problems, from reserve lives that are never consumed to a level-clear screen that never advances.

## Try it with your own model

The Qwen3.8-27b run is frozen at tag `v0.6.0-qwen38`. Start there:

```sh
git clone git@github.com:geekinutah/math-chomper.git
cd math-chomper
git checkout -b my-experiment v0.6.0-qwen38
```

The tag is a detached checkout, so branch before you commit. All four adapters in `.opencode/agents/` pin `model: qwen/qwen3.8-27b`, so changing models is a one-line edit per file. What to try first is in [`docs/how-this-was-built.md`](docs/how-this-was-built.md).

## Getting started

Requires Node 20.19+, 22.12+, or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173.

Other commands: `npm test` (Vitest), `npm run typecheck`, `npm run build` (emits `dist/`, which opens by itself from `dist/index.html`).
