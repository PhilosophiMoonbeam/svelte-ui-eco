# Build with Skeleton core and styled Svelte components

Skeleton provides a CSS-only Tailwind design system (`@skeletonlabs/skeleton`) and a separate package of styled Svelte components (`@skeletonlabs/skeleton-svelte`). This reference targets **5.0.7** of both packages; the Svelte package uses Zag **1.49.0** for managed interaction.

## Choose a foundation and widget owner

- **New product without a design system:** if Tailwind is acceptable, start with Tailwind 4 and Skeleton core; calibrate the theme to the [visual brief](design.md). Use native markup where sufficient and add Skeleton's styled components for managed widgets whose anatomy and behavior fit.
- **Existing app:** keep its working visual system and compatible widgets. In a Skeleton app, retain themes and providers unless a requirement warrants a change.
- **Interaction ownership:** give each managed widget one root or its matching provider. Let it handle keyboard input, focus, and dismissal; keep validation, persistence, and navigation policy in the app. Preserve generated attributes and handlers when changing a widget's markup.

Start with the [component decision guide](components.md) or [plan a complete workflow](architecture.md). Use the [runtime inventory](#runtime-inventory) to find an export, the [composition contracts](#composition-contracts) to customize one, or the [eight recipes](skeleton-recipes.md) for complete components.

## Add styled Skeleton components

For a Bun-managed app already using [Tailwind and Skeleton core](setup.md#global-css-and-dependency-scanning), add only the styled component package when the first widget needs it:

```sh
bun add --exact @skeletonlabs/skeleton-svelte@5.0.7
```

If core is absent, follow the linked setup first. At 5.0.7, [core](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/package.json) requires Tailwind `^4`, and the [Svelte component package](https://registry.npmjs.org/@skeletonlabs%2Fskeleton-svelte/5.0.7) requires Svelte `^5.40.0`.

Use the existing [Tailwind/Vite configuration](setup.md#global-css-and-dependency-scanning). In the global stylesheet, load the component CSS after core and before the chosen theme. Import each stylesheet once. Set `data-theme` to the imported theme's name; put it on `<html>` when default body portals should inherit it. Importing the framework stylesheet replaces the old manual Skeleton `dist` scan; continue registering any shared app source outside Tailwind's automatic scan.

```css
@import 'tailwindcss';
@import '@skeletonlabs/skeleton';
@import '@skeletonlabs/skeleton-svelte';
@import '@skeletonlabs/skeleton/themes/cerberus';
```

**Core only** supplies framework-agnostic Tailwind tokens, themes, presets, and classes for semantic HTML; it adds no validation, persistence, focus management, or dismissal. See the [local native class guide](styling.md#optional-skeleton-classes-for-native-markup), including [native dialog and disclosure](styling.md#native-dialogs-disclosures-and-decorative-geometry), and upstream [Badges](https://www.skeleton.dev/docs/svelte/tailwind-components/badges.md), [Chips](https://www.skeleton.dev/docs/svelte/tailwind-components/chips.md), and [Placeholders](https://www.skeleton.dev/docs/svelte/tailwind-components/placeholders.md). Add the forms plugin only if using Skeleton's documented styled native form classes.

**Framework package** supplies Svelte roots, anatomy, factories, and their stylesheet. Native controls remain the simpler choice when their behavior is enough. Include the relevant hidden-input anatomy when a Skeleton widget must submit through a native form. Neither layer handles application data or guarantees accessible names, content, contrast, and integration.

## Runtime inventory

These are the 31 component roots exported by [`@skeletonlabs/skeleton-svelte@5.0.7`](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.js). Linear and circular progress share `Progress`, and structural helpers like `Portal` count as components. Root names link to upstream Svelte docs; the second column points to local examples or decisions. Anatomy is representative, not exhaustive. Check installed types if current docs differ.

### Layout, navigation, and disclosure

| Root | Purpose and representative anatomy |
| --- | --- |
| [`AppBar`](https://www.skeleton.dev/docs/svelte/framework-components/app-bar.md) | Header: `.Toolbar`, `.Lead`, `.Headline`, `.Trail`. In [ReleaseWorkroom](../examples/ReleaseWorkroom.svelte), `.Trail` is the `nav`, not a wrapper for a second one. |
| [`Navigation`](https://www.skeleton.dev/docs/svelte/framework-components/navigation.md) | Shell: `.Header`, `.Content`, `.Group`, `.Label`, `.Menu`, `.Trigger`, `.TriggerAnchor`, `.TriggerText`, `.Footer`. Use `.TriggerAnchor` with `href` for destinations; derive `aria-current` from the route. Compare a [native rail](design.md#responsive-page-shell). |
| [`Tabs`](https://www.skeleton.dev/docs/svelte/framework-components/tabs.md) | [Local panels](skeleton-recipes.md#tabs-controlled-local-panels): `.List`, `.Trigger`, `.Indicator`, `.Content` with matching values. Programmatic selection does not navigate an anchor. |
| [`Accordion`](https://www.skeleton.dev/docs/svelte/framework-components/accordion.md) | [Disclosure group](skeleton-recipes.md#accordion-collapsible-faq): `.Item`, `.ItemTrigger`, `.ItemIndicator`, `.ItemContent`. Wrap triggers in actual headings. |
| [`Collapsible`](https://www.skeleton.dev/docs/svelte/framework-components/collapsible.md) | Single managed disclosure: `.Trigger`, `.Indicator`, `.Content`. Use `open` and `onOpenChange(e)` → `e.open`, or keep [native details](styling.md#native-dialogs-disclosures-and-decorative-geometry) when sufficient. |
| [`Pagination`](https://www.skeleton.dev/docs/svelte/framework-components/pagination.md) | Count-based paging: `.FirstTrigger`, `.PrevTrigger`, `.Item`, `.Ellipsis`, `.NextTrigger`, `.LastTrigger`, `.Context`. The app slices or fetches rows; [choose the correct button/link anatomy](skeleton-recipes.md#pagination-controlled-local-table). |
| [`Steps`](https://www.skeleton.dev/docs/svelte/framework-components/steps.md) | [Draft and review](architecture.md#worked-slice-releaseworkroom): `.List`, `.Item`, `.Trigger`, `.Indicator`, `.Separator`, `.Content`, `.PrevTrigger`, `.NextTrigger`. `aria-current="step"` is on the trigger. `linear` blocks trigger jumps; supply `isStepValid` and `onStepInvalid` for forward validation. |
| [`Carousel`](https://www.skeleton.dev/docs/svelte/framework-components/carousel.md) | Slides: `.ItemGroup`, `.Item`, `.Control`, `.PrevTrigger`, `.NextTrigger`, `.IndicatorGroup`, `.Indicator`, `.AutoplayTrigger`, `.ProgressText`. Prefer user-controlled movement; keep pause and [reduced motion](accessibility.md#contrast-motion-and-scale) available for autoplay. |
| [`TreeView`](https://www.skeleton.dev/docs/svelte/framework-components/tree-view.md) | Hierarchy with managed traversal: `.Tree`, `.Label`, `.NodeProvider`, `.Branch`, `.BranchControl`, `.BranchText`, `.BranchIndicator`, `.BranchContent`, `.Item`. Build `createTreeViewCollection` with stable node values; prefer nested lists for simple links. |
| [`Marquee`](https://www.skeleton.dev/docs/svelte/framework-components/marquee.md) | Continuous content: `.Viewport`, `.Content` with `index`, `.Edge` with `side`, `.Context`; render copies from `api().contentCount`. `autoFill` and `pauseOnInteraction` are supported. Provide static access, pause, and [reduced motion](accessibility.md#contrast-motion-and-scale). |

### Input and selection

| Root | Purpose and representative anatomy |
| --- | --- |
| [`Switch`](https://www.skeleton.dev/docs/svelte/framework-components/switch.md) | [Boolean setting](skeleton-recipes.md#switch-and-native-inputs-one-state-model-two-apis): `.Control` → `.Thumb`, `.Label`, `.HiddenInput`. The root is a label; the generated checkbox submits only when checked and enabled. |
| [`SegmentedControl`](https://www.skeleton.dev/docs/svelte/framework-components/segmented-control.md) | [Single choice](../examples/PreferenceControls.svelte): `.Label`, `.Control`, `.Indicator`, `.Item`, `.ItemText`, `.ItemHiddenInput`. Set a stable root `name` for the generated radios. |
| [`ToggleGroup`](https://www.skeleton.dev/docs/svelte/framework-components/toggle-group.md) | [Tool modes](../examples/PreferenceControls.svelte): `.Item` buttons, `value: string[]`; set `multiple` for independent toggles. No generated form input. |
| [`Slider`](https://www.skeleton.dev/docs/svelte/framework-components/slider.md) | [Numeric interval](../examples/PreferenceControls.svelte): `.Label`, `.ValueText`, `.Control`, `.Track`, `.Range`, `.Thumb`, `.HiddenInput`. Give each indexed thumb a distinct accessible name and nest its input inside it. |
| [`RatingGroup`](https://www.skeleton.dev/docs/svelte/framework-components/rating-group.md) | [Score](../examples/PreferenceControls.svelte): `.Label`, `.Control`, `.Item`, `.HiddenInput`. Item indices start at 1. Report the committed value, not the hover preview. |
| [`TagsInput`](https://www.skeleton.dev/docs/svelte/framework-components/tags-input.md) | Editable tokens: `.Label`, `.Control`, `.Input`, `.Item`, `.ItemPreview`, `.ItemText`, `.ItemInput`, `.ItemDeleteTrigger`, `.ClearTrigger`. `.HiddenInput` submits a single string; [check the form contract](recipes.md#submit-and-reset-a-real-form) if the server needs repeated fields. |
| [`FileUpload`](https://www.skeleton.dev/docs/svelte/framework-components/file-upload.md) | File selection: `.Label`, `.Dropzone`, `.Trigger`, `.HiddenInput`, `.ItemGroup`, `.Item`, `.ItemName`, `.ItemSizeText`, `.ItemDeleteTrigger`, `.ClearTrigger`. Provide a non-drag trigger. The app handles multipart submission and server checks. |
| [`Combobox`](https://www.skeleton.dev/docs/svelte/framework-components/combobox.md) | [Searchable selection](skeleton-recipes.md#combobox-searchable-local-selection): `.Label`, `.Control`, `.Input`, `.Trigger`, `.ClearTrigger`, `.Positioner`, `.Content`, `.Item`, `.ItemText`, `.ItemIndicator`; `useListCollection`. The app [filters results](recipes.md#own-async-filtering-independently-from-selection) separately from the selected ID. |
| [`Listbox`](https://www.skeleton.dev/docs/svelte/framework-components/listbox.md) | Persistent options: `.Label`, `.Input`, `.Content`, `.ItemGroup`, `.ItemGroupLabel`, `.Item`, `.ItemText`, `.ItemIndicator`. Choose `single`, `multiple`, or `extended` selection. Keep highlighted and selected keys distinct; submit selected keys explicitly. |
| [`DatePicker`](https://www.skeleton.dev/docs/svelte/framework-components/date-picker.md) | [Inline calendar](../examples/ThemedCalendar.svelte) or [popup range](../examples/ScheduleWindow.svelte): `.Label`, `.Control`, `.Input`, `.Trigger`, `.Positioner`, `.Content`, `.View`, `.ViewControl`, `.PrevTrigger`, `.ViewTrigger`, `.NextTrigger`, `.Table`. Label range endpoints separately; see [range handling](recipes.md#keep-date-picker-focus-with-its-own-calendar). |

### Display, floating content, and feedback

| Root | Purpose and representative anatomy |
| --- | --- |
| [`Avatar`](https://www.skeleton.dev/docs/svelte/framework-components/avatar.md) | `.Image`, `.Fallback`. Avoid announcing initials in addition to an adjacent name, as in [ReleaseSummary](../examples/ReleaseSummary.svelte). |
| `Progress` | [Linear](https://www.skeleton.dev/docs/svelte/framework-components/progress-linear.md): `.Label`, `.ValueText`, `.Track`, `.Range`; [circular](https://www.skeleton.dev/docs/svelte/framework-components/progress-circular.md): `.Circle`, `.CircleTrack`, `.CircleRange`. Name the progressbar on `.Track` or `.Circle`. Use [real counts](../examples/ReleaseSummary.svelte) or `value={null}` when unknown. |
| [`QrCode`](https://www.skeleton.dev/docs/svelte/framework-components/qr-code.md) | Scannable output: `.Frame`, `.Pattern`, `.Overlay`, `.DownloadTrigger`, `.Context`, `.Provider`; `useQrCode`. Provide a readable link or text alternative and test the rendered code after styling. |
| [`Tooltip`](https://www.skeleton.dev/docs/svelte/framework-components/tooltip.md) | [Supplemental help](skeleton-recipes.md#floating-help-tooltip): `.Trigger`, `.Positioner`, `.Content`, optional `.Arrow`, `.ArrowTip`. Name the trigger independently and keep controls out of the tooltip. |
| [`Popover`](https://www.skeleton.dev/docs/svelte/framework-components/popover.md) | [Contextual editing](../examples/WorkspaceOverlays.svelte): `.Trigger`, `.Positioner`, `.Content`, `.Title`, `.Description`, `.CloseTrigger`, `.Arrow`, `.ArrowTip`. Nonmodal by default. `portalled` controls tab routing; use `Portal` for DOM placement. |
| [`Dialog`](https://www.skeleton.dev/docs/svelte/framework-components/dialog.md) | [Modal or styled drawer](skeleton-recipes.md#dialog-strategy-dialog-including-drawer-styling): `.Trigger`, `.Backdrop`, `.Positioner`, `.Content`, `.Title`, `.Description`, `.CloseTrigger`. Preserve default modal focus behavior and keep a visible close action. |
| [`Menu`](https://www.skeleton.dev/docs/svelte/framework-components/menu.md) | [Shared action menu](../examples/WorkspaceOverlays.svelte): `.Trigger`, `.ContextTrigger`, `.Positioner`, `.Content`, `.Item`, `.OptionItem`, `.TriggerItem`, `.ItemText`, `.ItemIndicator`, `.ItemGroup`, `.Separator`. Choose a visible `finalFocusEl` for context invocation. Preserve modified link activation; don't navigate twice from `onSelect`. |
| [`FloatingPanel`](https://www.skeleton.dev/docs/svelte/framework-components/floating-panel.md) | Movable/resizable window: `.Trigger`, `.Positioner`, `.Content`, `.Header`, `.Title`, `.DragTrigger`, `.Control`, `.StageTrigger`, `.CloseTrigger`, `.Body`, `.ResizeTrigger`. Use `z-index: var(--z-index)` on the positioner; plan small-screen fit and [non-drag alternatives](accessibility.md#focus-visibility-and-drag-alternatives). |
| [`Toast`](https://www.skeleton.dev/docs/svelte/framework-components/toast.md) | [Transient notices](skeleton-recipes.md#toast-strategy-create-a-store-and-mount-a-renderer): `.Group` hands a toast record to its children snippet; `<Toast {toast}>`, `.Message`, `.Title`, `.Description`, `.ActionTrigger`, `.CloseTrigger`; `createToaster`. Keep essential results inline. |
| [`Portal`](https://www.skeleton.dev/docs/svelte/framework-components/portal.md) | Places floating anatomy in the body or a [locally themed target](../examples/ThemePreview.svelte). Supports `target` and `disabled`; see [composition](#composition-contracts). |
| [`LocaleProvider`](https://www.skeleton.dev/docs/svelte/framework-components/locale-provider.md) | `<LocaleProvider locale="en-US">` and `.Context` provide locale and derived direction without a DOM wrapper. The app still owns translations and [document and portal direction](design.md#compose-from-narrow-to-wide). |

There is no `Drawer`, `Stepper`, `Select`, `Checkbox`, `Radio`, `Alert`, `Clipboard`, `PinInput`, or `TimePicker` root in 5.0.7. Do not infer exports from another major or from Zag. See [native alternatives](components.md#form-values-and-measurements) and [composite command patterns](components.md#navigation-disclosure-and-commands).

## Composition contracts

1. **Anatomy and state.** Import callable roots (`<Tabs>`, not `<Tabs.Root>`); keep named parts under the same root and match trigger/content values. Use props for controlled state and read callback details directly, not through `event.detail`. Accordion uses `value: string[]` and `onValueChange(e)` → `e.value`, not `open`/`onOpenChange`. Switch uses `checked` and `onCheckedChange(e)` → `e.checked`. Verify defaults per root and do not assume bindability. Native inputs still use ordinary Svelte bindings.

   **Tabs:** `value` is `string | null`: `null` means no selected tab. If you allow clearing, account for `null` in state and rendering. The [pinned callback declaration](https://unpkg.com/@zag-js/tabs@1.49.0/dist/tabs.types.d.ts) types `onValueChange(e)` → `e.value` as `string`, narrower than the nullable state used by the [machine's clear path](https://unpkg.com/@zag-js/tabs@1.49.0/dist/tabs.machine.js).

   **DatePicker:** `value` and `onValueChange(e)` → `e.value` are typed `DateValue[]`, even in single mode. Use `[]` for no selection or `[parseDate('2027-01-13')]` for one day. Import [`parseDate` and type `DateValue`](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/components/date-picker/index.d.ts) from `@skeletonlabs/skeleton-svelte`. In range mode check each endpoint rather than relying on array length.

2. **Snippets and transitions.** `element(attributes)` overrides the concrete tag; spread all supplied attributes on the real semantic element to preserve IDs, roles, hidden state, and handlers. Ordinary children do not receive a machine API; use `.Context` with `children(api)` and call `api()` for current state. `Toast.Group` instead passes a toast record. Accordion content stays mounted but hidden unless you deliberately replace it: an `element` snippet can render `<div {...attributes} transition:slide={{ duration }}>…</div>` inside `{#if !attributes.hidden}`, unmounting after exit. Keep duration zero until mounted, subscribe to `prefers-reduced-motion` on the client, and clean up the listener; CSS alone cannot set a Svelte transition duration.
3. **Portals, themes, and SSR.** Wrap the actual floating positioner/backdrop as appropriate. `Portal` defaults to `document.body` in the browser, carries Svelte context, and does not carry DOM-derived theme, scheme, or scoped ancestor selectors. Put theme/scheme on `<html>` or choose a `target` within the correct scope. `disabled` renders inline; the default portal also renders inline on the server without a browser target. Its client effect mounts into the target. Start closed with stable initial state; use `$props.id()` for custom associations and read browser-only targets after mount. Preserve generated styles/attributes and verify Escape, outside clicks, focus return, and layer order in the actual layout, especially with nested overlays.
4. **Providers.** Factories such as `useTooltip` and `useTabs` return getters. Pass a stable ID from `$props.id()` and a reactive props getter for controlled state; pass the returned getter as `.Provider`'s `value`, not its result. Call it for imperatives (`tooltip().setOpen(true)`). Own machines and stores per component or layout instance, not a mutable server-module singleton. A provider replaces its matching root; a `Toast.Group` renderer and its store use a different contract.
5. **Class and state.** Style real anatomy via `class` and documented attributes, e.g. `data-selected:…` on `Tabs.Trigger` and `data-[state=checked]:…` on `Switch.Control`. Keep focus indicators. Dialog and Tooltip roots are context wrappers, not arbitrary-attribute DOM elements; place classes on their triggers, content, or positioners. Do not copy removed per-part style props.
6. **Icon triggers.** Use a decorative Lucide SVG as a direct child of the actual button, either as ordinary trigger children or inside a replacement button that receives all `element` attributes. Never nest a button. Pass `type="button"` and the accessible name on the trigger; `aria-hidden="true"` and `focusable="false"` belong on the decorative icon. Do not rely on the tooltip for the name or gate Lucide rendering on mount: any readiness gate applies to the JavaScript interaction, not the SVG. See [Lucide semantics](lucide.md#accessible-icons-and-controls).

**File: `ProviderTooltip.svelte`** (same global setup as the [optional recipes](skeleton-recipes.md)):

```svelte
<script lang="ts">
  import { Portal, Tooltip, useTooltip } from '@skeletonlabs/skeleton-svelte';
  const id = $props.id();
  const tooltip = useTooltip(() => ({ id, openDelay: 200 }));
</script>

<Tooltip.Provider value={tooltip}>
  <Tooltip.Trigger type="button" class="btn preset-tonal-primary">
    {#snippet element(attributes)}
      <button {...attributes}>Keyboard help</button>
    {/snippet}
  </Tooltip.Trigger>
  <Portal>
    <Tooltip.Positioner class="z-50">
      <Tooltip.Content class="card preset-filled-surface-100-900 p-3 shadow-xl">
        Press Tab to move between controls.
      </Tooltip.Content>
    </Tooltip.Positioner>
  </Portal>
</Tooltip.Provider>
<p>Help is {tooltip().open ? 'open' : 'closed'}.</p>
```

Focus or hover the button and press Escape to check that the getter tracks the widget. The [upstream fundamentals](https://www.skeleton.dev/docs/svelte/get-started/fundamentals.md) cover the patterns; check exact installed declarations for names and callback details when a prose example drifts.

## Installed types and package boundaries

1. Read the app manifest, resolved lockfile, and installed package metadata through the workspace's dependency layout. The 5.0.7 component package exports only `.` with types, import, Svelte, and style conditions (`dist/index.d.ts`, `dist/index.js`, `dist/index.css`). No `/composed` subpath exists. Core exports `src/index.css` through its root, `themes/*`, and metadata; presets are already in core, not a separate import.
2. Follow `dist/index.d.ts` or `dist/index.js` → `components/<kebab-name>/index.d.ts` or `index.js` → `modules/anatomy.d.ts` for callable roots and named parts. Read `anatomy/*.svelte.d.ts` for required props, snippets, and bindable metadata. Internal file paths are for inspection, not application imports.
3. For concrete tags, attribute merging, getter/context behavior, lifecycle, and event forwarding, read `anatomy/*.svelte` and `modules/provider.svelte.js`. For inherited behavior, read the resolved `@zag-js/<primitive>` declarations and source. Zag **1.49.0** is a direct dependency of `@skeletonlabs/skeleton-svelte`, as is `@internationalized/date` **3.12.4**. Neither requires a separate app install unless app code imports it directly. Account for the wrapper's omitted or narrowed props. The public `useListCollection` helper returns `ListCollection<T, never>` in this release; inferred calls do not need rewriting.
4. For styles, inspect core `src/index.css` and its imports plus Svelte `dist/index.css`, which imports the CSS-only [`@skeletonlabs/skeleton-common@5.0.7`](https://unpkg.com/@skeletonlabs/skeleton-common@5.0.7/package.json) at the base layer. Common does not supply the widget runtime, and the app does not need to import it separately.

Other runtime exports: `useAccordion`, `useAvatar`, `useCarousel`, `useCollapsible`, `useCombobox`, `useDatePicker`, `useDialog`, `useFileUpload`, `useFloatingPanel`, `useListbox`, `useMarquee`, `useMenu`, `usePagination`, `usePopover`, `useProgress`, `useQrCode`, `useRatingGroup`, `useSegmentedControl`, `useSlider`, `useSteps`, `useSwitch`, `useTabs`, `useTagsInput`, `useToggleGroup`, `useTooltip`, `useTreeView`, `useListCollection`, `createToaster`, `createTreeViewCollection`, and `parseDate`. Prop interfaces are type-only exports.

Sources: [Svelte docs index](https://www.skeleton.dev/llms-svelte.txt), [5.0.7 public declarations](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/index.d.ts), [component export map](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/package.json), [exact Portal source](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/components/portal/anatomy/root.svelte), [core CSS](https://unpkg.com/@skeletonlabs/skeleton@5.0.7/src/index.css).

**Version notes:** The upstream 5.0.6-era catalog marked `Marquee`, `QrCode`, and `LocaleProvider` as beta. Those are documentation labels, not import conditions in 5.0.7. The Navigation rail gap and QrCode Firefox output fixes from [Common 5.0.3](https://github.com/skeletonlabs/skeleton/releases/tag/@skeletonlabs%2Fskeleton-common@5.0.3) and [5.0.4](https://github.com/skeletonlabs/skeleton/releases/tag/@skeletonlabs%2Fskeleton-common@5.0.4) are already included. For an upgrade, see the [Skeleton migration reference](skeleton-migration.md) and the upstream guide for the installed major, such as [v4 to v5](https://www.skeleton.dev/docs/svelte/get-started/migrate-from-v4.md).
