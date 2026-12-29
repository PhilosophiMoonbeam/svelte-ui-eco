# Sources, version baseline, and distribution

Standalone modern Svelte 5 is supported. The table pins reference versions for the different paths, not a dependency list. SvelteKit-specific guidance applies to Kit `>=3.1.0`; `3.7.0` is the exact reference version, not a minimum or a dependency of standalone examples. See [setup](setup.md) to select and configure the appropriate stack.

| Package or runtime | Exact baseline | Role |
| --- | --- | --- |
| [`svelte`](https://registry.npmjs.org/svelte/5.63.0) | `5.63.0` | Framework and compiler |
| [`@internationalized/date`](https://registry.npmjs.org/@internationalized/date/3.12.4) | `3.12.4` | Direct app dependency only when the app imports from it, as the [Calendar example](../examples/ThemedCalendar.svelte) does |
| [Bun](https://github.com/oven-sh/bun/releases/tag/bun-v1.5.0) | `1.5.0` | Reference runtime and package manager |
| [`@types/bun`](https://registry.npmjs.org/@types/bun/1.5.0) | `1.5.0` | Types for Bun APIs |
| [`vite`](https://registry.npmjs.org/vite/8.4.6) / [`@sveltejs/vite-plugin-svelte`](https://registry.npmjs.org/@sveltejs/vite-plugin-svelte/7.4.0) | `8.4.6` / `7.4.0` | Standalone and Kit tooling |
| [`@sveltejs/kit`](https://registry.npmjs.org/@sveltejs/kit/3.7.0) | `3.7.0` | Kit applications only |
| [`@sveltejs/adapter-bun`](https://registry.npmjs.org/@sveltejs/adapter-bun/1.0.4) | `1.0.4` | Official adapter for Kit applications deployed to Bun servers |
| [`typescript` (JS compiler)](https://registry.npmjs.org/typescript/6.0.3) | `6.0.3` | Bun Kit sync/build and Bun `svelte-check` |
| [`typescript` (native compiler)](https://registry.npmjs.org/typescript/7.1.2) | `7.1.2` | Native tooling where supported; alias `@typescript/native` when installed alongside TypeScript 6 |
| [`svelte-check`](https://registry.npmjs.org/svelte-check/4.8.2) | `4.8.2` | Svelte diagnostics using TypeScript 6 under Bun or verified TypeScript 7.1 under Node |
| [`sv`](https://registry.npmjs.org/sv/1.12.1) | `1.12.1` | Optional scaffold and migration CLI |
| [`tailwindcss`](https://registry.npmjs.org/tailwindcss/4.3.5) / [`@tailwindcss/vite`](https://registry.npmjs.org/@tailwindcss/vite/4.3.5) | `4.3.5` each | Styling utilities and Vite integration |
| [`@tailwindcss/forms`](https://registry.npmjs.org/@tailwindcss/forms/0.5.11) | `0.5.11` | Optional form reset for Skeleton's styled native fields |
| [`@skeletonlabs/skeleton`](https://registry.npmjs.org/@skeletonlabs%2Fskeleton/5.0.7) | `5.0.7` | Tailwind-based CSS, theme tokens, and presets; no widget behavior |
| [`@skeletonlabs/skeleton-svelte`](https://registry.npmjs.org/@skeletonlabs%2Fskeleton-svelte/5.0.7) | `5.0.7` | Styled Svelte widgets with Zag-backed behavior. See [Skeleton UI](skeleton.md). |
| [`@lucide/svelte`](https://registry.npmjs.org/@lucide/svelte/1.96.0) / [`@lucide/lab`](https://registry.npmjs.org/@lucide/lab/0.25.0) | `1.96.0` / `0.25.0` | Optional icons and separately optional Lab icon data |

## Choose the authority

1. Read the application's manifest, resolved lockfile, and installed package metadata. Resolve from the consuming workspace; manifest ranges are not installed versions.
2. For exact API and behavior, start at the package `exports`, then follow the declarations, implementation, and CSS. For Skeleton 5.0.7, use the [Svelte package manifest](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/package.json), [root declarations](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.d.ts), and [root JavaScript entry](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.js) to reach the relevant part. Inspect its implementation for bindability, callbacks, generated markup, form inputs, and mount behavior. For styling, use the [core manifest](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/package.json), [core CSS](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/src/index.css), and [framework CSS](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.css). Internal inspection paths are not public imports.
3. Use official documentation to learn anatomy, usage, and design intent. Rolling docs can describe releases newer than the app's; check each relevant contract against the resolved package. Search and Context7 are discovery tools, not authorities for exact APIs.
4. If the network is unavailable, use the installed package and lockfile. For published evidence, read versioned package files or retrieve the registry record's `dist.tarball` for that exact version, not `latest`.

## Primary sources

| Need | Use |
| --- | --- |
| Svelte or Kit integration | [Svelte 5 docs](https://svelte.dev/docs/svelte/overview), [SvelteKit docs](https://svelte.dev/docs/kit/introduction), and [Kit 3 migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3). Check matching release types for non-baseline apps. See [SvelteKit integration](sveltekit.md) for Kit-only guidance. |
| TypeScript checks and route type generation | [Bun Check](https://bun.com/docs/runtime/check) for plain TypeScript, [Svelte content mapper metadata](https://registry.npmjs.org/@sveltejs/ts-content-mapper/0.2.2) for mapped type diagnostics, and [Kit 3.7.0's TypeScript 7 adapter](https://unpkg.com/@sveltejs/kit@3.7.0/src/core/sync/typescript/ts7.js). [Bun #39747](https://github.com/oven-sh/bun/issues/39747) tracks the synchronous transport failure; see [TypeScript paths](setup.md#typescript-paths) for the supported workflow. |
| Date and time models | Use the [public DatePicker contract in 5.0.7](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/components/date-picker/index.d.ts), the [official DatePicker guide](https://www.skeleton.dev/docs/svelte/framework-components/date-picker.md), and [Adobe's `@internationalized/date` docs](https://react-spectrum.adobe.com/internationalized/date/index.html). Use Skeleton's root exports `parseDate` and `DateValue` without separately installing the date package unless the app imports from it directly. |
| Skeleton UI | Official [fundamentals](https://www.skeleton.dev/docs/svelte/get-started/fundamentals.md), [Svelte LLM index](https://www.skeleton.dev/llms-svelte.txt), [core CSS API](https://www.skeleton.dev/docs/svelte/get-started/core-api.md), [themes](https://www.skeleton.dev/docs/svelte/design/themes.md), and [presets](https://www.skeleton.dev/docs/svelte/tailwind-utilities/presets.md). Use [Skeleton UI](skeleton.md) for framework components and [styling](styling.md) for CSS. |
| Tailwind CSS | [Vite setup](https://tailwindcss.com/docs/installation/using-vite) and [class detection](https://tailwindcss.com/docs/detecting-classes-in-source-files). |
| Optional icons | [Lucide's Svelte docs](https://lucide.dev/guide/svelte/) and [icon catalog](https://lucide.dev/icons/); check the resolved public exports. See [Lucide](lucide.md). |
| Accessibility | [ARIA Authoring Practices patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) and [WAI form guidance](https://www.w3.org/WAI/tutorials/forms/); check the composed UI rather than assuming the primitive establishes conformance. See [accessibility](accessibility.md). |

## Historical Skeleton and Lucide evidence

Read the bundled [verification history](verification-history.md) for the exact Skeleton 5.0.1 and 5.0.6 fixture matrix, source and release findings, Bun and browser results, and limits. These runs did not cover the current examples and were not rerun for the 5.0.7 baseline. The immutable [original sources record at `45028e7`](https://github.com/PhilosophiMoonbeam/svelte-ui-eco/blob/45028e7f041716748d2261aba7f3bbe90b930a27/skills/skeleton-svelte/references/sources.md) and [matching references](https://github.com/PhilosophiMoonbeam/svelte-ui-eco/tree/45028e7f041716748d2261aba7f3bbe90b930a27/skills/skeleton-svelte/references) provide provenance. For active Skeleton projects, start with [Skeleton UI](skeleton.md).

## Maintain the baseline

- For a version update, compare peer ranges, public exports, prop shapes, CSS, and release changes. Update affected examples, references, and dependency instructions together. Preserve the consuming app's package manager and lockfile; do not force peer mismatches.
- Use the Bun workflow in [setup](setup.md) for reference fixtures. After edits, run the application's checks and production build. Exercise keyboard and focus, repeated instances, overlays, native form submission and validation, and hydration where relevant. Test styling combinations and Kit enhancement, no-JavaScript behavior, or deployment only where applicable. Record exact versions, commands, results, and limits; these source links are not runtime or accessibility certification.

## Distribute the skill

Keep the whole `skills/svelte-ui-eco/` directory together: `SKILL.md`, `references/`, and `examples/`. Preserve filenames and relative links and follow the host's documented discovery mechanism and the [Agent Skills specification](https://agentskills.io/specification). Do not flatten the bundle or copy only `SKILL.md`. Installing the skill does not install application dependencies.
