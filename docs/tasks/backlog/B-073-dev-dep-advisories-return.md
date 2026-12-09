# B-073 `npm audit` reports 2 high-severity dev-dependency advisories (vite 7.3.6, undici 8.11.2)

Found during: T-079 (v1 closeout audit).
Risk: low-med. Dev-only (`vite` drives `npm run dev`/`npm run build`; `undici` arrives under `jsdom`). The shipped artifact has zero runtime dependencies, so `dist/` is unaffected; the exposure is the local dev server and any future CI that runs the toolchain.

Evidence: on the frozen commit `ee91963`, `npm install` (up to date, audited 72 packages) reports `2 high severity vulnerabilities`, and `npm audit` names:
- `undici 8.0.0 - 8.12.1` (eight advisories incl. GHSA-4qv8-2p9j-2685, GHSA-2m5v-pch6-74hx), fix available via `npm audit fix`.
- `vite 7.0.0 - 7.3.6` (GHSA-9jrq-w75r-8gcw, GHSA-rq7h-c2jc-7f22, launch-editor GHSA-r825-w8mm-5pxw), fix available via `npm audit fix`.

`npm ls undici vite` -> `jsdom@30.1.2 -> undici@8.11.2` and `vite@7.3.6` (also deduped under `vitest@5.0.3`). This is a regression of the B-014 guarantee, which recorded "vitest 5.0.3, 0 vulns" at T-031; the advisories were published after that audit. The `allowScripts` pins in `package.json` (`esbuild@0.28.2`, `fsevents@2.3.3`) are not the cause.

Direction: after `v1.0.0` is tagged, bump `vite` (and the `jsdom`/`undici` branch) to patched releases within the lockfile, re-run `npm audit` to 0, and record the new `allowScripts` versions if a pinned transitive changes; do not let this block the tag, since no runtime dependency ships.
State: open
