<script lang="ts">
  import { RatingGroup, SegmentedControl, Slider, ToggleGroup } from "@skeletonlabs/skeleton-svelte";
  import { onMount } from "svelte";

  const id = $props.id();
  const rangeLabel = `${id}-ink-label`;
  const lowerLabel = `${id}-ink-lower`;
  const upperLabel = `${id}-ink-upper`;
  const modes = [
    { value: "screen", label: "Screen" },
    { value: "print", label: "Print" },
  ];
  const tools = [
    { value: "marks", label: "Marks" },
    { value: "grid", label: "Grid" },
  ];
  const priorityLevels = [1, 2, 3, 4, 5];
  const defaults = {
    referenceSheet: false,
    stock: "matte",
    proofCode: "",
    mode: "screen",
    tools: ["marks"],
    priority: 3,
    ink: [20, 80],
  };

  let ready = $state(false);
  let referenceSheet = $state(defaults.referenceSheet);
  let stock = $state(defaults.stock);
  let proofCode = $state(defaults.proofCode);
  let mode = $state(defaults.mode);
  let selectedTools = $state.raw(defaults.tools);
  let priority = $state(defaults.priority);
  let ink = $state.raw(defaults.ink);
  let payload = $state<string | null>(null);

  onMount(() => {
    ready = true;
  });

  function reviewPreferences(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    // Keep repeated tool names and leading zeros. An unchecked box contributes no entry.
    const data = new FormData(event.currentTarget);
    payload = Array.from(data, ([name, value]) => `${name}: ${value}`).join("\n");
  }

  function resetPreferences(event: Event) {
    // The generated controls follow the same app-owned reset as the native fields.
    event.preventDefault();
    referenceSheet = defaults.referenceSheet;
    stock = defaults.stock;
    proofCode = defaults.proofCode;
    mode = defaults.mode;
    selectedTools = defaults.tools;
    priority = defaults.priority;
    ink = defaults.ink;
    payload = null;
  }
</script>

<section
  aria-labelledby={`${id}-title`}
  class="card mx-auto w-full min-w-0 max-w-lg border border-surface-600-400 bg-surface-50-950 p-4 text-surface-950-50 sm:p-6"
>
  <h2 id={`${id}-title`} class="font-serif text-2xl">Proofing preferences</h2>
  <p class="mt-1 text-sm">Set up a print proof. The review is local; nothing is sent or saved.</p>
  {#if !ready}
    <p class="mt-2 text-sm">Review requires JavaScript.</p>
  {/if}

  <form class="mt-4" onsubmit={reviewPreferences} onreset={resetPreferences}>
    <fieldset class="grid min-w-0 gap-4" disabled={!ready}>
      <legend class="sr-only">Proof setup</legend>
      <label class="flex items-start gap-2">
        <input
          class="checkbox mt-1 shrink-0"
          type="checkbox"
          name="referenceSheet"
          value="yes"
          bind:checked={referenceSheet}
        />
        <span>Include a reference sheet</span>
      </label>

      <label class="label">
        <span class="label-text">Paper stock</span>
        <select class="select w-full min-w-0" name="stock" bind:value={stock}>
          <option value="matte">Matte</option>
          <option value="satin">Satin</option>
        </select>
      </label>

      <label class="label">
        <span class="label-text">Proof code</span>
        <input
          class="input w-full min-w-0"
          type="text"
          name="proofCode"
          inputmode="numeric"
          required
          pattern={"[0-9]{4}"}
          aria-describedby={`${id}-code-hint`}
          bind:value={proofCode}
        />
      </label>
      <p id={`${id}-code-hint`} class="-mt-3 text-sm">Use exactly four digits (0–9), including any leading zeros.</p>

      <SegmentedControl
        name="proofMode"
        value={mode}
        onValueChange={({ value }) => {
          if (value !== null) mode = value;
        }}
      >
        <SegmentedControl.Label>Proof mode</SegmentedControl.Label>
        <SegmentedControl.Control>
          <SegmentedControl.Indicator />
          {#each modes as option (option.value)}
            <SegmentedControl.Item value={option.value} class="min-w-0 px-2 whitespace-normal">
              <SegmentedControl.ItemText>{option.label}</SegmentedControl.ItemText>
              <SegmentedControl.ItemHiddenInput />
            </SegmentedControl.Item>
          {/each}
        </SegmentedControl.Control>
      </SegmentedControl>

      <div class="grid min-w-0 justify-items-start gap-2">
        <p id={`${id}-tools`} class="label-text">Proof tools</p>
        <ToggleGroup
          aria-labelledby={`${id}-tools`}
          multiple
          value={selectedTools}
          onValueChange={({ value }) => { selectedTools = value; }}
          class="max-w-full"
        >
          {#each tools as tool (tool.value)}
            <ToggleGroup.Item
              value={tool.value}
              class="min-w-0 px-3 focus-visible:outline-2 focus-visible:-outline-offset-4 aria-pressed:underline"
            >
              {tool.label}
            </ToggleGroup.Item>
          {/each}
        </ToggleGroup>
        <!-- ToggleGroup renders buttons, not successful form controls. -->
        {#each tools as tool (tool.value)}
          {#if selectedTools.includes(tool.value)}
            <input type="hidden" name="proofTool" value={tool.value} />
          {/if}
        {/each}
      </div>

      <RatingGroup
        count={priorityLevels.length}
        value={priority}
        onValueChange={({ value }) => { priority = value; }}
      >
        <RatingGroup.Label>Review priority (stars)</RatingGroup.Label>
        <RatingGroup.Control>
          {#each priorityLevels as index (index)}
            <RatingGroup.Item {index} class="rounded-base p-1 focus-visible:outline-2 focus-visible:outline-offset-2" />
          {/each}
        </RatingGroup.Control>
      </RatingGroup>

      <label class="label">
        <span class="label-text">Review priority (select)</span>
        <select class="select w-full min-w-0" name="priority" bind:value={priority}>
          {#each priorityLevels as level (level)}
            <option value={level}>{level}</option>
          {/each}
        </select>
      </label>

      <Slider
        ids={{ label: rangeLabel }}
        aria-labelledby={[`${rangeLabel} ${lowerLabel}`, `${rangeLabel} ${upperLabel}`]}
        min={0}
        max={100}
        step={5}
        minStepsBetweenThumbs={1}
        thumbAlignment="contain"
        getAriaValueText={({ value }) => `${value}%`}
        value={ink}
        onValueChange={({ value }) => { ink = value; }}
      >
        <Slider.Label>Ink coverage</Slider.Label>
        <span id={lowerLabel} class="sr-only">minimum</span>
        <span id={upperLabel} class="sr-only">maximum</span>
        <Slider.Control class="min-h-8">
          <Slider.Track><Slider.Range /></Slider.Track>
          <Slider.Thumb index={0} name="inkMin"><Slider.HiddenInput /></Slider.Thumb>
          <Slider.Thumb index={1} name="inkMax"><Slider.HiddenInput /></Slider.Thumb>
        </Slider.Control>
        <Slider.ValueText class="text-sm tabular-nums">{ink[0]}%–{ink[1]}%</Slider.ValueText>
      </Slider>

      <div class="flex flex-wrap gap-2">
        <button type="submit" class="btn preset-filled-primary-800-200 whitespace-normal">Review preferences</button>
        <button type="reset" class="btn preset-outlined-surface-500 whitespace-normal">Reset preferences</button>
      </div>
    </fieldset>
  </form>

  <p role="status" class="mt-4 text-sm">{payload === null ? "No preferences reviewed." : "Reviewed preferences"}</p>
  {#if payload !== null}
    <pre class="mt-2 whitespace-pre-wrap break-all rounded-base bg-surface-100-900 p-3 text-sm">{payload}</pre>
  {/if}
</section>
