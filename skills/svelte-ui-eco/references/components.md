# Choose native controls or managed widgets

Start with semantic HTML. Add a styled Skeleton widget when the task needs interaction that native controls do not provide, such as moving between tab panels with arrow keys or choosing an available date from a calendar. Styling alone is not a reason to replace a native control: use [Skeleton classes on native markup](styling.md#optional-skeleton-classes-for-native-markup) if the app uses that theme.

Use the [31-root Skeleton 5.0.7 inventory](skeleton.md#runtime-inventory) for exact exports and anatomy, the [eight Svelte recipes](skeleton-recipes.md) for individual widgets, or the [workroom walkthrough](architecture.md#worked-slice-releaseworkroom) to combine them. A pattern below may need native HTML or application logic rather than a matching export.

## Navigation, disclosure, and commands

- **Go somewhere:** use `<nav>` and `<a href>` for destinations, breadcrumbs, and shareable pagination URLs. `AppBar` and `Navigation` can frame the links; neither is a router. Use [Tabs](skeleton-recipes.md#tabs-controlled-local-panels) for local panels and [Pagination](skeleton-recipes.md#pagination-controlled-local-table) for a local table.
- **Reveal content:** use `<details>` and `<summary>` for a simple disclosure, including one that must work without JavaScript. Choose `Collapsible` for a single managed trigger and panel with `open`/`onOpenChange`, or [Accordion](skeleton-recipes.md#accordion-collapsible-faq) for related sections with shared state and header navigation.
- **Group actions:** keep a few commands as ordinary buttons in Tab order. Use a named group if the relationship needs explanation. An [ARIA toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) needs managed focus and arrow navigation; `AppBar.Toolbar` supplies layout, not that behavior.
- **Open an action menu:** use `Menu` for a popup of commands. In [WorkspaceOverlays.svelte](../examples/WorkspaceOverlays.svelte), the visible **Actions** button and the optional context gesture reach the same commands. Right-click or long-press must never be the only path.
- **Search or coordinate commands:** a command palette needs search, filtering, keyboard selection, and dispatch. Start with a named `Dialog`, labeled search, and real result buttons, or a purpose-built accessible pattern. A desktop [menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) needs coordinated focus, arrow keys, and submenu dismissal across top-level items. Neither is a single `Menu`; prefer ordinary links or buttons when sufficient.
- **Guide a workflow:** [ReleaseWorkroom.svelte](../examples/ReleaseWorkroom.svelte) uses a table and form with `Steps` for draft and review. The app supplies validation and decides what a successful transition means. Use routes instead when steps need independent URLs.

## Overlays and feedback

- **Interrupt only when needed:** reserve a named modal for a task or consequential decision that needs the user's attention. Use native `<dialog>` when it meets the need; choose [Dialog](skeleton-recipes.md#dialog-strategy-dialog-including-drawer-styling) when its managed behavior fits. Use `Popover` for contextual controls without blocking the page, and [Tooltip](skeleton-recipes.md#floating-help-tooltip) only for short, noninteractive help. Keep essential instructions visible.
- **Preview a link:** leave the destination as a working anchor. Put a separate, named preview button beside it to open a nonmodal `Popover` with a title and close control. Support keyboard and touch, Escape, and focus return; do not require hover or put interactive content in a tooltip. For a popup that stays inside a local theme and mode, see [ThemePreview.svelte](../examples/ThemePreview.svelte).
- **Keep persistent navigation available:** put it in a landmarks-and-links layout, as in [ResponsiveShell.svelte](../examples/ResponsiveShell.svelte). A drawer is a side-aligned dialog when the surface is genuinely modal, not a focus trap around everyday navigation.
- **Report routine outcomes inline:** keep important success or error information visible. Use `role="status"` for polite updates and `role="alert"` only when urgent. Add [Toast](skeleton-recipes.md#toast-strategy-create-a-store-and-mount-a-renderer) for transient notices, not as the only place to find essential information.

## Form values and measurements

Give each native field a visible `<label>` and group related options with `<fieldset>` and `<legend>`. See [NativeForm.svelte](../examples/NativeForm.svelte) for error recovery and [PreferenceControls.svelte](../examples/PreferenceControls.svelte) for native and managed values, submitted fields, and reset.

- **On/off:** use checkboxes for independent choices or consent, [Switch](skeleton-recipes.md#switch-and-native-inputs-one-state-model-two-apis) for a managed setting. For one tool mode, use a stable button label and `aria-pressed`. `ToggleGroup multiple` groups independent pressed buttons; serialize their values explicitly only if they belong in the form.
- **Choose or enter values:** use grouped radios or a radio-style `SegmentedControl` for one of a few alternatives. Use `<select>` for a compact list, `Listbox` for persistent options, [Combobox](skeleton-recipes.md#combobox-searchable-local-selection) for searchable selection, and `TagsInput` for editable tokens. Keep selected values separate from the search text.
- **Score or quantity:** use a labeled native `<select>` or a labeled group of native radios for an ordinary exact score. If you add managed stars with `RatingGroup`, keep the native control available for keyboard entry: in Skeleton 5.0.7, the stars can ignore arrow keys while hovered. Use `type="number"` for exact quantities, `type="range"` for one adjustment, or `Slider` for a managed interval. Give each thumb a distinct name and show values with units.
- **Code or PIN:** keep leading zeros with a single text field, `inputmode="numeric"` for digits, and explicit length and format validation. Use a password field for a secret when masking is required; `autocomplete="one-time-code"` is for one-time codes. This is not a segmented PIN widget. If separate cells are essential, require a tested solution for paste, autofill, deletion, and focus.
- **Files:** start with `<input type="file">`; choose `FileUpload` for a managed dropzone or removable list. Selection does not perform an upload or server validation.

## Date and time

- **Straightforward forms:** start with labeled `type="date"` and `type="time"` inputs. Keep unrelated fields independent. Browser presentation varies; these are not custom segmented date or time editors. A clock time alone carries neither a date nor a time zone.
- **Linked endpoints:** use one `DatePicker` with `selectionMode="range"` when a shared grid helps. [ScheduleWindow.svelte](../examples/ScheduleWindow.svelte) combines an inclusive date range with a repeated daily window: both dates are required, and end time must be later than start time. For overnight work, specify the day rollover. Validate the interval, not just the fields.
- **Visible availability:** use an inline `DatePicker` when users need to compare days. [ThemedCalendar.svelte](../examples/ThemedCalendar.svelte) shows one selected appointment day and unavailable days in the grid. Compare [inline and popup focus](recipes.md#keep-date-picker-focus-with-its-own-calendar).

## Display and structure

- **Summarize:** [ReleaseSummary.svelte](../examples/ReleaseSummary.svelte) combines an `Avatar` fallback, text status, and a captioned table. Use a badge for information and an actual link or button for an actionable chip. Use `<meter>` for a bounded measurement, `<progress>` or `Progress` for task completion; show meaningful text for each.
- **Lay out:** reserve media space with CSS `aspect-ratio`. Use a local, keyboard-scrollable `overflow: auto` region for wide data and preserve focus indicators. Keep tabular data in a table with header associations; scrolling does not require a grid widget. Use `<hr>` for a thematic break and a CSS border or spacing for decoration.

See the [mounting guide](../examples/README.md) to try the examples.
