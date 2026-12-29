---
title: Keep native TypeScript 7 separate from Bun Svelte compiler consumers
author: PhilosophiMoonbeam
date: 2026-12-29
branch: main
id: l-bea733b3
scope: repo
status: active
src: agent
touches:
  - ".github/workflows/quality.yml"
  - biome.jsonc
  - package.json
  - skills-lock.json
  - skills/svelte-ui-eco/examples/ReleaseWorkroom.svelte
  - skills/svelte-ui-eco/examples/ThemedCalendar.svelte
  - skills/svelte-ui-eco/examples/WorkspaceOverlays.svelte
---

## Decided
Use Bun 1.5.0 and Bun Check for ordinary TypeScript, and the locked TypeScript 7.1.2 native server for omp TS/JS. Use Kit 3.7.0 in the reference; its released TypeScript 7 facade generates real route types under Node. Keep TypeScript 6.0.3 for the Bun-run Svelte checker and Kit reference build.

## Tried and ruled out
Do not make Bun-run tools use a synchronous native compiler client until the IPC transport works. Both standard and alternative sync clients access `stdout._handle.fd` (oven-sh/bun#39747); passing async controls do not qualify the sync consumers. The mapper also needs a separate Svelte compiler warning gate.

## Watch out
Use `bun check --no-script` where the package's `check` script is Biome. Do not put a dev-only `svelte-kit sync` in `prepare` for a manifest also used by `bun install --production --frozen-lockfile`; that install still runs the root hook. Run sync explicitly after dev install.
