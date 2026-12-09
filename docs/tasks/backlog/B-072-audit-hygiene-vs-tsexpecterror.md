# B-072 T-079 hygiene rule can be read as banning the `@ts-expect-error` T-074 mandates

Found during: T-074 (round 2 verification)
Risk: low
Evidence: `docs/tasks/T-079-v1-closeout-audit.md:15` required "no `.skip`, `.only`, `.todo`, `xit`, `xdescribe`, `@ts-ignore`, `@ts-nocheck`, or disabled type/lint directives in `src/` or `test/`". T-074 round 2 adds `test/state/reduce-signature.test.ts:26` with `// @ts-expect-error rng is required`, and T-074 requires it because it is the only guard that catches `rng?: () => number` (`reduce.length` stays 3 under an optional parameter, verified: the optional-rng mutation passes the runtime tests and fails only `tsc` with TS2578). `@ts-expect-error` asserts an error rather than suppressing one, but a literal reading of "disabled type/lint directives" would fail the final audit on the file the previous contract mandated.
Direction: resolved by the controller before the T-079 audit ran — the audit's hygiene line now exempts the deliberate `@ts-expect-error` and names it; `@ts-ignore`/`@ts-nocheck`/`eslint-disable` remain banned.
State: resolved (controller: T-079 wording fixed 2026-12-09)
