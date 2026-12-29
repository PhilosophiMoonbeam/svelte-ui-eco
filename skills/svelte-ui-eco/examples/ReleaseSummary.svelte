<script lang="ts">
  import { Avatar, Progress } from "@skeletonlabs/skeleton-svelte";

  const id = $props.id();
  const progressLabelId = `${id}-progress-label`;
  const checklistId = `${id}-checklist`;

  const owner = { name: "Mira Solano", initials: "MS" };
  const proof = { ink: 48, paper: 245 };
  const contrastTarget = 4.5;
  const contrast = (grayLuminance(proof.paper) + 0.05) / (grayLuminance(proof.ink) + 0.05);
  const contrastText = `${contrast.toFixed(2)}:1`;
  const checklist = [
    { task: "Departure times", status: "Complete", evidence: "Matched times to the approved weekday schedule." },
    { task: "Pier names", status: "Complete", evidence: "Checked names against the signs at both terminals." },
    {
      task: "Proof contrast",
      status: contrast >= contrastTarget ? "Complete" : "Needs revision",
      evidence: `${contrastText} on the digital proof; target ${contrastTarget}:1.`,
    },
    { task: "Notice boards", status: "In review", evidence: "Terminal crew is checking posting locations." },
    { task: "Large-print copy", status: "Pending", evidence: "Reflow the route notes at the larger type size." },
  ] as const;
  const statusClass: Record<(typeof checklist)[number]["status"], string> = {
    Complete: "preset-tonal-success",
    "Needs revision": "preset-tonal-error",
    "In review": "preset-tonal-warning",
    Pending: "preset-tonal",
  };
  const complete = checklist.reduce((count, row) => row.status === "Complete" ? count + 1 : count, 0);
  const progressText = `${complete} of ${checklist.length} checks complete`;

  function grayLuminance(channel: number) {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  }
</script>

<article class="card preset-filled-surface-100-900 mx-auto grid w-full min-w-0 max-w-3xl grid-cols-1 gap-6 p-4 sm:p-6" aria-labelledby={`${id}-title`}>
  <header class="grid gap-4">
    <div class="grid gap-1">
      <p class="text-sm font-medium">Release 2.3 · Sample evidence</p>
      <h2 id={`${id}-title`} class="h3">Harbor Shuttle timetable</h2>
      <p>Review the evidence before posting the updated weekday timetable.</p>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <Avatar aria-hidden="true" class="size-11 shrink-0 font-semibold">
          <Avatar.Fallback>{owner.initials}</Avatar.Fallback>
        </Avatar>
        <div>
          <p class="font-semibold">{owner.name}</p>
          <p class="text-sm">Release owner</p>
        </div>
      </div>
      <a class="chip preset-tonal-primary min-h-11 whitespace-normal font-semibold underline" href={`#${checklistId}`}>
        View release checklist
      </a>
    </div>
  </header>

  <div class="evidence-grid grid items-start gap-5">
    <div class="grid gap-4">
      <Progress value={complete} max={checklist.length} ids={{ label: progressLabelId }}>
        <Progress.Label class="whitespace-normal font-semibold">Checklist completion</Progress.Label>
        <Progress.Track aria-labelledby={progressLabelId} aria-valuetext={progressText}>
          <Progress.Range />
        </Progress.Track>
        <p aria-hidden="true">{progressText}</p>
      </Progress>

      <div class="grid gap-2">
        <label for={`${id}-contrast`} class="font-semibold">Digital proof contrast</label>
        <meter
          id={`${id}-contrast`}
          class="meter"
          min={1}
          max={21}
          low={contrastTarget}
          optimum={21}
          value={contrast}
          aria-valuetext={contrastText}
        >{contrastText}</meter>
        <p><strong aria-hidden="true">{contrastText}.</strong> Target for normal text: {contrastTarget}:1.</p>
        <p class="text-sm">Calculated from the preview’s ink and paper colors, not from a printed copy.</p>
      </div>
    </div>

    <figure class="grid gap-2">
      <figcaption class="font-semibold">Timetable proof preview</figcaption>
      <div class="proof grid w-full content-center gap-1 rounded-base border p-4" style:--ink={proof.ink} style:--paper={proof.paper}>
        <p>Last weekday departure</p>
        <time datetime="17:40" class="text-3xl font-bold tabular-nums">17:40</time>
        <p>North Pier</p>
      </div>
    </figure>
  </div>

  <hr class="hr" />

  <div class="grid min-w-0 grid-cols-1 gap-2">
    <p id={`${id}-scroll-hint`} class="text-sm">On narrow screens, scroll the table to see the evidence notes.</p>
    <div
      id={checklistId}
      class="table-wrap overflow-x-auto rounded-base border border-surface-300-700"
      role="region"
      aria-labelledby={`${id}-caption`}
      aria-describedby={`${id}-scroll-hint`}
      tabindex="-1"
    >
      <table class="table min-w-[33rem]">
        <caption id={`${id}-caption`} class="px-3 pt-3 pb-1 text-start text-base font-semibold text-inherit">Release checklist and evidence</caption>
        <thead>
          <tr>
            <th scope="col">Check</th>
            <th scope="col">Status</th>
            <th scope="col">Evidence</th>
          </tr>
        </thead>
        <tbody>
          {#each checklist as row (row.task)}
            <tr>
              <th scope="row" class="text-start font-semibold">{row.task}</th>
              <td><span class={["badge text-sm", statusClass[row.status]]}>{row.status}</span></td>
              <td>{row.evidence}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</article>

<style>
  .evidence-grid {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  }

  .proof {
    aspect-ratio: 2 / 1;
    background: rgb(var(--paper) var(--paper) var(--paper));
    color: rgb(var(--ink) var(--ink) var(--ink));
  }

  a:focus-visible,
  .table-wrap:focus {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
</style>
