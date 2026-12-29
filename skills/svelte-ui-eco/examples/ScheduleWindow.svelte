<script lang="ts">
  import { DatePicker, Portal, parseDate, type DateValue } from "@skeletonlabs/skeleton-svelte";
  import { onMount, tick } from "svelte";

  const id = $props.id();
  const dateHelpId = `${id}-date-help`;
  const timeHelpId = `${id}-time-help`;
  const inputId = (index: number) => `${id}-date-${index}`;
  const ids = { input: inputId };
  const minDate = parseDate("2027-01-01");
  const maxDate = parseDate("2027-01-31");
  const firstFocus = parseDate("2027-01-13");

  type ReviewedWindow = { startDate: string; endDate: string; startTime: string; endTime: string };

  let ready = $state(false);
  let pickerRevision = $state(0);
  let reviewed = $state<ReviewedWindow | null>(null);
  let error = $state("");
  let dates: DateValue[] = [];
  let startTime: HTMLInputElement;
  let endTime: HTMLInputElement;

  onMount(() => {
    ready = true;
  });

  function clearReview() {
    reviewed = null;
    error = "";
  }

  function updateDates({ value }: { value: DateValue[] }) {
    // Mirror the uncontrolled picker; an end-only edit can leave index zero empty.
    dates = value;
    clearReview();
  }

  function reviewWindow(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const activeId = event.currentTarget.ownerDocument.activeElement?.id;
    // Some browsers do not focus a clicked button. Commit the date field on blur first.
    if (activeId === inputId(0) || activeId === inputId(1)) event.submitter?.focus();

    clearReview();
    const [startDate, endDate] = dates;
    if (!startDate || !endDate) {
      error = "Choose both a start date and an end date.";
    } else if (startDate.compare(minDate) < 0 || endDate.compare(maxDate) > 0 || startDate.compare(endDate) > 0) {
      error = "Choose an ordered date range within January 2027.";
    } else if (!startTime.validity.valid || !endTime.validity.valid) {
      error = "Enter both daily times, to the minute.";
    } else if (endTime.valueAsNumber <= startTime.valueAsNumber) {
      error = "End time must be later than start time on the same day.";
    } else {
      reviewed = {
        startDate: startDate.toString(),
        endDate: endDate.toString(),
        startTime: startTime.value,
        endTime: endTime.value,
      };
    }
  }

  async function resetWindow() {
    dates = [];
    clearReview();
    // Native reset clears the times; remount to clear the picker and its draft text.
    pickerRevision += 1;
    await tick();
    document.getElementById(inputId(0))?.focus();
  }
</script>

<section class="card mx-auto w-full max-w-xl space-y-4 border border-surface-300-700 bg-surface-50-950 p-4 text-surface-950-50 sm:p-6" aria-labelledby={`${id}-title`}>
  <header class="space-y-2">
    <p class="text-xs font-semibold tracking-widest text-primary-800-200 uppercase">Community darkroom</p>
    <h2 id={`${id}-title`} class="text-2xl font-semibold">Schedule a print session window</h2>
    <p class="text-sm">Set the daily hours for volunteer-led print sessions. This review does not send or save anything.</p>
  </header>

  <form novalidate onsubmit={reviewWindow} onreset={resetWindow}>
    <fieldset disabled={!ready} class="min-w-0 space-y-4">
      <legend class="sr-only">Print session window</legend>

      {#key pickerRevision}
        <DatePicker
          selectionMode="range"
          required
          maxView="day"
          locale="en-US"
          timeZone="UTC"
          min={minDate}
          max={maxDate}
          defaultFocusedValue={firstFocus}
          {ids}
          positioning={{ placement: "bottom-start" }}
          onValueChange={updateDates}
        >
          <DatePicker.Control>
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="label min-w-0">
                <label for={inputId(0)}>Start date</label>
                <DatePicker.Input index={0} aria-describedby={dateHelpId} oninput={clearReview} />
              </div>
              <div class="label min-w-0">
                <label for={inputId(1)}>End date</label>
                <DatePicker.Input index={1} aria-describedby={dateHelpId} oninput={clearReview} />
              </div>
            </div>
            <DatePicker.Trigger aria-label="Choose dates" class="static h-9 w-fit px-3">Choose dates</DatePicker.Trigger>
          </DatePicker.Control>
          <p id={dateHelpId} class="text-sm text-surface-700-300">
            January 1–31, 2027. Both dates are included; they can be the same. The fields display dates as MM/DD/YYYY (US English).
            The picker puts the earlier date first and can clamp typed dates to January. Invalid text may become the focused date when you leave a field. Check both dates before review.
          </p>

          <Portal>
            <DatePicker.Positioner class="z-10">
              <DatePicker.Content class="max-h-[calc(100dvh_-_1rem)] w-72 max-w-[calc(100dvw_-_1rem)] overflow-y-auto text-surface-950-50 shadow-lg">
                <DatePicker.Context>
                  {#snippet children(api)}
                    <DatePicker.View view="day">
                      <DatePicker.ViewControl class="items-center">
                        <DatePicker.PrevTrigger aria-label="Previous month" />
                        <DatePicker.RangeText class="text-center text-sm font-semibold" />
                        <DatePicker.NextTrigger aria-label="Next month" />
                      </DatePicker.ViewControl>
                      <DatePicker.Table aria-label={`Print session dates, ${api().visibleRangeText.start}`} class="w-full table-fixed border-spacing-1 text-center">
                        <DatePicker.TableHead>
                          <DatePicker.TableRow>
                            {#each api().weekDays as weekday (weekday.long)}
                              <DatePicker.TableHeader class="h-6 w-auto text-xs font-semibold" title={weekday.long}>{weekday.short}</DatePicker.TableHeader>
                            {/each}
                          </DatePicker.TableRow>
                        </DatePicker.TableHead>
                        <DatePicker.TableBody>
                          {#each api().weeks as week (week[0]?.toString())}
                            <DatePicker.TableRow>
                              {#each week as date (date.toString())}
                                <DatePicker.TableCell value={date} class="h-8 w-auto p-0">
                                  <DatePicker.TableCellTrigger
                                    class={[
                                      "tabular-nums data-selectable:cursor-pointer",
                                      "data-in-range:not-data-selected:preset-filled-primary-100-900",
                                      "data-selected:preset-filled-primary-900-100 data-selected:font-bold",
                                      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-surface-950-50",
                                    ]}
                                  >
                                    {date.day}
                                  </DatePicker.TableCellTrigger>
                                </DatePicker.TableCell>
                              {/each}
                            </DatePicker.TableRow>
                          {/each}
                        </DatePicker.TableBody>
                      </DatePicker.Table>
                    </DatePicker.View>
                  {/snippet}
                </DatePicker.Context>
              </DatePicker.Content>
            </DatePicker.Positioner>
          </Portal>
        </DatePicker>
      {/key}

      <div class="space-y-2">
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="label min-w-0">
            <span>Start time</span>
            <input type="time" class="input w-full min-w-0" required aria-describedby={timeHelpId} bind:this={startTime} oninput={clearReview} />
          </label>
          <label class="label min-w-0">
            <span>End time</span>
            <input type="time" class="input w-full min-w-0" required aria-describedby={timeHelpId} bind:this={endTime} oninput={clearReview} />
          </label>
        </div>
        <p id={timeHelpId} class="text-sm text-surface-700-300">
          These local times repeat on each selected date. End time must be later than start time on the same day; overnight windows are not allowed.
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button type="submit" class="btn preset-filled-primary-800-200">Review window</button>
        <button type="reset" class="btn preset-tonal">Reset window</button>
      </div>
    </fieldset>
  </form>

  {#if !ready}
    <p class="text-sm">JavaScript is required to choose, review, and reset a window.</p>
  {/if}
  <div role="status" aria-atomic="true" class="border-t border-surface-300-700 pt-3 text-sm">
    {#if error}
      <p class="font-medium text-error-800-200">{error}</p>
    {:else if reviewed}
      <p class="font-semibold">Reviewed window</p>
      <p>
        <time datetime={reviewed.startDate}>{reviewed.startDate}</time> to
        <time datetime={reviewed.endDate}>{reviewed.endDate}</time> (inclusive)
      </p>
      <p>
        Daily from <time datetime={reviewed.startTime}>{reviewed.startTime}</time> to
        <time datetime={reviewed.endTime}>{reviewed.endTime}</time> (local time)
      </p>
    {:else}
      <p>No window reviewed.</p>
    {/if}
  </div>
</section>
