# How this was built

This repository exists to demonstrate one thing: a **simple agent coding loop** that a person can run on a model that is not the smartest one available. Math Chomper is the workload. The loop is the subject.

If you only read one paragraph: a frontier model wrote the spec, a routine model decomposed it and drove subagents to build it, and a verifier with fresh context refused the work until it passed. The game is playable and rough. The roughness is real and it is catalogued, not hidden.

## The loop

Four roles, each in its own git worktree, each with a narrow job:

- **Controller** ([`agents/controller.md`](agents/controller.md)) — reads the spec, splits each phase into contracts a single implementer can finish in one sitting, hands them out, integrates the results. It writes no application code.
- **Implementer** ([`agents/implementer.md`](agents/implementer.md)) — takes exactly one contract, writes the test first, then the code, and reports with real command output.
- **Verifier** ([`agents/verifier.md`](agents/verifier.md)) — a *fresh session* that has not seen the implementer's reasoning. It runs the gate, mutates a test to check the test actually fails, and files anything it finds as a backlog item.
- **Critic** ([`agents/critic.md`](agents/critic.md)) — plays the finished phase and judges whether the milestone is actually met. It edits no game code.

The parts that make it a loop rather than a chain:

- **The gate is the argument.** `npm test && npm run typecheck && npm run build`. "It should work" is not a result.
- **Verification is independent.** The verifier is a separate session on purpose; a role switch inside one conversation is not verification.
- **The lock is a push.** Claiming a contract means writing it and the `in progress` row and pushing to `origin/main` before any work starts. A rejected fast-forward means someone else won the claim. This is what lets more than one controller run at once without coordination.
- **Findings become files.** Anything the verifier discovers outside the current contract becomes a numbered backlog item. The loop's own defects accumulate as data instead of being quietly absorbed.

`AGENTS.md` is the contract for all of this, `PRODUCT_SPEC.md` is the design, and `STATUS.md` is the ledger.

## The two-model split

The spec was worked up with **Claude Opus 5.5**, a frontier reasoning model, in a conversation rather than in this repository. That is the expensive, judgement-heavy part: what the game is, what the rules mean, which edge cases matter.

Everything from the first commit to the tag was built by **Qwen3.8-27b** acting as controller, with the same model executing the implementer and verifier roles. Qwen is a routine-tier model — no reasoning-effort variant set, medium by default — which is exactly the point: the loop has to carry the quality, not the model.

[`docs/agents/README.md`](agents/README.md) generalises the tiers. This repository is the concrete instance:

| Stage | Model | Job |
|---|---|---|
| Spec | Claude Opus 5.5 | Design, rules, edge cases, ambiguity calls |
| Controller | Qwen3.8-27b | Decompose, delegate, integrate, maintain the ledger |
| Implementer / verifier / critic | Qwen3.8-27b | One contract, one verification, one judgement |

## What the loop did on its own

45 contracts across six phases, 335 tests in 27 files, typecheck and build clean. Four critic passes, at the end of phases 3, 4, 5 and 6.

The part people underestimate: **most of the backlog was filed by the loop, not by the human.** Items B-001 through B-028 were discovered during the run — by the verifier doing mutation checks, by the critic playing the build, by the controller noticing that two modules had grown duplicate logic. The verifier also caught contracts that were too coarse to verify and items that were already fixed.

The history reads as the loop. `git log --oneline` shows the repeating pattern:

```
Claim T-0xx (...)             controller writes the contract, pushes the claim
T-0xx: <the change> (B-0xx)   implementer's branch, test-first
Integrate T-0xx (...)         merge into main after a verifier PASS
T-0xx done: ledger + B-0xx resolved, evidence
```

Per-contract verification evidence is in `docs/tasks/evidence/`.

## What the human did

- Wrote the spec with Opus.
- Made the eight spec decisions now recorded at the bottom of `STATUS.md` — the critic proposed, the human accepted or deferred, and nothing ambiguous got invented twice.
- Accepted each phase at its critic boundary.
- Applied a handful of fixes by hand after the run.

That is roughly the intended division: judgement and acceptance stay human, and nothing else needs to.

## What it did not do

The build stops at "playable", and the gap is documented rather than papered over. The 18 open items in `docs/tasks/BACKLOG.md` include:

- **B-029** — reserve lives exist in state but are never consumed.
- **B-030** — the settings screen's band modes are inert.
- **B-031** — mode select does not persist the last choice.
- **B-032** — the canvas overflows small viewports.
- **B-034** — level clear never auto-advances.
- **B-035** — there is no separate how-to-play screen.
- **B-038** — rule and board generation exist on two paths.
- **B-039** — `state` and `tick` have a circular import.
- **B-046** — phase 6 was verified by unit and dispatch tests, not by a human playing the whole thing.

None of these are surprises found after the fact. They are what the verifier and critic reported, and the run shipped with them open. A demo that hides this teaches the wrong lesson.

## Start from the tag

`v0.6.0-qwen38` is the frozen Qwen3.8-27b baseline — the game through phase 6, the roles, the adapters, and the backlog index through B-028.

```sh
git clone git@github.com:geekinutah/math-chomper.git
cd math-chomper
git checkout -b my-experiment v0.6.0-qwen38
```

The tag is a detached checkout, so create a branch before committing. `main` has moved on since the tag (it carries the post-run review backlog, B-029–B-046), so `main` is not the baseline.

Changing models is a one-line edit in each of the four adapters:

```
.opencode/agents/controller.md
.opencode/agents/implementer.md
.opencode/agents/verifier.md
.opencode/agents/critic.md
```

Each contains `model: qwen/qwen3.8-27b`. Set the reference you want, register the provider in your own OpenCode configuration — none is committed — and run the controller as the main agent:

```sh
opencode --agent controller
```

## What to try first

1. **Take one backlog item all the way through the loop.** B-034 (level clear never auto-advances) or B-030 (inert band modes) are small, bounded and testable. Watch what the verifier does to your first attempt.
2. **Swap the model and keep the loop.** Run the same contract on two models and compare what the verifier rejects. That comparison is the actual experiment; the game is incidental.
3. **Run two controllers at once.** Pick two file-disjoint items and claim both. The fast-forward push decides the race, and you get to see whether the protocol holds up or merely looks tidy.

Whichever you pick, keep the gate. A loop without an independent gate is just a prompt.
