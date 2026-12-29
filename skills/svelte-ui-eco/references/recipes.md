# Cross-component recipes

Use the [component catalog](components.md) to choose anatomy and find runnable examples. The patterns below cover the state and behavior an application must supply.

## Submit and reset a real form

1. Use a real `<form>` and a native submit button. Give each submitted control a `name`. Include the Skeleton component's documented form anatomy when it represents the submitted value, such as `Switch.HiddenInput` with `name` on `Switch`. Otherwise serialize the model through named native inputs. Never emit both a generated input and a manual input for the same value.
2. Inspect `FormData` from the form, not from the display state. Disabled controls and unchecked native checkboxes are omitted; read repeated names with `getAll()`. Submit stable option IDs, not labels or a Combobox query. Preserve leading zeros in codes. Serialize dates, times, and range endpoints explicitly according to the server contract; do not implicitly turn a date-only value into a timestamp.
3. Give each field one source of truth. On reset, restore the application-owned model to its initial values in the form's `reset` handler, and reset any associated query, transient selection, or feedback as appropriate. Let native inputs reset unless the app intentionally takes responsibility for resetting the entire form. Submit again to check that the reset UI and actual payload agree.
4. For persistence, post to a real endpoint or a [SvelteKit form action](sveltekit.md#native-form-actions-with-progressive-enhancement). Validate the payload on the server; render field errors beside their controls and associate them with the fields. Announce success only after the mutation succeeds. Use native controls or an explicit fallback for a workflow that must remain usable before hydration or without JavaScript.

Try [NativeForm.svelte](../examples/NativeForm.svelte) for validation and recovery, the [Switch form recipe](skeleton-recipes.md#switch-and-native-inputs-one-state-model-two-apis) for checkbox omission, or [PreferenceControls.svelte](../examples/PreferenceControls.svelte) for repeated `proofTool` entries and distinct `inkMin` and `inkMax` thumb names. The [release workroom](architecture.md#worked-slice-releaseworkroom) captures `FormData` before disabling draft controls for review. These are local examples, not server saves.

## Adapt disclosure and overlays without losing focus

- Prefer CSS to rearrange one set of controls. Use one model for the selection and open state; two live copies can create duplicate tab stops, IDs, and form names. Keep custom associations instance-specific with `$props.id()`.
- On narrow screens, wrap simple links and actions or reveal them with a native disclosure. Do not use Tabs for route links or Menu for ordinary site navigation. If a layout change removes the focused trigger or content, close the obsolete surface and put focus on a sensible visible element.
- Style a modal `Dialog` as a side sheet when a small screen needs a full-height surface. Keep the title, close button, focus containment, and return target. For a contextual surface that should not trap focus, use a nonmodal `Popover`. Constrain both surfaces to the viewport and scroll long content inside them.
- Put Skeleton `Portal` inside the owning widget and wrap its floating parts as appropriate. Preserve generated positioning. In a Dialog containing another overlay, verify that Escape dismisses the inner layer first, focus returns to the appropriate trigger, and the dialog remains usable after outside interaction. Test keyboard, touch, zoom, and reduced motion.

In [WorkspaceOverlays.svelte](../examples/WorkspaceOverlays.svelte), **Actions** and the context gesture share one `Menu`. **Edit label** opens a separate `Popover` with the entire form inside the portal: native form association follows the DOM, not Svelte context. Check that **Cancel** preserves the label and **Save** commits the edit locally. For a scoped portal target, compare [ThemePreview.svelte](../examples/ThemePreview.svelte).

See the [responsive shell](design.md#responsive-page-shell), [Dialog recipe](skeleton-recipes.md#dialog-strategy-dialog-including-drawer-styling), and [accessibility reference](accessibility.md#managed-interactions-and-native-alternatives).

## Keep date picker focus with its own calendar

Give each Skeleton [`DatePicker`](https://www.skeleton.dev/docs/svelte/framework-components/date-picker.md) its own root and keep its grid parts under that owner. Define date bounds and availability at the root, and start from a stable initial date across server render and hydration. Let the widget manage grid focus.

**Inline calendar:** Mount two instances of the [Northlight appointment calendar](../examples/ThemedCalendar.svelte). No trigger or portal is needed. Tab into one grid, use arrows to move, and try Enter or Space on unavailable and available dates. Only an available selection should update that calendar's readout. Check that focus and selection stay independent across instances.

**Popup:** Keep `DatePicker.Trigger` and `DatePicker.Positioner` under the same `DatePicker`. If using `Portal`, place it inside that root around the positioner and its `DatePicker.Content`. Open with Enter or Space and check that focus lands in the right grid. Reopen after a selection that closes the popup, then check that Escape dismisses it and restores focus to its trigger.

**Range:** [ScheduleWindow.svelte](../examples/ScheduleWindow.svelte) uses `selectionMode="range"` with `.Input` indices 0 and 1. Associate separate native labels via `ids.input`; the [wrapper label](https://unpkg.com/@skeletonlabs/skeleton-svelte@5.0.7/dist/components/date-picker/anatomy/label.svelte) targets the first input by default. Check both `[start, end]` entries: entering the end first can leave index 0 empty. The [machine](https://unpkg.com/@zag-js/date-picker@1.49.0/dist/date-picker.machine.js) orders completed dates and can clamp entries to bounds. Keep partial edits uncontrolled: feeding a sparse array back as `value` can shift an end-only date to the start. Review committed dates and native times, not localized display strings.

## Own async filtering independently from selection

1. Separate editable query, selected ID, and option collection. Skeleton `Combobox` reports `inputValue` and `reason` through `onInputValueChange`; search on user input (`reason === 'input-change'`) instead of treating an option's inserted label as a new query. Handle `clear-trigger` explicitly if you use `Combobox.ClearTrigger`. Keep the selected record or label available even when it is absent from the results.
2. Debounce requests if needed. Cancel superseded requests and ignore stale completions, including after clear or unmount. Render only results for the active query. Keep stable values and keys as items update; clearing the query does not implicitly change the selection unless that is the intended behavior.
3. Distinguish loading, error, and an empty successful result. Pass `loading` while waiting so Skeleton marks the listbox busy and announces loading instead of a result count or no-results message. Make errors and retry controls reachable outside the option list; do not report a failed request as an empty result.
4. Let the built-in `translations.resultsCount`, `translations.noResults`, and `translations.loading` own those announcements unless the app has a specific reason to replace one. To suppress a conflicting announcement (for example, a no-results message in an error state), use an empty string, or a function returning `''` for `resultsCount`. Do not echo built-in highlight feedback. Test stale responses, errors, and the zero-result case with a screen reader.

The [Combobox recipe](skeleton-recipes.md#combobox-searchable-local-selection) provides a local filtering baseline. The same model separates remote results from the selected value.

## Preserve semantics when composing anatomy

When replacing a Skeleton part with `element(attributes)`, spread the generated attributes onto the actual interactive element. Pass custom handlers and classes through supported part props or compose handlers without replacing the generated behavior. Do not nest interactive elements; use explicit button types inside forms. For controlled widgets use the documented value prop and change callback rather than syncing two stores. Apply styles to documented state attributes and keep visible focus.

See [Skeleton composition](skeleton.md#composition-contracts) and [state styling](styling.md#target-rendered-parts-and-states).
