# Bun 1.5 qualification

## Decision and released inputs

Use Bun 1.5.0 for repository tooling. Use TypeScript 7.1.2 for ordinary TypeScript editor tooling (the `@typescript/native` npm alias); `bun check` is Bun’s built-in checker, not the editor package. Keep TypeScript 6.0.3 for the Bun-run Svelte checker and Kit reference sync/build. Keep the specialized Svelte and Biome gates. The repository distributes a skill, not a hosted app; the Kit and standalone builds are reference consumers. Kit 3.7.0 is the tested version, not a change to the Kit 3.1 guidance floor.

| Scope | Released baseline |
| --- | --- |
| Repository tools | Bun 1.5.0, `@types/bun` 1.5.0, Svelte 5.63.0, `svelte-check` 4.8.2, Biome 2.6.12 |
| Framework references | Kit 3.7.0, Vite 8.4.6, `@sveltejs/vite-plugin-svelte` 7.4.0, `@sveltejs/adapter-bun` 1.0.4, `sv` 1.12.1 |
| UI references | Both Skeleton packages 5.0.7, Tailwind and its Vite plugin 4.3.5, Forms 0.5.11, `@internationalized/date` 3.12.4, `@lucide/svelte` 1.96.0, `@lucide/lab` 0.25.0 |

Sources: [Bun 1.5 announcement](https://bun.com/blog/bun-v1.5), [v1.5.0 release](https://github.com/oven-sh/bun/releases/tag/bun-v1.5.0), and Bun docs for [check](https://bun.com/docs/runtime/check), [install](https://bun.com/docs/pm/cli/install), and [test](https://bun.com/docs/test); [Microsoft’s TypeScript 7.1 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/); pinned registry metadata for [TS 7.1.2](https://registry.npmjs.org/typescript/7.1.2), [TS 6.0.3](https://registry.npmjs.org/typescript/6.0.3), [tsrs 7.1.0](https://registry.npmjs.org/tsrs/7.1.0), [Kit](https://registry.npmjs.org/@sveltejs%2Fkit/3.7.0), [Bun adapter](https://registry.npmjs.org/@sveltejs%2Fadapter-bun/1.0.4), [Svelte checker](https://registry.npmjs.org/svelte-check/4.8.2), [Svelte mapper](https://registry.npmjs.org/@sveltejs%2Fts-content-mapper/0.2.2), and [Biome](https://registry.npmjs.org/@biomejs%2Fbiome/2.6.12). Track synchronous IPC in [oven-sh/bun#39747](https://github.com/oven-sh/bun/issues/39747).

## Quality gates

Run the [quality workflow](../.github/workflows/quality.yml) commands from the repository root:

```sh
bun ci
bun run format --check
bun run check:tools
bun run lint:tests
bun run check --reporter=github
bun run check:examples
bun run test
```

- **Native check (`skel-29n.1.1`, `skel-29n.1.2`):** The repository gate is scoped to test TypeScript. The ordinary TypeScript probe matched `tsc` on clean/included/excluded inputs and rejected an empty project. Bun also consumed Kit’s actual generated `./$types` for the clean health route, without a mapper. A bad return produced `TS2322` in `src/routes/health/+server.ts:4:42`; removing the generated route type produced `TS2307` at `:2:37`. Both checkers exited nonzero for each negative; Bun emitted native GitHub Actions annotations. Keep explicit sync where generated inputs are required; do not paper over a missing declaration.
- **Svelte (`skel-29n.2.1`):** After migrating the deprecated class directives and legacy const tags, `svelte-check` 4.8.2 passed the 10-case matrix on Bun/TS 6 and Node/TS 7. The nine shipped examples stayed in scope; authored script, template expression, prop and syntax failures were detected, and CSS and accessibility warnings still failed the gate. Both the previous and new checker could miss an edit before the watcher was ready. A delayed edit and repair produced clean → `TS2322` → clean. Preserve `bun --bun svelte-check --tsconfig ./tsconfig.examples.json --fail-on-warnings`; the first diagnostic completion is not a watch-readiness signal.
- **Editor (`skel-29n.2.4`):** After `bun ci`, [.omp/lsp.json](../.omp/lsp.json) launches the locked TypeScript 7.1.2 native server through Bun for TS/JS. The live server resolved hover and definition and reported a deliberate `TS2322` at `1:14`. It did not claim `.svelte` files. The released [Svelte language server](https://registry.npmjs.org/svelte-language-server/0.19.3) advertises TypeScript 5/6 peers and is not a dependency of this project. The Node/TS 7 checker result is not Svelte editor qualification.
- **CI:** [checkout v7.0.1](https://github.com/actions/checkout/blob/v7.0.1/action.yml) and [setup-bun v2.2.0](https://github.com/oven-sh/setup-bun/blob/v2.2.0/action.yml) declare GitHub’s managed `node24` action runtime. The project does not install Node or use it to run the Bun quality gates. The Node/TS 7 runs above are compatibility controls, not project dependencies.
- **Format (`skel-29n.3.1`):** Use `bun fmt` for explicit JSON/JSONC configuration, workflow YAML and test TypeScript paths only. Paired clean, drifted and malformed config probes checked exits, preserved comments and parsed semantics, and proved second-write idempotence. Markdown and Svelte controls were left untouched. Formatting is not a substitute for linting.
- **Lint (`skel-29n.4.1`):** Bun’s TypeScript lint passed the strict warning, suppression and safe-fix controls. Biome 2.6.12 retained the Markdown/frontmatter, JSON/JSONC and workflow YAML policy and scoped assists. Bun’s optional JSON/Markdown language plugins do not establish parity for YAML or the existing frontmatter/assist pipeline.
- **Test (`skel-29n.5.1`):** `bun test --isolate tests` prevents the cross-file global leak reproduced in the runner probe. Intentional failure, a missing file filter and an empty name-pattern match failed. JUnit recorded five cases, including `deliberately failing case`, one skip and one todo. A clean GitHub Actions environment emitted an annotation at `second.test.ts:12:59`. PTY watch went pass → fail → pass on edit and repair. These runner probes do not replace `svelte-check`, Biome, `skills-ref`, or browser checks.

## Installation and publication

- **Package lock (`skel-29n.6.1`):** Cold online `bun ci` passed on the development host and in `oven/bun:1.5.0`. In a fresh container with Docker `--network none`, `bun install --offline --frozen-lockfile` resolved the same dependency tree from a warmed cache. The TypeScript 7.1.2 executable and the existing Svelte gate ran there without external Node. An empty offline cache and manifest drift each failed, and all paths preserved `bun.lock` byte-for-byte. On rollback restore `package.json` and `bun.lock` together and rerun `bun ci`.
- **Reference installs:** A root `prepare` that called dev-only `svelte-kit` ran and failed during `bun install --production --frozen-lockfile`, where Kit was absent. The reference moved sync to an explicit development step: `bun install --frozen-lockfile`, then `bun --bun svelte-kit sync` and `bun run --bun build`. Keep production-only installs free of that dev-only hook; do not disable dependency lifecycle scripts to hide the failure.
- **Developer skill lock (`skel-29n.6.2`):** `bunx --bun skills@1.13.1 update skeleton svelte svelte-code-writer svelte-core-bestpractices --project -y --json --audit` advanced only the `svelte` content hash; the other three hashes were unchanged. `bunx --bun skills@1.13.1 install --frozen-lockfile --agent hermes-agent` restored all four, preserved the lock bytes and existing Hermes links, and installed nothing globally. Restore the prior known-good `skills-lock.json` if upstream restore regresses.
- **Distribution (`skel-29n.7.2`):** The default branch on GitHub is the distribution source. The previous public revision (`0b93b34`) installed and validated; that does not qualify a new revision. For release acceptance, require a green quality workflow at the exact published SHA, a fresh `bunx --bun skills@1.13.1 add PhilosophiMoonbeam/svelte-ui-eco --skill svelte-ui-eco`, `skills-ref validate` and a full content comparison against that revision, plus the clean-container reference probe. If CI or the delivered artifact fails, revert the coordinated release commit and revalidate the prior revision and adapter launch.

## Reference runtime (`skel-29n.7.1`)

Matching Kit and standalone Vite consumers built on Bun 1.5.0 without external Node. On Linux x64, Kit’s directory/JIT output ran in a Docker image with production-only dependencies. The adapter’s JIT executable and separate AOT executable ran in Debian with neither Bun nor Node installed. The Kit HTTP probes covered `/health` JSON and the SSR page, two hashed CSS and nine hashed JS assets with immutable caching and ETag/304 revalidation, a 404, and native form handling: valid trimmed input rendered a greeting in HTML; whitespace and an overlength UTF-16 value returned 400 HTML with the original input and validation state; cross-origin POST returned 403.

Chrome exercised the workroom queue and draft review, overlay positioning/Escape focus return and pinning, and calendar keyboard navigation and disabled-date selection on directory JIT, compiled JIT, AOT, and the standalone build. The Bun 1.4.5 directory rollback passed the HTTP probes. The dev route served and the reference servers were stopped after the probes. Continue to recommend `HOST=127.0.0.1 PORT=4000 ORIGIN=http://127.0.0.1:4000 bun ./build` for the local Kit reference; set `ORIGIN` to the actual public origin in other environments. Embedded builds are qualified alternatives, not a launch change or a claim of a deployed service.

## Deferred replacements

### Bun-only TypeScript 7 sync (`skel-29n.2.8`)

Kit 3.7.0 uses the released `typescript/sync` and `typescript/ast` APIs; Node with TS 7.1.2 generated real route types (`skel-29n.2.3`). On Bun 1.5.0 the synchronous API crashes reading `stdout._handle.fd` during client initialization; tsrs 7.1.0 reproduced it. The direct async clients succeeded, but that does not qualify consumers that use sync.

Reopen on a stable Bun or released compatible consumer. On a Node-free PATH/container, construct and close `new API({})` from `typescript/sync`, then run `bun --bun svelte-kit sync` and the adapter production `bun run --bun build` with TS 7. Require real generated route types, the build artifact, and the clean/negative Svelte matrix with script/template/prop/syntax/CSS/a11y diagnostics at authored locations and watch edit/repair. If sync, build or checker parity fails, keep or restore TS 6.0.3 for Kit and Svelte while leaving native editor TS 7.1.2 independent.

### Native Svelte mapper as a gate (`skel-29n.2.9`)

With external Node and `--runExternalCode`, `@sveltejs/ts-content-mapper` 0.2.2 mapped authored TypeScript script, template, prop and imported-child diagnostics in both Bun Check and `tsc` (`skel-29n.2.2`). Omitting the opt-in failed closed with `TS18068`. Without external Node even a clean transform failed. With Node, a malformed template produced `TS18069` at `1:1` by default. Disabling recovery with `SVELTE_TS_CONTENT_MAPPER_EMIT_ON_TEMPLATE_ERROR=false` located the bad closing tag at `9:1`. Neither checker reported the compiler’s CSS and a11y warnings through the mapper.

Reopen with stable releases that can run without external Node. For both manifest discovery and explicit `.svelte` registration, run `bun check --no-script --no-pretty -p <config>` and `tsc --noEmit --pretty false -p <config>` with and without `--runExternalCode`. Compare with the independent Svelte compiler. Require clean files, authored script/template/prop/imported-child errors and default malformed-template coordinates in CLI and CI, rejection without permission, and whole-project warning and watch coverage. If any control fails, retain or restore the specialized `svelte-check --fail-on-warnings` gate.

### Biome removal (`skel-29n.4.2`)

Reopen only when a replacement, run without Biome over the existing include/exclude scopes, matches the clean and mutated workflow controls: unique/duplicate YAML map keys, nonempty/empty YAML keys and sequence entries, valid/malformed YAML and JSONC, consistent/skipped Markdown heading levels, single/multiple top-level headings, and valid/duplicate `SKILL.md` frontmatter with the same ordinary-Markdown control out of the override. Also repeat the clean/violating JSONC config warning and strict-warning exit, ordered/unordered `organizeImports` in scope and ignored out of scope, the assist-off and lint-only controls, and the TS violation/suppression/safe-fix checks. Require equivalent exits, source ranges, warning severity, workflow reporting and no newly ignored inputs. If any control fails, keep or restore Biome 2.6.12 CI/lint and the explicit Bun formatting scope.

## Version-reference audit

The Jev audit catalogued 179 matching rows: 109 baseline, 24 active, 31 historical and 15 mixed. It escalated 167 rows, including uncertainty/risk findings; one row was truncated and there were no audit errors. There were 5,342 non-matching lines and seven excluded files. Escalation is review triage, not a count of defects. Frozen installs and CLI runs confirmed active pins in `package.json`, `biome.jsonc` and the workflow. Published manifests and reference builds confirmed current setup, framework and icon pins. Historical versions in `verification-history.md` were left intact.
