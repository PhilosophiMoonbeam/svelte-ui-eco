<script lang="ts">
  import { CalendarDate, isSameDay, isWeekend, type DateValue } from '@internationalized/date';
  import { DatePicker } from '@skeletonlabs/skeleton-svelte';

  const id = $props.id();
  const locale = 'en-US';
  const timeZone = 'UTC';
  const initialDate = new CalendarDate(2027, 1, 13);
  const workshopClosure = new CalendarDate(2027, 1, 14);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone });

  function isDateUnavailable(date: DateValue) {
    return isWeekend(date, locale) || isSameDay(date, workshopClosure);
  }

  const monthControl = 'btn-icon preset-filled-surface-200-800 size-11 border border-surface-600-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success-800-200 motion-reduce:transition-none';
</script>

<!-- The host loads Tailwind, Skeleton core, Skeleton Svelte CSS, and the Cerberus theme. -->
<section
  aria-labelledby={`${id}-title`}
  class="card mx-auto w-full max-w-md border border-surface-600-400 border-t-4 border-t-primary-800-200 bg-surface-50-950 px-3 py-4 text-surface-950-50 sm:px-5 sm:py-5"
>
  <header class="border-b border-surface-600-400 pb-4">
    <p class="text-xs font-semibold tracking-widest text-primary-800-200 uppercase">Northlight Studio · Print consultations</p>
    <h2 id={`${id}-title`} class="mt-2 font-serif text-2xl leading-tight tracking-tight sm:text-3xl">
      Choose an appointment day
    </h2>
    <p id={`${id}-availability`} class="mt-2 text-sm text-surface-700-300">
      The studio opens on weekdays. Crossed-out dates are unavailable. Dashed borders mark adjacent months.
    </p>
  </header>

  <DatePicker
    inline
    {locale}
    {timeZone}
    startOfWeek={1}
    fixedWeeks
    selectionMode="single"
    maxView="day"
    defaultValue={[initialDate]}
    {isDateUnavailable}
    class="mt-3"
  >
    <DatePicker.Context>
      {#snippet children(api)}
        {const selectedDate = $derived(api().value[0])}
        <DatePicker.Content class="border-0 p-0">
          <DatePicker.View view="day">
            <DatePicker.ViewControl class="items-center">
              <DatePicker.PrevTrigger aria-label="Previous month" class={monthControl} />
              <DatePicker.RangeText class="text-center text-base font-semibold" />
              <DatePicker.NextTrigger aria-label="Next month" class={monthControl} />
            </DatePicker.ViewControl>

            <DatePicker.Table
              aria-label={`Appointment availability, ${api().visibleRangeText.start}`}
              aria-describedby={`${id}-availability`}
              class="w-full table-fixed border-spacing-1 text-center"
            >
              <DatePicker.TableHead>
                <DatePicker.TableRow>
                  {#each api().weekDays as weekday (weekday.long)}
                    <DatePicker.TableHeader class="w-auto text-xs font-semibold text-surface-700-300">{weekday.short}</DatePicker.TableHeader>
                  {/each}
                </DatePicker.TableRow>
              </DatePicker.TableHead>
              <DatePicker.TableBody>
                {#each api().weeks as week (week[0]?.toString())}
                  <DatePicker.TableRow>
                    {#each week as date (date.toString())}
                      <DatePicker.TableCell value={date} class="h-10 w-auto p-0">
                        <DatePicker.TableCellTrigger
                          class={[
                            'relative bg-surface-100-900 text-surface-950-50 tabular-nums',
                            'data-selectable:cursor-pointer data-selectable:not-data-selected:hover:bg-surface-200-800',
                            'data-disabled:opacity-100 data-unavailable:line-through',
                            'data-outside-range:border data-outside-range:border-dashed data-outside-range:border-surface-600-400',
                            'data-selected:preset-filled-primary-900-100 data-selected:font-bold',
                            'data-selected:after:absolute data-selected:after:right-1 data-selected:after:bottom-1 data-selected:after:h-2 data-selected:after:w-1 data-selected:after:rotate-45 data-selected:after:border-r-2 data-selected:after:border-b-2',
                            'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-success-800-200'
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
        </DatePicker.Content>

        <footer class="mt-1 border-t border-surface-600-400 pt-3">
          <p>
            <span class="block text-xs font-semibold tracking-widest text-primary-800-200 uppercase">Selected day</span>
            {#if selectedDate}
              <time datetime={selectedDate.toString()} class="mt-1 block text-base font-semibold">
                {dateFormat.format(selectedDate.toDate(timeZone))}
              </time>
            {:else}
              <span class="mt-1 block text-base">None selected</span>
            {/if}
          </p>
          <p class="mt-1 text-sm text-surface-700-300">Sample availability only. No appointment is booked.</p>
        </footer>
      {/snippet}
    </DatePicker.Context>
  </DatePicker>
</section>
