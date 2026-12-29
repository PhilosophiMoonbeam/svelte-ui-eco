# Upgrade Skeleton in place

Use this reference only when the intent is to **keep Skeleton** and change its version. Compatible Skeleton widgets, providers and themes can stay as they are; see [Skeleton UI](skeleton.md) for maintenance. If the goal is to simplify an interaction or change its behavior, [choose a replacement by intent](migration.md#replace-wrappers-by-intent) instead. Adopting this skill does not require a migration.

- [Identify the installed generation](#identify-the-installed-generation)
- [Stage an authorized upgrade](#stage-an-authorized-upgrade)
- [Choose the right CLI stage](#choose-the-right-cli-stage)
- [Remove Tailwind 3 assumptions](#remove-tailwind-3-assumptions)
- [Migrate stores and compound widgets](#migrate-stores-and-compound-widgets)
- [Convert v4 themes and utilities](#convert-v4-themes-and-utilities)
- [Inspect exact packages and diagnose gaps](#inspect-exact-packages-and-diagnose-gaps)

## Identify the installed generation

Read the consuming app's manifest, **resolved lockfile** and installed packages. An import from a wrapper can hide an older API; trace it to its source. Inventory callers, re-exports, hosts/providers, themes, literal and generated classes, CSS processing, shared UI packages, stories and tests before removing anything.

| Resolved version or historical clue | Route |
| --- | --- |
| Core `2.x`; `@skeletonlabs/tw-plugin`, `variant-*`, `AppShell`, `initializeStores` or `get*Store` | Historical v2: use the archived v2 path through v3 and v4. Confirm a store's actual import before removing it. |
| Core `3.x` plus Svelte components `1.x` | Historical v3 pair: unequal majors were intentional. Use the archived v3 → v4 path. |
| Core and Svelte components `4.x` | Establish a working pair at `4.15.2`, then move to v5. |
| Core and Svelte components already on v5 | Reference destination: `5.0.7` for both packages. Updating from `5.0.6` is a patch update; no migration CLI needed. Compare actual wrappers and styles with the exact exports before changing them. |

The [4.15.2 component package](https://registry.npmjs.org/@skeletonlabs/skeleton-svelte/4.15.2) requires Svelte `^5.29.0`; [5.0.7 components](https://registry.npmjs.org/@skeletonlabs/skeleton-svelte/5.0.7) require `^5.40.0`, and [5.0.7 core](https://registry.npmjs.org/@skeletonlabs/skeleton/5.0.7) requires Tailwind `^4.0.0`. Neither package requires Kit. Keep a compatible existing Svelte/framework/Vite/adapter setup and preserve the project's package manager. The local [Kit-specific guidance](sveltekit.md) targets Kit `>=3.1.0`; the reference release, [Kit `3.7.0`](https://registry.npmjs.org/@sveltejs/kit/3.7.0), requires Svelte `^5.57.1`. That guidance's floor is not a Skeleton requirement. If Svelte or Tailwind must change majors, or the app intends to move to the Kit 3 baseline, [scope those prerequisites](migration.md#separate-framework-prerequisites) rather than silently folding them into a component upgrade.

## Stage an authorized upgrade

Use a dedicated branch or isolated migration copy and preserve existing user changes. Confirm that the original app works; decide which package and framework changes are required, not just which versions are newest.

1. **From v2:** The [archived v2 → v4 guide](https://v4.skeleton.dev/docs/svelte/get-started/migrate-from-v2) describes the legacy Kit source. Prepare Svelte 5 and Tailwind 4, including [old Tailwind cleanup](#remove-tailwind-3-assumptions), then apply the `skeleton-3` and `skeleton-4` changes in order. Its Kit 2 step is historical: use [Kit 2's upgrade guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-2) only if needed for that older source, not as a reason to downgrade a working newer app or install Kit in a standalone app.
2. **From v3:** Use the [archived v3 → v4 guide](https://v4.skeleton.dev/docs/svelte/get-started/migrate-from-v3) and apply the `skeleton-4` changes. If the migration needs a reproducible final v3 starting point, the published stable pair is [core `3.2.2`](https://registry.npmjs.org/@skeletonlabs/skeleton/3.2.2) with [Svelte components `1.5.3`](https://registry.npmjs.org/@skeletonlabs/skeleton-svelte/1.5.3); an app already functional on a compatible v3 pair need not be updated for its own sake. Review imports, styles and component markup; establish a functional v4 app, not just a changed manifest.
3. **Intermediate v4:** Pin both [core](https://registry.npmjs.org/@skeletonlabs/skeleton/4.15.2) and [Svelte components](https://registry.npmjs.org/@skeletonlabs/skeleton-svelte/4.15.2) to `4.15.2`. The archived floating or release-candidate commands do not reproduce this stage. For a Bun app declaring both as dev dependencies:

   ```sh
   bun add --dev --exact @skeletonlabs/skeleton@4.15.2 @skeletonlabs/skeleton-svelte@4.15.2
   ```

   At this checkpoint, restore any custom theme import displaced by the v2 migration and use v4-compatible theme CSS. Keep the original theme and fonts for reviewing the final conversion; do not assume a converter that emits v5 tokens also produces v4-compatible output.

4. **From working v4.15.2:** Use the [5.0.7 migration notes](https://github.com/skeletonlabs/skeleton/blob/skeleton%405.0.7/sites/skeleton.dev/src/content/docs/get-started/migrate-from-v4.mdx) for the changes and the [pinned commands below](#choose-the-right-cli-stage) for tooling. Manually resolve the Svelte peer against the full app toolchain; the Skeleton CLI does not bump it. Use the exact `5.0.7` pair and current CSS from [Skeleton UI](skeleton.md#add-styled-skeleton-components), and finish the [theme and utility cutover](#convert-v4-themes-and-utilities). Preserve the dependency section and package manager appropriate to the consuming app, review the lockfile, and do not force peers or upgrade unrelated packages.

## Choose the right CLI stage

Automation is optional. For the Bun commands below, verify that the owning app/workspace has `bun.lock`, that any `packageManager` declaration matches the Bun baseline (`bun@1.5.0`), and that parent/workspace lockfiles or `devEngines.packageManager` do not select a different installer. Review `prepare` and other install hooks: `--bun` forces the **CLI runtime**, not the install command or the runtime of child scripts. For a compatible Bun Kit app, run `bun --bun svelte-kit sync` after installing dev dependencies and before checking, rather than making production installs run dev-only Kit sync. If project ownership or lifecycle compatibility is ambiguous, do not run the Bun mutator or switch package managers implicitly; use the manual route with the existing toolchain or separately scope the prerequisite.

Run each required stage separately from the app directory (or pass `--cwd <app-directory>` **after** the migration name). Do not run all three just because the commands are listed:

| Starting generation | Pinned invocation | Actual automation in CLI `5.0.7` |
| --- | --- | --- |
| v2 | `bunx --bun skeleton@5.0.7 migrate skeleton-3` | Requires `package.json`, `src/app.html`, `src/app.css`. Transforms eligible old package entries, the app template and CSS, and selected imports, names and classes. Queries core `>=3.0.0-0 <4.0.0` and components `>=1.0.0-0 <2.0.0`, then writes caret ranges for applicable entries. Review theme relocation, preset/name fallback and custom import markers before proceeding. |
| v3 (including the v2 route after `skeleton-3`) | `bunx --bun skeleton@5.0.7 migrate skeleton-4` | Updates eligible Skeleton entries to `^4.0.0`, converts old Skeleton `@source` directives to stylesheet imports, drops the optional presets import and renames selected imports/identifiers. It does not create the new compound anatomy or supply layout/other props. |
| Working v4.15.2 | `bunx --bun skeleton@5.0.7 migrate skeleton-5` | Updates eligible Skeleton entries to `^5.0.0`, transforms supported theme CSS tokens and class usages, and reports selected manual steps. It does not migrate widget APIs, upgrade Svelte or repair semantic Field Group markup. |

The [published CLI identity](https://registry.npmjs.org/skeleton/5.0.7) and its [shipped implementation](https://unpkg.com/skeleton@5.0.7/dist/index.mjs) establish the commands, not the resulting dependency versions. All three mutate and then run an install. The CLI uses [package-manager detection](https://unpkg.com/package-manager-detector@1.9.0/dist/detect.mjs) from its target directory and falls back to npm if it detects none. There is no Skeleton `--dry-run`, `--no-install` or installer override in `5.0.7`; the Kit CLI's flags do not transfer. Review diffs, restore the intended exact pins and update the lockfile at each applicable stage. Use the manual route if you cannot let it install or if the app does not match its file-layout assumptions.

Each stage prompts for top-level source folders (initially all offered folders) and scans beneath the selection, excluding `node_modules`. `skeleton-3` and `skeleton-4` scan `.svelte`, `.js`, `.mjs`, `.ts`, `.mts`, `.css`, `.pcss` and `.postcss` (v3 separately processes `src/app.css` and `src/app.html`). `skeleton-5` scans `.svelte`, `.css`, `.pcss`, `.postcss`, `.jsx`, `.tsx`, `.js`, `.mjs` and `.cjs`; it **omits `.ts` and `.html`**. Even in a scanned `.svelte` file, the v5 transform walks markup and styles, not script-side class maps; JS-family handling targets JSX class attributes, not arbitrary computed classes. Inspect root-level files, omitted extensions, project-specific re-exports, generated class strings, unselected/shared directories and any parse warnings manually. CLI help or dependency detection is not evidence of a completed migration.

## Remove Tailwind 3 assumptions

- Remove the old Skeleton plugin from `tailwind.config.*` and the `@skeletonlabs/tw-plugin` dependency once its callers are gone. Remove `vite-plugin-tailwind-purgecss` if present. Rename historical `app.postcss`/`app.pcss` to `app.css` where appropriate and update every importer; `skeleton-3` specifically expects `src/app.css`.
- Follow the [Tailwind 4 upgrade guide](https://tailwindcss.com/docs/upgrade-guide). Replace old `@tailwind` directives and retire `@skeletonlabs/skeleton/styles/skeleton.css` if present. Use the [current CSS imports](setup.md#global-css-and-dependency-scanning): Tailwind, Skeleton core, framework CSS if used, then themes. Presets are in core; the public framework CSS replaces manual Skeleton `dist` scanning, **not** explicit application `@source` paths for shared UI.
- Prepend the Tailwind Vite plugin to the framework plugins. Remove redundant Tailwind PostCSS processing; retain unrelated PostCSS transforms and delete the configuration or packages only if unused. Prefer CSS-first configuration. If temporarily retaining non-Skeleton JavaScript config, load it with `@config` and review Tailwind 4's unsupported options; do not use it to restore the old Skeleton plugin.
- Translate obsolete `@apply` rules to supported utilities or explicit CSS properties before restoring the styling. Audit theme overrides and generated classes using the [paint conversions below](#preserve-paint-when-converting-v2-classes). Install `@tailwindcss/forms` only for Skeleton's styled native fields as shown in [setup](setup.md#global-css-and-dependency-scanning).

## Migrate stores and compound widgets

Historical v2 `initializeStores()`, `getModalStore()`, `getDrawerStore()`, `getToastStore()` and the settings types (`ModalSettings`, `DrawerSettings`, `ToastSettings`) belonged to the [old JavaScript API](https://unpkg.com/@skeletonlabs/skeleton@2.11.0/dist/index.d.ts). Migrate each producer, payload and host, then remove the old initialization and settings imports. Do not redirect them to the [5.0.7 framework package](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.d.ts). Preserve useful app-owned state and preference serialization; keep per-user queues and state scoped to their component, layout or request, never mutable SSR singletons.

| Historical source | Destination and review |
| --- | --- |
| `Modal`, modal/drawer helpers and global hosts | Use [Skeleton Dialog](https://www.skeleton.dev/docs/svelte/framework-components/dialog.md) (or native dialog where sufficient). A drawer is placement of an overlay if modal, not a queue API; persistent navigation isn't a modal. Preserve title, dismissal, focus containment/return and async failure behavior. |
| Old toast store/host or v3 `Toaster` | Use public `createToaster` and one `Toast.Group` per instance; use `Toast` parts for entries. Translate queue timing, action, dismissal and payloads. Keep essential feedback in the page. Do not reintroduce an old `Toaster` compatibility wrapper. |
| `AppShell`, `AppRail`, `Navigation.Bar` / `Navigation.Rail`, historical `Table` | Use semantic responsive layout and a native table with styling. For an existing Skeleton navigation pattern, 5.0.7 exports callable `Navigation` with `layout="bar"`, `layout="rail"` or `layout="sidebar"`, not `Navigation.Bar` / `Navigation.Rail`. Preserve real links, landmarks and active-route semantics. |
| `RangeSlider`, `SlideToggle` | Use `Slider` (`value: number[]`, `onValueChange`, `event.value`, labels and markers) and `Switch` (`checked`, `onCheckedChange`, `event.checked`, control/thumb/label/hidden input). Do not confuse the old slide toggle with today's slider. |
| `TabGroup` or old Tabs snippets | Use callable `Tabs` with `.List`, `.Trigger`, `.Content`, optional `.Indicator`. `.Control` and `.Panel` are not its current parts. Tabs switch panels, not routes. |
| `InputChip`, `Autocomplete`, `FileButton` / `FileDropzone` | Compare `TagsInput`, `Combobox` and `FileUpload` respectively. Preserve keyboard picking, value shapes and file validation; UI selection is not server upload. |
| `Paginator`, `ProgressBar`, `ProgressRadial` / `ProgressRing` | Use `Pagination` or `Progress` as appropriate. Preserve active links and boundaries, determinate versus indeterminate behavior, and linear versus circular anatomy. |
| `Ratings`, `RadioGroup` / `Segment`, historical multi-step controls | Compare `RatingGroup`, `SegmentedControl`, native radio inputs and `Steps` by intent, not as automatic renames. Keep validation and application navigation separate from display. |
| Historical QR integration | 5.0.7 exports `QrCode`, including `Frame`, `Pattern`, `Overlay` and `DownloadTrigger`. Check the encoded destination and retain a readable link. It is a new v5 export, not a v4 intermediate API. |
| Legacy popup/action or removed utility | Replace `use:popup` with the menu, popover, tooltip or dialog that matches the behavior. Remove `storePopup.set(...)` after migrating its callers; remove direct `@floating-ui/dom` imports and the dependency only where no remaining code needs them. For other removed helpers use the [archived removal list](https://v4.skeleton.dev/docs/svelte/get-started/migrate-from-v2#replace-unsupported-features). |

Most simple-to-compound conversions belong to **v2/v3 → v4**, not a new v5-wide rename. Check each used part against the exact destination declarations; [v4.15.2](https://unpkg.com/@skeletonlabs/skeleton-svelte@4.15.2/dist/index.d.ts) and [v5.0.7](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.d.ts) have distinct export surfaces (e.g. v5 adds `Marquee`, `QrCode` and `LocaleProvider`). In v5, import and render `Avatar`, `Accordion`, `Switch` or `Tabs` directly as root components from `@skeletonlabs/skeleton-svelte`. There is no public `/composed` entrypoint. Move historical `Avatar` source/alt props into `Avatar.Image`; supply `Avatar.Fallback` explicitly instead of relying on automatic initials from a `name` prop.

- Replace historical `AppShell` header/footer and sidebar slots with semantic regions and a single `<main>`; page-level headers and footers stay with their content. Preserve scroll ownership and skip-link destinations. Use regular children or named Svelte snippets for app-owned composition, and the current parts for a managed widget; do not carry `slot="lead"` or `slot="trail"` into a new API by name alone.
- Keep native card `<header>` and `<footer>` with explicit spacing instead of historical `card-header`/`card-footer`. Move `table-container` to `table-wrap`, remove `table-hover`, and add `table-zebra` only if striping is intended. Replace `TableSource` and `tableMapperValues` with typed app-owned rows and explicit cells. Replace v2 `interactive`/`on:selected` (a [row-click custom event](https://unpkg.com/@skeletonlabs/skeleton@2.11.0/dist/components/Table/Table.svelte.d.ts)) with labeled radios for single selection, checkboxes for multiple selection, or explicit buttons/links for actions. Use stable row IDs for selection, not display text or page-relative indices.
- Put pagination in labeled navigation next to the table, not in a clickable row. Use real links and `aria-current="page"` for URL-backed pages; keep previous/next boundaries intact. For managed local pagination, convert the [historical zero-based `settings.page`](https://unpkg.com/@skeletonlabs/skeleton@2.11.0/dist/components/Paginator/Paginator.svelte) to the [current one-based `page`](https://unpkg.com/@zag-js/pagination@1.49.0/dist/pagination.types.d.ts), `limit` to `pageSize`, and total `size` to `count`. `onPageChange` receives `{ page, pageSize }` directly, not through `.detail`; preserve the correct range after changing the page size.

Use the actual value and event shapes: `Accordion` takes `value: string[]` and `onValueChange`, reading `event.value`; do not assume `bind:` or DOM-style `.detail`. Keep stable IDs with `$props.id()`, spread supplied attributes in Skeleton `element` snippets, and honor hidden state when adding transitions. See [local Skeleton recipes](skeleton-recipes.md) for worked Svelte compositions and [the behavior checklist](migration.md#behavior-equivalence-checklist) for migration acceptance. Exercise each old caller's equivalent state, keyboard/focus, forms, SSR and theming before removing its obsolete initialization, hosts, helpers, aliases or CSS.

## Convert v4 themes and utilities

Preserve the existing built-in theme when available. The historical v2 option `skeleton` becomes `legacy`, `gold-nouveau` becomes `nouveau`, and `modern` stays `modern` in 5.0.7. The [v2-stage CLI](https://unpkg.com/skeleton@5.0.7/dist/index.mjs) reads the active theme from `<body>` and converts that one registration, not the other themes in a switcher. Import every offered theme from `@skeletonlabs/skeleton/themes/<name>` (and any offered custom stylesheet). Update option values, defaults and runtime setters together. Map existing cookie/storage values before checking them against the imported names; use the mapped value for first paint, the active option and future writes. Move activation and runtime writes to `<html>` and remove stale `body[data-theme]` rather than leaving a competing theme scope. Preserve the rest of the HTML template. [Color mode](styling.md#dark-mode-initial-paint-and-hydration) is a separate setting.

Convert custom themes with the [Theme Generator importer](https://themes.skeleton.dev/themes/import) or update the CSS locally using the mappings below. The importer strips custom fonts; restore typography settings and keep local font assets and loading. Review [full CSS colors](styling.md#theme-registration-and-activation) and [per-shade contrast](styling.md#colors-pairings-and-presets) in both modes; custom colors need not be rewritten to OKLCH.

| v4 CSS token | v5 CSS token/replacement |
| --- | --- |
| `--base-font-family`, `--base-font-size` | `--typo-base--font-family`, `--typo-base--font-size` |
| `--base-font-color`, `--base-font-color-dark` | `--typo-base--color-light`, `--typo-base--color-dark` |
| `--base-line-height`, `--base-font-weight`, `--base-font-style`, `--base-letter-spacing` | `--typo-base--line-height`, `--typo-base--font-weight`, `--typo-base--font-style`, `--typo-base--letter-spacing` |
| `--heading-font-family`, `--heading-font-weight`, `--heading-font-style`, `--heading-letter-spacing` | `--typo-heading--font-family`, `--typo-heading--font-weight`, `--typo-heading--font-style`, `--typo-heading--letter-spacing` |
| `--heading-font-color`, `--heading-font-color-dark` | `--typo-heading--color-light`, `--typo-heading--color-dark` |
| `--anchor-font-family`, `--anchor-font-size` | `--typo-anchor--font-family`, `--typo-anchor--font-size` |
| `--anchor-font-color`, `--anchor-font-color-dark` | `--typo-anchor--color-light`, `--typo-anchor--color-dark` |
| `--anchor-line-height`, `--anchor-font-weight`, `--anchor-font-style`, `--anchor-letter-spacing` | `--typo-anchor--line-height`, `--typo-anchor--font-weight`, `--typo-anchor--font-style`, `--typo-anchor--letter-spacing` |
| `--anchor-text-decoration` | `--typo-anchor--text-decoration-line` |
| `--anchor-text-decoration-hover`, `--anchor-text-decoration-active`, `--anchor-text-decoration-focus` | `--typo-anchor--hover--text-decoration-line`, `--typo-anchor--active--text-decoration-line`, `--typo-anchor--focus--text-decoration-line` |
| `--body-background-color`, `--body-background-color-dark` | `--color-root-bg-light`, `--color-root-bg-dark` |
| `--heading-font-size`, `--heading-line-height` | Removed; use the typographic scale. |
| `--default-divide-width` | Removed; division derives from `--default-border-width`. |

Check theme overrides and token references, not just their definitions. New typography controls include stretch, kerning, text shadow, word spacing, hyphens and text transform; anchor decoration adds color, style, thickness, underline offset and underline position for default, hover, active and focus. Review an [exact built-in theme](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/src/themes/cerberus.css) instead of assuming converter defaults. Preserve visible focus outlines (`--default-outline-width`) and review `--corner-shape-base`/`--corner-shape-container` if using custom corners.

The new accent tokens are `--color-brand-light`, `--color-brand-dark`, `--color-brand-contrast-light` and `--color-brand-contrast-dark`, with `preset-filled-brand`, `preset-tonal-brand` and `preset-outlined-brand`. Brand now defaults for checkboxes, radios, circular progress, steps, switches, tabs and accordions. Most built-ins use `primary-500`; `nouveau` differs by mode. Set accent and contrast as a pair and check light and dark rendered controls; token names do not guarantee contrast.

Utility class names migrate independently of CSS tokens:

| v4 utility | v5 utility or action |
| --- | --- |
| `base-font-family`, `base-font-size`, `base-line-height`, `base-letter-spacing` | `font-typo-base`, `text-typo-base`, `leading-typo-base`, `tracking-typo-base` |
| `base-font-color`, `base-font-color-dark` | `text-typo-base-light`, `text-typo-base-dark` |
| `heading-font-family`, `heading-letter-spacing` | `font-typo-heading`, `tracking-typo-heading` |
| `heading-font-color`, `heading-font-color-dark` | `text-typo-heading-light`, `text-typo-heading-dark` |
| `anchor-font-family`, `anchor-font-size`, `anchor-line-height`, `anchor-letter-spacing` | `font-typo-anchor`, `text-typo-anchor`, `leading-typo-anchor`, `tracking-typo-anchor` |
| `anchor-font-color`, `anchor-font-color-dark` | `text-typo-anchor-light`, `text-typo-anchor-dark` |
| `body-background-color`, `body-background-color-dark` | `bg-root-bg-light`, `bg-root-bg-dark` |
| `heading-font-size`, `heading-line-height` | Choose semantic heading scale or current `text-*` / `leading-*` utilities. |
| `base-font-weight`, `heading-font-weight`, `anchor-font-weight` | Choose a `font-*` weight or consume the matching typography token. |
| `base-font-style`, `heading-font-style`, `anchor-font-style` | Use `italic` / `not-italic`, or consume the matching typography token. |
| `anchor-text-decoration` and its `-hover` / `-active` / `-focus` forms | Use explicit decoration utilities with state variants or the corresponding anchor tokens. |
| `code` | Remove the utility class, keep semantic `<code>`; core styles the native element. Add app styles only when needed. |
| `card-hover` | Use `card` on an actual link or button for automatic hover styling; keep non-interactive cards non-interactive. |
| `@variant theme-[name]`, `theme-name:` class variants | Removed. Scope ordinary CSS to `[data-theme='name']` or its descendants. Keep unrelated variants such as `dark:`. |
| `input-group`, `ig-cell`, `ig-input`, `ig-select`, `ig-btn` | `field-group`, `label label-text`, `input`, `select`, `btn`. Rebuild the actual markup, not only the classes. |

Keep working `btn-sm`/`btn-base`/`btn-lg` and use the [current element and field sizing rules](styling.md#optional-skeleton-classes-for-native-markup) for new adjustments. Replace a historical `toggle` class with a native checkbox or the managed `Switch`, not a field-size variant.

### Preserve paint when converting v2 classes

These [CLI mappings](https://unpkg.com/skeleton@5.0.7/dist/index.mjs) start from **historical v2** classes. Compare both modes against the [old variant CSS](https://unpkg.com/@skeletonlabs/tw-plugin@0.4.0/dist/index.js) and [5.0.7 presets](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/src/utilities/presets.css); the mappings do not guarantee an identical appearance.

- `variant-filled-primary` → `preset-filled-primary-500` keeps a fixed 500 fill with the new matching foreground. For historical `text-on-primary-token` on that fill, use `text-primary-contrast-500`.
- `variant-soft-primary` → `preset-tonal-primary` uses a **solid** 50/950 fill. For the old translucent treatment, use `bg-primary-400/20 dark:bg-primary-500/20 text-primary-700 dark:text-primary-200` and recheck contrast.
- `variant-ghost-primary` → `preset-tonal-primary border border-primary-500`. To retain a translucent tint instead, use `bg-primary-500/20` with a primary-500 edge and a verified foreground. `variant-ringed-primary` → `preset-outlined-primary-500` sets a border instead of an inset ring; it sets no text or fill.
- `bg-surface-100-800-token` → `bg-surface-100-900` keeps mode pairing but changes the dark shade. Use `preset-filled-surface-100-900` to include the paired foreground. To retain 100/800, use `bg-surface-100 dark:bg-surface-800`.
- `bg-primary-400-500-token` → `bg-primary-500` loses the light 400. To keep both shades, use `bg-primary-400 dark:bg-primary-500` and match the foreground to each fill.

Use `dark:` above only when it follows the intended mode. For [local schemes](styling.md#local-theme-and-scheme-previews), use explicit CSS such as `background-color: light-dark(var(--color-surface-100), var(--color-surface-800))` for unsupported pairs.

### Exercise a converted Field Group

The [shipped v4 utility](https://unpkg.com/@skeletonlabs/skeleton@4.15.2/src/utilities/form-groups.css) is `ig-btn`, not `ig-button` as listed in the archived v2 guide. For older v2 markup, drop `input-group-divider`; replace `input-group-shim` with an associated label or a non-label prefix and a separate field label. Change classes on the actual input, select and button; preserve `name`, validation and button `type`. Keep one grid track per child.

After loading [Skeleton core and the forms plugin](setup.md#global-css-and-dependency-scanning), save this as `MigrationFieldGroup.svelte` and [mount it](../examples/README.md). It illustrates the markup conversion, not persistence or a submit flow. The visible label names the whole input, not only a URL prefix.

```svelte
<script>
  const id = $props.id();
</script>

<div class="field-group grid-cols-[auto_minmax(0,1fr)]">
  <label class="label label-text preset-tonal" for={id}>Website URL</label>
  <input class="input min-w-0" id={id} name="website" type="url" />
</div>
```

Mount it twice and click each label: only its associated input should receive focus. Tab through both, and check readability and focus in both themes/modes and at narrow widths. In a real form, keep the field's existing name, validation and submission behavior.

## Inspect exact packages and diagnose gaps

When docs are unavailable or mix versions, resolve the actual dependency directory used by the consuming workspace (follow symlinks). Read `package.json` and its public `exports`, then follow `dist/index.d.ts` and its relative declarations to each required prop, callback, child or snippet. Inspect implementation if types do not establish behavior. Do not install an unpinned version just for inspection, and do not import internals.

At `5.0.7`, core ships [`src/index.css`](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/src/index.css) and `src/themes/*.css`; presets come through core. The Svelte framework ships [`dist/index.css`](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.css) and public root declarations. Those paths identify files to inspect, not specifiers to paste into application imports. Core does not provide widget JS. Do not resurrect old core `dist` CSS, optional presets or `/composed` subpaths.

| Symptom | Next step |
| --- | --- |
| Legacy store or initialization import fails | Find the original producer and host and migrate both. There is no CSS-core initialization workaround. |
| Compound child or prop missing; callback or value type differs | Check exact root/part declarations and event payloads, not a historical example or forced type cast. If no suitable export exists, use native HTML or application-owned behavior. |
| No theme/presets, or widget styles missing | Verify core and framework imports, the theme name on `<html>` and the utility spelling. If shared application classes disappear, check stylesheet-relative source paths and the Tailwind scan base. |
| CLI did not change a token, utility or import | Review selected folders, omitted extensions and literals versus dynamic code; then complete the relevant manual step. |
| Kit fails before components render | Inspect its resolved dependencies, config and deployment adapter separately. Apply framework changes only when scoped; do not mask a hydration or request-isolation error with `ssr: false`. |
