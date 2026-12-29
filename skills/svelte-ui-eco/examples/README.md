# Run the Svelte examples

Copy any of these independent Svelte components into an app. None requires SvelteKit, an icon package, or a server action. Forms and updates are local demonstrations, not persistence.

| Example | Use it for | Dependencies beyond Svelte |
| --- | --- | --- |
| [ResponsiveShell.svelte](ResponsiveShell.svelte) | Fieldnotes project browser with a responsive layout and native navigation | None |
| [NativeForm.svelte](NativeForm.svelte) | Local profile preview with native validation and recovery | None |
| [ReleaseWorkroom.svelte](ReleaseWorkroom.svelte) | Local handoff with named native fields, Switch, linear Steps, and a Dialog for manual copying | Skeleton stack + Forms |
| [WorkspaceOverlays.svelte](WorkspaceOverlays.svelte) | One Menu for visible and context actions, plus an editable nonmodal Popover | Skeleton stack + Forms |
| [ScheduleWindow.svelte](ScheduleWindow.svelte) | Popup DatePicker range with a native time interval that repeats daily | Skeleton stack + Forms |
| [PreferenceControls.svelte](PreferenceControls.svelte) | Native and managed preference controls with a local `FormData` review and reset. A labeled native priority selector provides the direct keyboard path; it shares its value with managed stars and is the only field named `priority`. | Skeleton stack + Forms |
| [ReleaseSummary.svelte](ReleaseSummary.svelte) | Themed release evidence with an avatar fallback, progress, meter, and semantic table | Skeleton stack |
| [ThemePreview.svelte](ThemePreview.svelte) | Local Cerberus and Nouveau themes, color schemes, and a same-scope portal | Skeleton stack; also import Nouveau CSS |
| [ThemedCalendar.svelte](ThemedCalendar.svelte) | Inline Northlight appointment calendar with unavailable dates | Skeleton stack + direct `@internationalized/date` 3.12.4 |

**Skeleton stack:** Tailwind 4.3.5 and both Skeleton packages at 5.0.7. **Forms:** `@tailwindcss/forms` 0.5.11 to render Skeleton's styled native fields as intended. `ScheduleWindow` imports its date API from Skeleton; only `ThemedCalendar` needs a direct date dependency.

## Install and mount

Use an existing Svelte 5 app or follow the [minimal standalone setup](../references/setup.md#greenfield-standalone-svelte). The reference version is Svelte **5.63.0**. For the first two examples, skip the CSS and package setup below.

For a Vite app without Tailwind or Skeleton, add the stack and register `tailwindcss()` from `@tailwindcss/vite` before the Svelte or SvelteKit plugin in Vite. Keep compatible dependencies already in the app.

```sh
bun add --dev --exact tailwindcss@4.3.5 @tailwindcss/vite@4.3.5
bun add --exact @skeletonlabs/skeleton@5.0.7 @skeletonlabs/skeleton-svelte@5.0.7
```

Add only the extras the chosen example needs:

- **Forms:** if absent, run `bun add --dev --exact @tailwindcss/forms@0.5.11`.
- **ThemedCalendar only:** run `bun add --exact @internationalized/date@3.12.4`.

Use this order in the global stylesheet, for example `src/app.css`:

```css
@import 'tailwindcss';
@import '@skeletonlabs/skeleton';
@import '@skeletonlabs/skeleton-svelte';
@import '@skeletonlabs/skeleton/themes/cerberus';
```

For **ThemePreview** only, add `@import '@skeletonlabs/skeleton/themes/nouveau';` after Cerberus. For **Forms** examples, add `@plugin '@tailwindcss/forms';` after all imports.

Load the stylesheet once: `import './app.css';` in `src/main.js` (standalone Vite) or `import '../app.css';` in `src/routes/+layout.svelte` (Kit). Set `data-theme="cerberus"` on the existing `<html>` in `index.html` or Kit's `src/app.html`, so default portals under `body` inherit it. `ThemePreview` targets an element inside its own themed section instead. See [global CSS and scanning](../references/setup.md#global-css-and-dependency-scanning).

Copy the selected `.svelte` file beside `src/App.svelte` (standalone) or `src/routes/+page.svelte` (Kit). Import and render it from that app or page component, replacing the example name as needed:

```svelte
<script>
  import ReleaseWorkroom from './ReleaseWorkroom.svelte';
</script>

<ReleaseWorkroom />
```

Mount page shells with their own `main` outside any existing `main`, and mount examples that contain a form outside any existing `form`. This includes `WorkspaceOverlays`: its Popover contains a native form, and the portal does not make it safe to nest the example inside another form. Start the app with its usual development command, such as `bun run dev` or `bunx --bun vite` for the minimal standalone setup.

## What to check

- **Fieldnotes shell:** at a narrow width, open **Page navigation** with the keyboard and follow a section link. Apply `harbor` for one brief, then use a no-match query; clearing filters should restore four briefs and focus search. See the [full shell checks](../references/design.md#acceptance-and-smoke-expectations).
- **Native form:** submit empty to check summary focus and error links. Submit valid values for a local preview, then reset and check the output and returned focus. See the [native form checks](../references/accessibility.md#standalone-native-form).
- **Release workroom:** select a project and try **Review handoff** with spaces only. Check for an error and focus on **Handoff note**. Review a valid note with **Include release checklist** off, then on; compare the summaries. Check focus on the review heading. Activate **Open handoff sheet**, then dismiss with Escape and check focus return. **Edit handoff** should retain the draft; changing projects should clear it. Nothing is saved.
- **Workspace overlays:** open **Actions** by keyboard or touch and right-click **Survey preview** to reach the same commands. Pin the survey and change the preview; check the inline result. Test Escape and an outside press. In **Edit label**, cancel one edit and save another; only the submitted change should update the label. Check that the Popover does not trap focus.
- **Schedule window:** use **Choose dates** with keyboard and pointer. **Review window** should reject an incomplete range and equal or reversed times. Try January 13–15, 2027 with `09:00`–`11:00` and check the reviewed ISO dates. The picker can sort or clamp entered dates. Times repeat on each day, inclusive, with no overnight interval. **Reset window** should clear the form and review and focus **Start date**.
- **Preference controls:** try **Review preferences** with a three-digit code, then `0123`. Check that only the valid code appears, including its leading zero. Compare the unchecked and checked payloads. With the pointer resting over the stars, use the keyboard to focus the native priority selector and choose a different score. Review the form and check for exactly one `priority` entry with that score. Then select a star with the pointer and check that the native selector reflects the new score. Change the mode, tools, and both slider thumbs by keyboard; expect one `proofTool` entry per selected tool and one each for `inkMin` and `inkMax`. **Reset preferences** should restore defaults and clear the review.
- **Release summary:** check **Checklist completion** against the three completed rows out of five and **Digital proof contrast** against its visible value. Follow **View release checklist**; at a narrow width the table should scroll within its region rather than widening the page. Check that statuses remain clear without badge colors.
- **Theme preview:** switch **Theme** between Cerberus and Nouveau and **Color mode** between System, Light, and Dark. Open **Preview details** by keyboard; compare the computed theme and scheme on the panel and the overlay. Escape should close it and restore trigger focus. Change one of two mounted previews and check that the other preview and the host do not change.
- **Themed calendar:** Wednesday, January 13 starts selected; January 14 and weekends are unavailable. From January 13 press `ArrowRight` and try Enter or Space on January 14; the selection and readout should stay unchanged. Move right again and select Friday, January 15; both should update. Use **Previous month** and **Next month** to browse. Check that focus, selection, and unavailability are distinguishable without hue alone.

Exercise the relevant paths at narrow and wide widths, with enlarged text, reduced motion, and forced colors. Check focus visibility and measure contrast in the modes you ship. For local submit forms that wait for hydration, check that submitting before JavaScript takes over cannot navigate with field values.

## Troubleshoot

- **Module or prop errors:** compare the app's lockfile and installed declarations with the example's baseline.
- **Missing colors or styles:** check import order, the active theme at the rendered DOM location, and any app-wide reset. See [styling](../references/styling.md).
- **Unexpected payload or reset:** inspect `FormData`, including repeated names and omitted values. Give each value one serialization owner; see [cross-component recipes](../references/recipes.md).

For architecture choices see [Architecture](../references/architecture.md); for complete examples of individual widgets see the [eight Skeleton recipes](../references/skeleton-recipes.md).
