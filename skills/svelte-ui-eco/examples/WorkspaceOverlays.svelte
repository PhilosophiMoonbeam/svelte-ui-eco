<script lang="ts">
  import { Menu, Popover, Portal } from '@skeletonlabs/skeleton-svelte';
  import { onMount, untrack } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  const id = $props.id();
  const actionsId = `${id}-actions`;
  const labelId = `${id}-label`;
  const labelHintId = `${id}-label-hint`;
  const secondaryButton = 'btn preset-tonal-primary whitespace-normal focus-visible:outline-2 focus-visible:outline-offset-2';

  let ready = $state(false);
  let pinned = $state(false);
  let showFieldNotes = $state(false);
  let savedLabel = $state('Estuary transect');
  let draftLabel = $state('');

  onMount(() => {
    ready = true;
  });
</script>

<section
  aria-labelledby={`${id}-title`}
  class="card mx-auto w-full max-w-lg border border-surface-600-400 bg-surface-50-950 p-4 text-surface-950-50 sm:p-5"
>
  <h2 id={`${id}-title`} class="text-xl font-semibold">Watershed workspace</h2>

  <div class="mt-4 flex flex-wrap items-center gap-3">
    <Menu
      aria-label="Workspace actions"
      ids={{ trigger: actionsId }}
      finalFocusEl={() => document.getElementById(actionsId)}
      onSelect={({ value }) => {
        if (value === 'toggle-pin') pinned = !pinned;
        if (value === 'toggle-preview') showFieldNotes = !showFieldNotes;
      }}
    >
      <Menu.ContextTrigger>
        {#snippet element(attributes)}
          <div
            {...(attributes as HTMLAttributes<HTMLElement>)}
            class="min-w-0 basis-full rounded-base border border-surface-600-400 bg-surface-100-900 p-3"
          >
            <h3 class="font-semibold">Survey preview</h3>
            <p class="mt-1">
              {showFieldNotes
                ? 'Read the staff gauge at the footbridge before the tide turns.'
                : 'Two sampling stations follow the east channel.'}
            </p>
            <p class="mt-2 text-sm text-surface-700-300">
              Right-click the preview, or open Actions with touch or keyboard.
            </p>
          </div>
        {/snippet}
      </Menu.ContextTrigger>
      <Menu.Trigger type="button" disabled={!ready} class={secondaryButton}>Actions</Menu.Trigger>

      {#if ready}
        <Portal>
          <Menu.Context>
            {#snippet children(api)}
              {const menuOpen = $derived(api().open)}
              <!-- A menu with a context surface needs explicit positioning for button opens. -->
              <Menu.Positioner
                {@attach menuOpen && (() => untrack(() => api().reposition()))}
                style="min-width: 0"
                class="w-48 max-w-[var(--available-width,100vw)]"
              >
                <Menu.Content class="max-h-[var(--available-height,100dvh)] min-w-0 overflow-y-auto focus-visible:outline-2 focus-visible:outline-offset-2 [overflow-wrap:anywhere]">
                  <Menu.Item value="toggle-pin">{pinned ? 'Unpin survey' : 'Pin survey'}</Menu.Item>
                  <Menu.Item value="toggle-preview">
                    {showFieldNotes ? 'Show summary' : 'Show field notes'}
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            {/snippet}
          </Menu.Context>
        </Portal>
      {/if}
    </Menu>

    <Popover
      modal={false}
      ids={{ description: labelHintId }}
      positioning={{ placement: 'bottom-start' }}
      translations={{ closeTriggerLabel: 'Cancel' }}
      onOpenChange={({ open }) => {
        if (open) draftLabel = savedLabel;
      }}
    >
      <Popover.Trigger type="button" disabled={!ready} class={secondaryButton}>Edit label</Popover.Trigger>

      <!-- Mount the local-only form in the body after hydration. -->
      {#if ready}
        <Portal>
          <Popover.Positioner style="min-width: 0" class="w-72 max-w-[var(--available-width,100vw)]">
            <Popover.Content
              class="card max-h-[var(--available-height,100dvh)] overflow-y-auto border border-surface-600-400 bg-surface-50-950 p-4 text-surface-950-50 shadow-lg"
            >
              <Popover.Title class="font-semibold">Edit workspace label</Popover.Title>
              <Popover.Description class="mt-1 text-sm text-surface-700-300">
                Changes apply only here. Enter up to 48 characters, with at least one non-space character.
              </Popover.Description>
              <Popover.Context>
                {#snippet children(api)}
                  <form
                    class="mt-3 grid gap-3"
                    onsubmit={(event) => {
                      event.preventDefault();
                      savedLabel = draftLabel.trim();
                      api().setOpen(false);
                    }}
                  >
                    <label for={labelId} class="grid min-w-0 gap-1">
                      <span>Workspace label</span>
                      <input
                        id={labelId}
                        type="text"
                        name="label"
                        class="input min-w-0 border-surface-600-400 focus-visible:outline-2 focus-visible:outline-offset-2"
                        aria-describedby={labelHintId}
                        required
                        maxlength={48}
                        pattern=".*\S.*"
                        bind:value={draftLabel}
                      />
                    </label>
                    <div class="flex flex-wrap justify-end gap-2">
                      <Popover.CloseTrigger type="button" class={secondaryButton}>Cancel</Popover.CloseTrigger>
                      <button type="submit" class="btn preset-filled-primary-500 focus-visible:outline-2 focus-visible:outline-offset-2">
                        Save
                      </button>
                    </div>
                  </form>
                {/snippet}
              </Popover.Context>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      {/if}
    </Popover>
  </div>

  <p role="status" class="mt-3 text-sm [overflow-wrap:anywhere]">
    Label: {savedLabel} · {pinned ? 'Pinned' : 'Not pinned'} · Preview: {showFieldNotes ? 'Field notes' : 'Summary'}
  </p>
</section>
