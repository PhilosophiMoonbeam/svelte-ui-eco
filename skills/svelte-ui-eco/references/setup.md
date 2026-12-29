# Set up a Svelte 5 app and choose its UI layers

Start with the task and [visual brief](design.md). Reuse a working design system and components in an existing app. Use native HTML where it meets the interaction and form requirements.

- **New product without a design system, with Tailwind acceptable:** add [Tailwind 4 and Skeleton core CSS](#global-css-and-dependency-scanning), then calibrate a theme for the brief. Add [Skeleton's styled Svelte package](skeleton.md#add-styled-skeleton-components) only if a managed widget fits.
- **Bespoke markup or interaction:** start with native elements and application CSS or Tailwind. [Skeleton core can supply tokens and utilities](styling.md) without the styled Svelte package.

Choose standalone Svelte or SvelteKit based on application requirements, not component-library choice.

## Version contract

| Package or tool | Baseline |
| --- | --- |
| Svelte | `5.63.0` |
| `@internationalized/date` (declare directly when imported) | `3.12.4` |
| Bun | `1.5.0` |
| Vite / `@sveltejs/vite-plugin-svelte` | `8.4.6` / `7.4.0` |
| SvelteKit (only for Kit projects) | `3.7.0` |
| Official `@sveltejs/adapter-bun` (new Kit apps deploying to Bun) | `1.0.4` |
| `typescript` for Bun Kit sync/build and Bun `svelte-check` | `6.0.3` |
| Native TypeScript for editor/tooling where supported | `7.1.2` |
| `svelte-check` for Svelte files | `4.8.2` |
| `sv` (optional scaffold and migration CLI) | `1.12.1` |
| Tailwind CSS / `@tailwindcss/vite` (optional styling) | `4.3.5` each |
| `@skeletonlabs/skeleton` (optional themes and CSS utilities) | `5.0.7` |
| `@skeletonlabs/skeleton-svelte` (optional styled components) | `5.0.7` |
| `@lucide/svelte` (optional icons) | `1.96.0` |

The [Skeleton core manifest](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/package.json) declares a Tailwind peer of `^4.0.0`. The [Skeleton Svelte manifest](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/package.json) declares a Svelte peer of `^5.40.0` and supplies its own `@internationalized/date` dependency.

The Kit instructions target **Kit 3.1+**; the exact baseline is [Kit 3.7.0](https://registry.npmjs.org/@sveltejs/kit/3.7.0) with Svelte `^5.57.1`, Vite `^8.0.12`, Svelte Vite plugin `^7.0.0`, and optional TypeScript `^6.0.0 || ^7.1.0`. The [official Bun adapter 1.0.4](https://registry.npmjs.org/@sveltejs/adapter-bun/1.0.4) declares a Kit peer of `^3.0.0-next.0` and a Bun engine of `>=1.4.0`; the pins above satisfy both.

### TypeScript paths

- **Plain TypeScript:** [Bun Check](https://bun.com/docs/runtime/check) uses Bun's built-in TypeScript 7.1 checker, independent of the installed `typescript` package. Use `bun check --no-script -p <config>` for a project scoped to plain TypeScript. It can check explicit imports of generated Kit route types, but cannot generate them; run Kit sync first. If an editor needs the separate [native compiler package](https://registry.npmjs.org/typescript/7.1.2) alongside TypeScript 6, use the alias `"@typescript/native": "npm:typescript@7.1.2"` for editor tooling that supports it. The alias is not needed by Bun Check or the scaffold.
- **Svelte files:** Use ordinary [svelte-check 4.8.2](https://registry.npmjs.org/svelte-check/4.8.2) with TypeScript `6.0.3` under Bun. The checker was also verified with `7.1.2` under Node. The separate [Svelte content mapper](https://registry.npmjs.org/@sveltejs/ts-content-mapper/0.2.2) can map `.svelte` files for native type diagnostics when external code is allowed (`--runExternalCode`) and its server runs under Node. The Bun-only mapper path does not work on this baseline, and mapped type diagnostics do not replace Svelte compiler, CSS, or accessibility diagnostics.
- **Kit sync and build:** Kit 3.7.0 supports TypeScript 7.1+ through the released [`typescript/sync` and `typescript/ast` APIs](https://unpkg.com/@sveltejs/kit@3.7.0/src/core/sync/typescript/ts7.js); it generated route types with `7.1.2` under Node. On Bun 1.5.0 the synchronous transport fails on `stdout._handle.fd` ([Bun #39747](https://github.com/oven-sh/bun/issues/39747)). Kit uses the synchronous API, so a working async client does not solve this. Keep `typescript@6.0.3` for Kit sync, dev, and build with the Bun adapter. The Node result confirms Kit's compiler support; it is not an alternative build runtime for `adapter-bun`.

For an explicitly Node-targeted workflow, check the chosen adapter's requirements as well as the toolchain's Node engines: Kit requires `>=22.17`, the [Svelte Vite plugin 7.4.0](https://registry.npmjs.org/@sveltejs/vite-plugin-svelte/7.4.0) requires `^20.19 || ^22.12 || >=24`, and [Vite 8.4.6](https://registry.npmjs.org/vite/8.4.6) requires `^20.19.0 || >=22.12.0`. The three ranges intersect at Node 22.17+ within 22.x, or 24+. These are Node constraints, not prerequisites for the Bun workflow below.

Pins and a committed lockfile define a reproducible dependency set, not a guarantee that the application works. For an existing app on another supported release, compare that release's framework, plugin, and adapter contracts rather than assuming the baseline certifies it.

## Existing project

Inspect the app's manifest, lockfile, installed versions, scripts, Vite settings, entry point or root layout, and global styles. Keep the existing compatible toolchain, adapter, and package manager. Do not add a second lockfile.

In a Bun workspace, `bun pm ls` inspects installed versions and `bun info @sveltejs/kit@3.7.0 peerDependencies` reads exact published metadata without updating dependencies. Compare that metadata with the consuming app's manifest and lockfile; do not force conflicting peers. If an install hook needs changes outside scope, report the prerequisite instead of proceeding or masking the failure.

Using DatePicker with `parseDate` and the `DateValue` type from `@skeletonlabs/skeleton-svelte` needs no separate date dependency. Only if your workspace imports values or types from `@internationalized/date` itself, as the [themed Calendar example](../examples/ThemedCalendar.svelte) does, add it directly:

```sh
bun add --exact @internationalized/date@3.12.4
```

Do not upgrade Svelte or Kit implicitly. A Kit version below the supported floor needs a separately scoped [framework migration](migration.md) before applying the Kit-specific configuration below. Check existing install hooks before adding packages. If `prepare` runs Kit sync unconditionally, move that step out of the hook for a production-only install: run `bun --bun svelte-kit sync` explicitly after installing dev dependencies and before checking. Keep unrelated required hooks. Do not use a fallback that hides sync failure.

## Greenfield standalone Svelte

With Bun `1.5.0`, create a minimal Vite app without Kit, a widget library, or a styling stack:

```sh
mkdir my-svelte-app
cd my-svelte-app
printf '%s\n' '{"private":true,"type":"module","packageManager":"bun@1.5.0"}' > package.json
bun add --dev --exact svelte@5.63.0 vite@8.4.6 @sveltejs/vite-plugin-svelte@7.4.0
mkdir -p src
```

Create `vite.config.mjs`:

```js
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [svelte()] });
```

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Shipping help</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

Create `src/main.js`:

```js
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, { target: document.getElementById('app') });
```

Use the native component in [First interactive check](#first-interactive-check) as `src/App.svelte`, then start Vite:

```sh
bun --bun vite dev
```

Run `bun --bun vite build` to produce the standalone client bundle. Commit `bun.lock`. See [Vite's project entry documentation](https://vite.dev/guide/).

For a standalone app that already owns an SSR entry, use `hydrate` on server-rendered markup rather than calling `mount` on it. [Svelte 5.59.1](https://github.com/sveltejs/svelte/releases/tag/svelte@5.59.1) aligned the `mount` and `hydrate` type parameters so a union of the two is callable in a shared entry point. The current baseline includes that alignment; Kit still owns its own hydration.

## Greenfield SvelteKit

Use Kit only when the app needs Kit features. Generate a minimal TypeScript app without installing scaffold versions:

```sh
bunx --bun sv@1.12.1 create --template minimal --types ts --no-add-ons --no-install my-kit-app
cd my-kit-app
```

For JavaScript, use `--no-types` instead of `--types ts`. Before the first install, delete `@sveltejs/adapter-auto` from `devDependencies` and remove any generated `scripts.prepare` that invokes `svelte-kit sync` from `package.json`. Set `"packageManager": "bun@1.5.0"`, keeping `"type": "module"` and the other scripts. Apply the TypeScript (or JavaScript) and Vite configuration below (`vite.config.js` for JavaScript), and remove any obsolete `svelte.config.*`.

For a new app deploying to Bun, install the Kit baseline with the official `@sveltejs/adapter-bun` package in the application workspace:

```sh
bun add --dev --exact svelte@5.63.0 @sveltejs/kit@3.7.0 vite@8.4.6 @sveltejs/vite-plugin-svelte@7.4.0 typescript@6.0.3 svelte-check@4.8.2 @sveltejs/adapter-bun@1.0.4
```

In an app without TypeScript tooling, omit `typescript` and `svelte-check`. If production does not run on Bun, substitute the target-specific adapter in both the install command and the Vite config, and use that target's build and deployment instructions. Using Bun to install dependencies does not require using it in production. Keep any compatible explicit adapter in an existing app; don't switch it as part of UI setup. Inspect remaining scaffold dependencies for incompatible peers and commit `bun.lock`.

Use the native component in [First interactive check](#first-interactive-check) as `src/routes/+page.svelte`. In the Bun app, generate Kit types explicitly after installing dev dependencies and before checking. Repeat sync before checks in a fresh checkout or after changes that affect generated types. Skip only the `svelte-check` command if you omitted the checker:

```sh
bun --bun svelte-kit sync
bun --bun svelte-check --tsconfig ./tsconfig.json --fail-on-warnings
bun run --bun dev
```

Kit owns hydration; do not add a manual mount entry.

### Build and run the production Bun server

With the official adapter configured, build using Bun itself: the adapter calls Bun's build API, so `--bun` must override Vite's Node shebang. Run the generated server, not `vite preview`:

```sh
bun run --bun build
HOST=127.0.0.1 PORT=4000 ORIGIN=http://127.0.0.1:4000 bun ./build
```

Open `http://127.0.0.1:4000`. On plain HTTP, set `ORIGIN` to the exact scheme, host and port used by the browser. Without a configured origin, the adapter assumes HTTPS by default; a mismatch can cause Kit to reject native form POSTs as cross-origin. Exercise the [form recipe](sveltekit.md#native-form-actions-with-progressive-enhancement) against this server with JavaScript disabled as well as enabled. In deployment, use the actual public origin, which may differ from the listener behind a proxy.

Deploy the `build` directory, the app's `package.json`, and any production dependencies. To install only production dependencies in the deployment directory, copy `bun.lock` alongside the manifest and run `bun install --production --frozen-lockfile`. An unconditional `prepare` that runs `svelte-kit sync` is incompatible with this install: Kit is a dev dependency and its executable is absent. Run sync in development or CI after installing dev dependencies, not at deploy time. Do not skip trusted lifecycles to work around the app's hook. See the [official Bun adapter guide](https://svelte.dev/docs/kit/adapter-bun/llms.txt) for deployment and trusted proxy settings.

## First interactive check

Use this component unchanged in either scaffold; it requires no extra package or CSS:

```svelte
<h1>Shipping help</h1>

<details>
  <summary>When will my order arrive?</summary>
  <p>Standard delivery takes three to five business days.</p>
</details>

<details>
  <summary>Where can I track my order?</summary>
  <p>Use the tracking link in your shipping confirmation email.</p>
</details>
```

Tab to a summary and press Enter or Space. The browser toggles its content without JavaScript. Keep native disclosure when independent toggling is all you need; replace this page component with the managed example below only when its behavior fits.

### Opt in to a Skeleton accordion

Set up [Tailwind and Skeleton core](#global-css-and-dependency-scanning), activate the theme, and follow [Add styled Skeleton components](skeleton.md#add-styled-skeleton-components) for the exact package install and framework CSS import. Replace the native component with:

```svelte
<script>
  import { Accordion } from '@skeletonlabs/skeleton-svelte';
</script>

<h1>Shipping help</h1>

<Accordion collapsible>
  <Accordion.Item value="delivery">
    <h2><Accordion.ItemTrigger>When will my order arrive?</Accordion.ItemTrigger></h2>
    <Accordion.ItemContent>Standard delivery takes three to five business days.</Accordion.ItemContent>
  </Accordion.Item>
  <Accordion.Item value="tracking">
    <h2><Accordion.ItemTrigger>Where can I track my order?</Accordion.ItemTrigger></h2>
    <Accordion.ItemContent>Use the tracking link in your shipping confirmation email.</Accordion.ItemContent>
  </Accordion.Item>
</Accordion>
```

Tab to the first trigger and press Enter or Space. Its content and expanded state should change together. Use Down Arrow to move focus to the second trigger, then open it; the first section should close. Press Enter or Space again to close the second section. See the [example mounting guide](../examples/README.md).

## Lucide when icons are useful

```sh
bun add --exact @lucide/svelte@1.96.0
```

Lucide supplies inline SVG, not interaction, and needs no CSS import or browser initializer. See [Lucide](lucide.md) for imports, accessible use, and the separately optional [Lab pattern](lucide-patterns.md#custom-icon-data-and-lab). For route lists and layout context, see [SvelteKit integration](sveltekit.md#lucide-rendering-and-subtree-scope).

## Kit configuration

Merge these changes into an existing supported Kit app; preserve unrelated plugins, CSS, layouts, deployment settings and supported compiler options. See [SvelteKit integration](sveltekit.md) for route behavior and migration boundaries.

### TypeScript configuration

The application's root `tsconfig.json` (or `jsconfig.json` for JavaScript) must extend `$app/tsconfig`, not `./.svelte-kit/tsconfig.json`. The old generated `.svelte-kit/tsconfig.json` is obsolete; do not try to restore it by rerunning sync. Kit's new base configuration does not supply `include` or `exclude`, so set them explicitly. Use this complete minimal configuration:

`tsconfig.json`:

```json
{
  "extends": "$app/tsconfig",
  "include": ["src", "test", "*"],
  "exclude": ["src/service-worker"]
}
```

For an existing project, merge these fields into its configuration rather than replacing the file: preserve application `compilerOptions` and other supported settings, retain additional source and test paths in `include`, and retain existing exclusions alongside `src/service-worker`. `$app/tsconfig` supplies essential `isolatedModules` and `verbatimModuleSyntax` options; do not disable them when merging. If the project has a TypeScript service worker, give it a separate `src/service-worker/tsconfig.json` extending `$app/tsconfig/service-worker`, as described in the same migration guide.

Sources: [Kit 3 `$app/tsconfig` migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3#$app-tsconfig), [exact 3.7.0 tsconfig generator](https://unpkg.com/@sveltejs/kit@3.7.0/src/core/sync/write_tsconfig/index.js).

### Vite integration

Kit `>=3.1.0` no longer supports `svelte.config.js`. Move its `kit` options to the object passed to `sveltekit()`; put `preprocess`, `compilerOptions`, and other supported Svelte options alongside them. Preserve an existing deployment adapter, review removed or renamed options, then remove the obsolete configuration file. This greenfield configuration targets Bun and does not include a CSS processor:

`vite.config.ts`:

```ts
import adapter from '@sveltejs/adapter-bun';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter() })]
});
```

If existing components require `vitePreprocess()`, keep its import from `@sveltejs/vite-plugin-svelte` and pass `preprocess: vitePreprocess()` to `sveltekit(...)`. Migrate Kit 3 module imports as described below; moving configuration alone is insufficient.

Sources: [Kit 3 configuration migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3#Configuration), [exact Kit 3.7.0 declarations](https://unpkg.com/@sveltejs/kit@3.7.0/types/index.d.ts).

### Kit 3 package imports and environment

`$lib` is no longer generated. Merge this public package subpath-import mapping into the **application's** `package.json`, preserving its other fields and existing import mappings:

```json
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

Replace every `$lib/...` import and re-export with `#lib/...`, including in wrappers, tests, and shared helpers. Include the actual filename extension: `src/lib/components/ProfileCard.svelte` becomes `#lib/components/ProfileCard.svelte`; `src/lib/utils.ts` becomes `#lib/utils.ts` (or `.js` for a JavaScript file). The mapping does not create files or infer directory indexes. If callers import bare `$lib`, also map `"#lib": "./src/lib/index.ts"` (or `.js`) to the real barrel file and migrate those callers to `#lib`. Remove obsolete `files.lib` and `$lib` alias overrides; for a custom library directory, point the package mapping at that directory instead. Do not add a `$lib` compatibility alias.

Use `$app/env` instead of `$app/environment`. The [compatibility module shipped in Kit 3.7.0](https://unpkg.com/@sveltejs/kit@3.7.0/src/runtime/app/environment/index.js) still re-exports `$app/env` and warns in development. The public `browser`, `building`, `dev`, and `version` exports remain available:

```ts
import { browser, building, dev, version } from '$app/env';
```

`$app/stores` is removed: migrate to read-only rune-reactive `$app/state`, not `$page`/`subscribe`/`set`. For environment configuration, export `variables = defineEnvVars({...})` from `src/env.ts`/`.js`, importing `defineEnvVars` from `@sveltejs/kit/env`; public/static default false. Runtime values are read at startup, not per request; without a schema values must exist but may be empty. Keep private values out of browser imports; public values are deliberately exposed. Sources: [Kit 3 import migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3), [environment variables](https://svelte.dev/docs/kit/environment-variables), [exact 3.7.0 declarations](https://unpkg.com/@sveltejs/kit@3.7.0/types/index.d.ts).

## Global CSS and dependency scanning

For a new design system on Tailwind, use this section to set up Tailwind and Skeleton core. If the visual system uses plain CSS, skip the packages and [load your stylesheet](#load-the-stylesheet-and-activate-an-optional-theme) directly. To use Tailwind on Vite:

```sh
bun add --dev --exact tailwindcss@4.3.5 @tailwindcss/vite@4.3.5
```

Import `tailwindcss` from `@tailwindcss/vite` in `vite.config.*` and prepend `tailwindcss()` to the existing plugin list: `[tailwindcss(), svelte()]` for standalone Vite or `[tailwindcss(), sveltekit({ adapter: adapter() })]` for the greenfield Kit configuration above. Do not also process Tailwind through PostCSS; retain unrelated transforms.

For Tailwind alone, `src/app.css` needs only `@import 'tailwindcss';`. To use Skeleton themes, tokens, and utility classes, also install the CSS core:

```sh
bun add --dev --exact @skeletonlabs/skeleton@5.0.7
```

Then use:

```css
@import 'tailwindcss';
@import '@skeletonlabs/skeleton';
@import '@skeletonlabs/skeleton/themes/cerberus';
```

Core includes presets. Neither `/optional/presets` nor `/styles/skeleton.css` is a [5.0.7 core export](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/package.json); use the [migration guide](skeleton-migration.md#remove-tailwind-3-assumptions) to retire historical imports and plugin configuration. If using Skeleton Svelte widgets, add `@import '@skeletonlabs/skeleton-svelte';` between core and the theme as shown in [Add styled Skeleton components](skeleton.md#add-styled-skeleton-components). This imports the component styles; do not add a manual Skeleton `dist` scan.

Cerberus is a starting point, not the product's visual brief. [Calibrate the theme](styling.md#theme-registration-and-activation) against real content, states, and both color schemes before adopting it.

When using Skeleton's styled native form utilities, install their form reset:

```sh
bun add --dev --exact @tailwindcss/forms@0.5.11
```

Add `@plugin '@tailwindcss/forms';` after **all** imports, including custom themes, and before any application `@source`, variants, or style rules. Native forms and Kit enhancement do not otherwise require this plugin.

Tailwind's default scan starts from the working directory and skips ignored files, `node_modules`, and CSS. Use complete literal classes; Tailwind scans source text, not evaluated expressions. For a monorepo with `apps/web/src/app.css` and shared components in `packages/ui/src`, set the app scan base explicitly and register the shared files:

```css
@import 'tailwindcss' source('../');
@import '@skeletonlabs/skeleton';
@import '@skeletonlabs/skeleton/themes/cerberus';

@source '../../../packages/ui/src';
```

`source('../')` scans all of `apps/web`, not just `apps/web/src`. Both paths are relative to the stylesheet, not `vite.config.*`. Register each additional shared UI source outside the app scan. Just Tailwind? Omit the Skeleton imports. See [Tailwind Vite installation](https://tailwindcss.com/docs/installation/using-vite), [source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files), and [styling and themes](styling.md).

If the first build picks up shared classes but edits do not, check that a new literal class in the registered path generates CSS during development. [Tailwind 4.3.4](https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.4) fixed watching explicitly registered symlinks whose real paths are not scanned and automatic detection of `.gitignore` negations; the 4.3.5 baseline includes those fixes. Do not register the real path a second time to work around the fixed watch bug. [Tailwind 4.3.5](https://github.com/tailwindlabs/tailwindcss/releases/tag/v4.3.5) also fixes changed and new file detection on the Oxide WASM fallback; do not install that internal fallback package directly.

### Load the stylesheet and activate an optional theme

In standalone Vite, add `import './app.css';` to `src/main.js`. In Kit, add the import once in the root layout. Merge it into the existing layout rather than replacing its children, providers or shell:

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import '../app.css';
  let { children } = $props();
</script>

{@render children()}
```

If using the Cerberus theme, set `data-theme="cerberus"` on the existing `<html>` in `index.html` (standalone Vite) or `src/app.html` (Kit). Match the attribute to the imported theme; when upgrading, [move the active preference and remove the stale body attribute](skeleton-migration.md#convert-v4-themes-and-utilities). Preserve the rest of [Kit's template](https://svelte.dev/docs/kit/project-structure#Project-files-src), including placeholders, the body wrapper, `lang`, preload attributes, metadata, asset paths, and CSP. See [styling](styling.md) for light/dark mode, contrast and SSR.

## Targeted diagnosis

| Symptom | Inspect |
| --- | --- |
| Skeleton trigger renders but does not respond | Confirm client JS has started and the parts use the published anatomy. For example, place `Accordion.ItemTrigger` inside `Accordion.Item` under `<Accordion>`. A custom `element` snippet must spread the supplied attributes onto the actual button. Check focus and disabled state separately. |
| A controlled Skeleton widget does not update | Check the installed prop and callback types. For Accordion, pass `value` as a `string[]` and update it in `onValueChange={(details) => (value = details.value)}`. |
| Application Tailwind classes are missing | Check Vite processing, complete literal class strings, and shared `@source` paths. |
| Utilities work but theme colors do not | Check Skeleton core/theme imports, the matching root `data-theme`, and computed `color-scheme`. |
| A compatible Skeleton widget works but its internal styles are missing | Check the [framework CSS import](skeleton.md#add-styled-skeleton-components) and root stylesheet loading, not a manual Skeleton dependency scan. |
| SSR and client disagree or controls never hydrate | Check the first render's open/selected values, IDs, browser-only APIs, and invalid HTML nesting. In Kit also check the template placeholders. Do not disable SSR to cover a mismatch. |
| Package or prop error | Check the workspace lockfile, peer resolution, and installed public declarations. See [sources](sources.md). |
| Kit reports obsolete config, aliases or missing `.svelte-kit/tsconfig.json` | Migrate the Kit configuration and imports above. |

For a Bun-managed Kit setup, run `bun --bun svelte-kit sync` after installing dev dependencies and before checking. Run existing check and build scripts with `bun run --bun check` (if defined) and `bun run --bun build`; `--bun` runs executables with Node shebangs under Bun. A successful build does not establish keyboard, focus, form, or hydration behavior. Use the [example mounting guide](../examples/README.md) to exercise the relevant controls and the [SvelteKit form recipe](sveltekit.md#native-form-actions-with-progressive-enhancement) for a native/enhanced submission comparison.
