---
name: svelte-ui-eco
description: >-
  Build, style, debug, or migrate accessible standalone Svelte 5 and SvelteKit
  interfaces. Use for visual direction, responsive design, themes, native
  HTML controls, or managed Skeleton UI widgets such as dialogs, menus,
  comboboxes, and date pickers. Covers keyboard and focus
  behavior, selection, SSR, hydration, and Kit server forms.
compatibility: >-
  Supports standalone modern Svelte 5. The reference baseline is Svelte 5.63.0,
  Bun 1.5.0, Tailwind 4.3.5, and Skeleton core and Svelte packages at 5.0.7.
  The themed calendar directly imports @internationalized/date 3.12.4.
  Kit-specific guidance starts at SvelteKit 3.1 (reference: 3.7.0).
metadata:
  version: "4.5"
  bun: "1.5.0"
  svelte: "5.63.0"
  vite: "8.4.6"
  vite-plugin-svelte: "7.4.0"
  typescript-native: "7.1.2"
  typescript-bun-svelte: "6.0.3"
  internationalized-date: "3.12.4"
  sveltekit: "3.7.0"
  sveltekit-minimum: "3.1.0"
  sveltekit-adapter-bun: "1.0.4"
  skeleton-core: "5.0.7"
  skeleton-svelte: "5.0.7"
  tailwindcss: "4.3.5"
  lucide: "1.96.0"
---

# svelte-ui-eco

## Choose a stack for the task

1. **Define the outcome first.** Start with the user task and a short [visual brief](references/design.md): audience, content, hierarchy, and tone. Use a demo as design inspiration, not a dependency list. Keep compatible components and the app's design system; change them only for a concrete requirement.
2. **Use native HTML when sufficient.** Prefer semantic buttons, links, inputs, selects, details, and forms when their behavior meets the need.
3. **For a new product without a visual system, if Tailwind fits, start with Tailwind 4 and Skeleton core.** Calibrate a theme on one representative screen. Core supplies CSS, not widget behavior.
4. **Add a managed widget when native HTML is not enough.** Skeleton 5.0.7 is the maintained UI system covered here. The separate [Skeleton Svelte package](references/skeleton.md) provides styled, Zag-backed widgets for interactions that need managed keyboard navigation, focus, selection, or overlays.
5. **Share styling and application values, not widget internals.** Give each widget one root and interaction owner. Keep its parts, state, and generated ARIA together. Add Lucide only when useful and name the actual control.

Use standalone modern Svelte 5 unless the project needs SvelteKit features. SvelteKit 3.1+ applies only to Kit-specific guidance. Keep compatible versions and tooling already in the app; do not downgrade just to match an example.

For the Bun 1.5.0 [reference setup](references/setup.md), use native TypeScript 7.1.2 for editor tooling and ordinary TypeScript checks. Keep TypeScript 6.0.3 for Bun-hosted `svelte-check` and Kit sync/build because the synchronous TypeScript 7.1.2 API used by Kit fails on this runtime.

## Open only the references you need

| Task | Read |
| --- | --- |
| Establish the visual brief, hierarchy, responsive layout, and realistic page states before selecting libraries | [Design](references/design.md) |
| Plan UI layers, form and widget ownership, and which state belongs in the URL or on the server | [Architecture](references/architecture.md) |
| Choose dependencies, inspect peers and pins, or configure the selected stack | [Setup](references/setup.md) |
| Choose between native HTML and a managed widget by use case | [Component chooser](references/components.md) |
| Check the available Skeleton Svelte widgets and their capabilities | [Skeleton runtime inventory](references/skeleton.md) |
| Mount a standalone example and exercise its behavior | [Example index and mounting guide](examples/README.md) |
| Copy a complete Skeleton recipe or adapt a cross-component pattern | [Skeleton recipes](references/skeleton-recipes.md) or [cross-component recipes](references/recipes.md) |
| Integrate SSR, route data, or native and enhanced Kit forms | [SvelteKit](references/sveltekit.md) |
| Apply themes, tokens, responsive utilities, or dark mode | [Styling](references/styling.md) |
| Review semantics, keyboard behavior, focus, errors, contrast, or motion | [Accessibility](references/accessibility.md) |
| Find an icon, verify its export, and label icon controls | [Lucide](references/lucide.md) |
| Compose icons, handle RTL, or use typed dynamic icon selection | [Lucide patterns](references/lucide-patterns.md) |
| Replace older wrappers or upgrade a Skeleton app | [Migration](references/migration.md) or [Skeleton migration](references/skeleton-migration.md) |
| Resolve conflicting docs or compare earlier pinned browser observations | [Sources](references/sources.md) or [verification history](references/verification-history.md) |

## Work from the resolved contracts

1. Inspect the app's resolved versions and affected callers. Prefer installed exports, types, and source for exact contracts. Use [Skeleton fundamentals](https://www.skeleton.dev/docs/svelte/get-started/fundamentals) and the [Skeleton Svelte LLM index](https://www.skeleton.dev/llms-svelte.txt) for upstream guidance.
2. Adapt the smallest relevant pattern. Keep state instance- or request-owned, use hydration-stable IDs, preserve native form submission and app validation, and keep focus visible. CSS and icons must not substitute for labels or behavior.
3. Verify the changed behavior: check keyboard/focus and relevant form and hydration paths; inspect narrow and wide layouts for visual work. Report only what you checked. Compilation alone does not verify accessibility, persistence, or deployment.
