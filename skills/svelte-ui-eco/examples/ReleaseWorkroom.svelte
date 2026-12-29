<script lang="ts">
  import { AppBar, Dialog, Portal, Steps, Switch } from "@skeletonlabs/skeleton-svelte";
  import { onMount, tick } from "svelte";

  const projects = [
    {
      id: "beacon-firmware",
      title: "Beacon firmware",
      lead: "Nora Silva",
      brief: "Prepare the field sensors for a staged update. Note which devices should receive the update first and how to check that they reconnect.",
    },
    {
      id: "dock-console",
      title: "Dock console",
      lead: "Eli Tan",
      brief: "Roll out the new equipment check-in screen. Note when the dock team can switch over and who should verify the first check-in.",
    },
    {
      id: "battery-telemetry",
      title: "Battery telemetry",
      lead: "Riya Shah",
      brief: "Enable the battery health report for the maintenance crew. Note who should check the first report and where to flag gaps.",
    },
  ] as const;
  const releaseChecklist = [
    "Attach the final release files.",
    "Confirm who will verify the rollout.",
    "Record where to report issues.",
  ];
  type Project = (typeof projects)[number];
  type Preview = { project: Project; note: string; checklist: boolean };

  const id = $props.id();
  let ready = $state(false);
  let selected = $state.raw<Project>(projects[0]);
  let step = $state(0);
  let draftNote = $state("");
  let includeChecklist = $state(false);
  let noteError = $state("");
  let preview = $state.raw<Preview | null>(null);
  let status = $state("");
  let form: HTMLFormElement;
  let noteInput: HTMLTextAreaElement;
  let reviewHeading = $state<HTMLHeadingElement>();

  onMount(() => { ready = true; });

  function chooseProject(project: Project) {
    selected = project;
    draftNote = "";
    includeChecklist = false;
    noteError = "";
    status = `Draft reset for ${project.title}.`;
  }

  function isStepValid(index: number) {
    return index !== 0 || noteInput.value.trim().length > 0;
  }

  async function onStepInvalid() {
    noteError = "Enter a handoff note that is not just whitespace.";
    await tick();
    noteInput.focus();
  }

  async function onStepChange({ step: next }: { step: number }) {
    if (next === 1) {
      // Read successful native controls before hiding and disabling the draft.
      const data = new FormData(form);
      const projectId = data.get("project");
      preview = {
        project: projects.find((project) => project.id === projectId)!,
        note: String(data.get("note")).trim(),
        checklist: data.has("checklist"),
      };
      status = "Preview ready. Nothing was sent or saved.";
    } else {
      preview = null;
      status = "Draft reopened for editing.";
    }
    step = next;
    await tick();
    if (next === 1) reviewHeading?.focus();
    else noteInput.focus();
  }

  function sheetText({ project, note, checklist }: Preview) {
    const items = checklist ? releaseChecklist.map((item) => `\n- ${item}`).join("") : " Not included";
    return `Project: ${project.title}\nRelease lead: ${project.lead}\n\nHandoff note:\n${note}\n\nRelease checklist:${items}`;
  }
</script>

<div class="min-h-screen bg-surface-50-950 text-surface-950-50">
  <a href={`#${id}-main`} class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:inset-s-4 focus:top-4 focus:rounded-base focus:p-2 focus:preset-filled-brand">Skip to content</a>
  <AppBar class="border-b border-surface-300-700">
    <AppBar.Toolbar class="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-0 sm:px-2">
      <AppBar.Headline class="font-semibold">Signal Works</AppBar.Headline>
      <AppBar.Trail aria-label="Workroom sections" class="flex-wrap">
        <a class="anchor px-2 py-1" href={`#${id}-queue`}>Project queue</a>
        <a class="anchor px-2 py-1" href={`#${id}-handoff`}>Handoff</a>
      </AppBar.Trail>
    </AppBar.Toolbar>
  </AppBar>

  <main id={`${id}-main`} tabindex="-1" class="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
    <header class="space-y-2">
      <h1 class="h1">Release workroom</h1>
      <p class="max-w-prose text-surface-700-300">Choose a release, draft the handoff, and review what goes into the handoff sheet. This sample queue and its drafts are local.</p>
    </header>

    <Steps count={2} linear {step} {isStepValid} {onStepInvalid} {onStepChange}>
      <Steps.Context>
        {#snippet children(steps)}
          <form
            bind:this={form}
            class="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            aria-labelledby={`${id}-handoff-title`}
            novalidate
            onsubmit={(event) => {
              event.preventDefault();
              if (ready && step === 0) steps().goToNextStep();
            }}
          >
            <section id={`${id}-queue`} tabindex="-1" aria-labelledby={`${id}-queue-title`} class="card min-w-0 space-y-3 border border-surface-300-700 bg-surface-100-900 p-4 sm:p-6">
              <h2 id={`${id}-queue-title`} class="h2">Project queue</h2>
              <p class="text-sm text-surface-700-300">{step === 0 ? "Choosing another project clears your draft." : "Return to editing to choose another project."}</p>
              <fieldset disabled={!ready || step !== 0} class="min-w-0">
                <legend class="sr-only">Project to hand off</legend>
                <table class="table">
                  <caption class="pb-2 text-start">{projects.length} projects</caption>
                  <thead>
                    <tr>
                      <th scope="col" class="text-start">Project</th>
                      <th scope="col" class="text-start">Release lead</th>
                    </tr>
                  </thead>
                  <tbody>
                    {#each projects as project (project.id)}
                      <tr class={{ 'bg-surface-200-800': selected.id === project.id }}>
                        <th scope="row" class="text-start">
                          <label for={`${id}-project-${project.id}`} class="flex items-center gap-2 py-1 font-medium">
                            <input
                              id={`${id}-project-${project.id}`}
                              class="radio shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-950-50"
                              type="radio"
                              name="project"
                              value={project.id}
                              checked={selected.id === project.id}
                              onchange={() => chooseProject(project)}
                            />
                            {project.title}
                          </label>
                        </th>
                        <td>{project.lead}</td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </fieldset>
            </section>

            <section id={`${id}-handoff`} tabindex="-1" aria-labelledby={`${id}-handoff-title`} class="card min-w-0 space-y-4 border border-surface-300-700 bg-surface-100-900 p-4 sm:p-6">
              <h2 id={`${id}-handoff-title`} class="h2">Handoff</h2>
              <div class="space-y-1 rounded-container bg-surface-200-800 p-4">
                <h3 class="h3">{selected.title}</h3>
                <p class="text-sm text-surface-700-300">Release lead: {selected.lead}</p>
                <p class="max-w-prose">{selected.brief}</p>
              </div>

              <Steps.List aria-label="Handoff progress">
                <Steps.Item index={0}>
                  <Steps.Trigger aria-disabled={!ready || step !== 0}>
                    <Steps.Indicator>1</Steps.Indicator> Draft
                  </Steps.Trigger>
                  <Steps.Separator />
                </Steps.Item>
                <Steps.Item index={1}>
                  <Steps.Trigger aria-disabled={step !== 1}>
                    <Steps.Indicator>2</Steps.Indicator> Review
                  </Steps.Trigger>
                </Steps.Item>
              </Steps.List>

              <p role="status" class="min-h-5 text-sm text-surface-700-300">{status}</p>

              <Steps.Content index={0}>
                {#if !ready}
                  <p class="mb-3 text-sm">JavaScript is required to edit and review this local handoff.</p>
                {/if}
                <fieldset disabled={!ready || step !== 0} class="min-w-0 space-y-4">
                  <legend class="sr-only">Handoff draft</legend>
                  <div class="space-y-2">
                    <label for={`${id}-note`} class="block font-semibold">Handoff note</label>
                    <textarea
                      id={`${id}-note`}
                      name="note"
                      rows="5"
                      required
                      bind:this={noteInput}
                      bind:value={draftNote}
                      aria-invalid={noteError ? true : undefined}
                      aria-describedby={noteError ? `${id}-note-error` : undefined}
                      oninput={(event) => {
                        if (noteError && event.currentTarget.value.trim()) noteError = "";
                      }}
                      class="textarea resize-y leading-normal disabled:opacity-60 aria-invalid:ring-error-700-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-950-50"
                    ></textarea>
                    {#if noteError}
                      <p id={`${id}-note-error`} class="text-sm text-error-700-300">{noteError}</p>
                    {/if}
                  </div>
                  {#if ready}
                    <Switch name="checklist" value="include" checked={includeChecklist} onCheckedChange={(details) => (includeChecklist = details.checked)}>
                      <Switch.Control><Switch.Thumb /></Switch.Control>
                      <Switch.Label>Include release checklist</Switch.Label>
                      <Switch.HiddenInput />
                    </Switch>
                  {/if}
                  <button type="submit" class="btn preset-filled-brand disabled:opacity-60">Review handoff</button>
                </fieldset>
              </Steps.Content>

              <Steps.Content index={1}>
                {#if preview}
                  {const summary = $derived(sheetText(preview))}
                  <div class="space-y-4">
                    <h3 class="h3" tabindex="-1" bind:this={reviewHeading}>Review handoff</h3>
                    <dl class="space-y-3">
                      <div>
                        <dt class="font-semibold">Project</dt>
                        <dd>{preview.project.title}</dd>
                      </div>
                      <div>
                        <dt class="font-semibold">Handoff note</dt>
                        <dd class="whitespace-pre-wrap [overflow-wrap:anywhere]">{preview.note}</dd>
                      </div>
                      <div>
                        <dt class="font-semibold">Release checklist</dt>
                        <dd>
                          {#if preview.checklist}
                            <ul class="list-disc ps-5">
                              {#each releaseChecklist as item (item)}<li>{item}</li>{/each}
                            </ul>
                          {:else}
                            Not included
                          {/if}
                        </dd>
                      </div>
                    </dl>
                    <div class="flex flex-wrap gap-3">
                      <Steps.PrevTrigger class="btn preset-tonal">Edit handoff</Steps.PrevTrigger>
                      <Dialog>
                        <Dialog.Trigger class="btn preset-filled-brand">Open handoff sheet</Dialog.Trigger>
                        <Portal>
                          <Dialog.Backdrop class="fixed inset-0 z-50 bg-surface-950/65" />
                          <Dialog.Positioner class="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <Dialog.Content class="card max-h-[calc(100dvh-2rem)] w-full max-w-lg space-y-4 overflow-y-auto border border-surface-300-700 bg-surface-100-900 p-4 text-surface-950-50 shadow-xl sm:p-6">
                              <Dialog.Title class="h3">Handoff sheet</Dialog.Title>
                              <Dialog.Description>Copy this summary manually into your release notes.</Dialog.Description>
                              <div class="space-y-2">
                                <label for={`${id}-summary`} class="block font-semibold">Handoff summary</label>
                                <textarea id={`${id}-summary`} value={summary} rows="8" readonly class="textarea resize-y leading-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-surface-950-50"></textarea>
                              </div>
                              <Dialog.CloseTrigger class="btn preset-tonal">Close</Dialog.CloseTrigger>
                            </Dialog.Content>
                          </Dialog.Positioner>
                        </Portal>
                      </Dialog>
                    </div>
                  </div>
                {/if}
              </Steps.Content>
            </section>
          </form>
        {/snippet}
      </Steps.Context>
    </Steps>
  </main>
</div>
