![svelte-ui-eco emblem: a code-eyed skull in a celestial globe above an open reference book.](assets/svelte-ui-eco.svg)

# svelte-ui-eco

An unofficial [Agent Skill](https://agentskills.io) for designing and building accessible Svelte 5 interfaces. It ships guidance and runnable examples, not a component library or application template.

Start with the user task and the look and feel it calls for. Use native HTML when it does the job, then choose the smallest stack that fits:

- **Existing app:** Keep its visual style and working components. A visual refresh is not a reason to change libraries.
- **New product with no design system:** If Tailwind fits the project, start with Tailwind 4 and Skeleton core. Calibrate a theme on one real screen.
- **Interactions that need more than a native control:** Add a Skeleton Svelte widget when its managed keyboard, focus, or selection behavior fits the task.

Skeleton 5.0.7 is the maintained UI system covered here. Tailwind provides styling utilities, and Skeleton core adds theme tokens and presets for choices such as colors, typography, and component treatments. Skeleton's separate Svelte package supplies styled widgets with managed behavior. A demo's colors, type, and layout are design choices, not reasons to add a widget dependency.

## Install the skill

Run from the project where you want to use the skill:

```sh
bunx --bun skills@latest add PhilosophiMoonbeam/svelte-ui-eco --skill svelte-ui-eco
```

Follow the [skills CLI](https://github.com/vercel-labs/skills) prompts to select your coding agents. Refresh skill discovery if your agent requires it. Installation does not add application dependencies.

> Use svelte-ui-eco to build a studio booking page. Make choosing an available appointment the main task, with warm neutral surfaces and one accent for the selection. Stack the calendar and time slots on phones; put them side by side when space allows. Make dates keyboard-navigable, distinguish unavailable dates without relying on color, and keep the selected date and time visible before submission. Check the keyboard path and show an inline error or a clear confirmation after submission.

## Compatibility

Standalone modern Svelte 5 is supported. SvelteKit 3.1+ applies only to Kit-specific guidance; Kit 3.7.0 is the exact reference version, not the minimum. For a new Kit project targeting a Bun server, use the official Bun adapter. Retain a compatible existing toolchain and adapter for other deployment targets.

This repository distributes a skill through GitHub. The standalone and Kit setups are references, not production services hosted by this project.

| Package or tool | Reference version | Role |
| --- | --- | --- |
| Bun | 1.5.0 | Repository tooling and installation examples |
| Svelte | 5.63.0 | Framework |
| Vite | 8.4.6 | Reference build tool |
| `@sveltejs/vite-plugin-svelte` | 7.4.0 | Svelte integration for Vite |
| Native TypeScript (`@typescript/native` alias) | 7.1.2 | Editor tooling and ordinary TypeScript checks |
| `typescript` | 6.0.3 | Svelte diagnostics and Kit sync/build under Bun |
| `@internationalized/date` | 3.12.4 | Direct dependency of the themed calendar example |
| `@sveltejs/kit` | 3.7.0 | Kit-specific guidance only |
| `@sveltejs/adapter-bun` | 1.0.4 | Production server for Bun-targeted Kit projects |
| `@skeletonlabs/skeleton` | 5.0.7 | Tailwind-based themes, tokens, and presets |
| `@skeletonlabs/skeleton-svelte` | 5.0.7 | Styled widgets with Zag-backed behavior |
| `tailwindcss` | 4.3.5 | Styling utilities and the base for Skeleton core |
| `@tailwindcss/forms` | 0.5.11 | Optional reset for Skeleton-styled native fields |
| `@lucide/svelte` | 1.96.0 | Optional icons |

Keep TypeScript 6.0.3 for `svelte-check` and Kit sync/build on Bun 1.5.0. The synchronous TypeScript 7.1.2 API that Kit uses fails under this Bun release. See the [Bun 1.5 qualification report](docs/bun-1.5-qualification.md) for the compatibility findings.

## Find the right guidance

Start with the [skill entrypoint](skills/svelte-ui-eco/SKILL.md). Use [Design](skills/svelte-ui-eco/references/design.md) for the visual brief and [Architecture](skills/svelte-ui-eco/references/architecture.md) to plan theme, markup, interaction ownership, and state boundaries. The [component chooser](skills/svelte-ui-eco/references/components.md) and [Skeleton runtime inventory](skills/svelte-ui-eco/references/skeleton.md) help pick a native control or a supported widget.

The [example mounting guide](skills/svelte-ui-eco/examples/README.md) covers nine standalone components, from a native page shell and form to a release handoff, editable overlays, scheduling, preference controls, semantic display, and theme preview. None requires Kit or an icon library. Only the inline `ThemedCalendar` needs a direct `@internationalized/date` dependency.

For focused widget patterns, copy one of the [eight complete Skeleton recipes](skills/svelte-ui-eco/references/skeleton-recipes.md). Use [setup](skills/svelte-ui-eco/references/setup.md) for dependency decisions and the [Skeleton upgrade guide](skills/svelte-ui-eco/references/skeleton-migration.md) for version-specific changes.

Check installed declarations before applying a rolling documentation example. See [sources](skills/svelte-ui-eco/references/sources.md) for upstream links and evidence limits.

## Contribute

From the repository root, use Bun 1.5.0:

```sh
bun ci
bun run check
bun run format --check
bun run check:tools
bun run lint:tests
bun run check:examples
bun run test
skills-ref validate skills/svelte-ui-eco
```

Bun Format covers selected JSON, JSONC, YAML, and test TypeScript files. Bun Check and Bun Lint cover test TypeScript. Biome still checks documentation, configuration, and YAML policy. `svelte-check` treats example warnings as failures. Use the Agent Skills [`skills-ref`](https://github.com/agentskills/agentskills/tree/main/skills-ref) validator for package structure.

The default `bun run test` suite does not replace browser verification. For UI changes, mount the affected example and exercise its keyboard, focus, layout, and form behavior in a browser. Report only what you observed.
