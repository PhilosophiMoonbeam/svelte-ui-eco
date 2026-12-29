<script lang="ts">
  import { Popover, Portal } from '@skeletonlabs/skeleton-svelte';

  const id = $props.id();
  let theme = $state<'cerberus' | 'nouveau'>('cerberus');
  let mode = $state<'system' | 'light' | 'dark'>('system');
  let portalTarget = $state<HTMLDivElement>();

  const fieldClass = 'min-h-10 w-full min-w-0 rounded-base border border-surface-600-400 bg-surface-50-950 px-2 text-surface-950-50';
  const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-950-50';
</script>

<!-- The host imports Skeleton core, Skeleton Svelte CSS, and the Cerberus and Nouveau themes. -->
<section
  aria-labelledby={`${id}-title`}
  data-theme={theme}
  class={[
    'card grid w-full max-w-lg gap-4 border border-surface-600-400 bg-surface-100-900 p-4 text-surface-950-50',
    mode === 'light' && 'scheme-light',
    mode === 'dark' && 'scheme-dark',
  ]}
>
  <header class="space-y-1">
    <h2 id={`${id}-title`} class="text-xl font-semibold">Theme preview</h2>
    <p class="text-sm">These controls change only this preview, not your site preference. System follows the page’s color scheme.</p>
  </header>

  <div class="flex flex-wrap gap-3">
    <label class="grid min-w-0 flex-1 basis-36 gap-1 text-sm font-medium">
      <span>Theme</span>
      <select bind:value={theme} class={[fieldClass, focusClass]}>
        <option value="cerberus">Cerberus</option>
        <option value="nouveau">Nouveau</option>
      </select>
    </label>
    <label class="grid min-w-0 flex-1 basis-36 gap-1 text-sm font-medium">
      <span>Color mode</span>
      <select bind:value={mode} class={[fieldClass, focusClass]}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  </div>

  <div class="card space-y-2 border border-surface-600-400 bg-surface-50-950 p-4">
    <h3 class="text-lg font-semibold">Harbor field guide</h3>
    <p>A short walking route from the east jetty to the old tide gauge.</p>
    <Popover positioning={{ placement: 'bottom-start', strategy: 'fixed', gutter: 8 }}>
      <Popover.Trigger
        type="button"
        disabled={!portalTarget}
        class={['btn max-w-full bg-primary-950-50 whitespace-normal text-primary-contrast-950-50', focusClass]}
      >
        Preview details
      </Popover.Trigger>
      <!-- Keep the closed content inline until the local target is bound; never use the body target. -->
      <Portal target={portalTarget} disabled={!portalTarget}>
        <Popover.Positioner class="z-50">
          <Popover.Content
            class="card w-72 max-h-[var(--available-height)] max-w-[var(--available-width)] space-y-2 overflow-y-auto border border-surface-600-400 bg-surface-50-950 p-4 text-surface-950-50 shadow-lg"
          >
            <Popover.Title class="font-semibold">Walking route</Popover.Title>
            <Popover.Description class="text-sm">
              Allow 35 minutes for the loop. Return along the seawall past the ferry landing.
            </Popover.Description>
            <Popover.CloseTrigger
              type="button"
              class={['btn border border-surface-600-400 hover:bg-surface-100-900', focusClass]}
            >
              Close
            </Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover>
  </div>

  <div bind:this={portalTarget}></div>
</section>
