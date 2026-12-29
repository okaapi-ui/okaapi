import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  LOCALE_ID,
  model,
  signal,
} from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { UI_LABELS } from '../labels';

let nextId = 0;

/** A picked range, as ISO dates (YYYY-MM-DD). `end` is null until the second pick. */
export interface DateRange {
  start: string;
  end: string | null;
}

const DAY = 86_400_000;
const toDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) =>
  toIso(new Date(toDate(iso).getTime() + n * DAY));
/** Same day n months on, or the month's last day when it is shorter (31 Jan + 1 = 28 Feb). */
const addMonths = (iso: string, n: number) => {
  const d = toDate(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toIso(d);
};
/** Firefox keeps the ring hidden after a mouse click, even for keys, so keys ask for it. */
type KeyFocus = FocusOptions & { focusVisible?: boolean };
const BY_KEY: KeyFocus = { focusVisible: true };

type View = 'days' | 'months' | 'years';
/** How many months the arrows beside the title move, and how many cells a row holds. */
const SPAN: Record<View, number> = { days: 1, months: 12, years: 120 };
const COLUMNS: Record<View, number> = { days: 7, months: 3, years: 2 };

const monthOf = (iso: string) => `${iso.slice(0, 7)}-01`;

/** The locale's first day of the week, 0 = Sunday. */
function firstDayOf(locale: string): number {
  const l = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  // ponytail: Firefox has no week info yet, so it starts on Monday; add a firstDay input if a buyer needs it.
  return ((l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 1) % 7;
}

/**
 * A month grid to pick a date, or a range with `selection="range"`. One Tab stop: arrow keys
 * move by day and week (flipped in Arabic), Home and End go to the week's ends, Page Up and
 * Down change the month, with Shift the year. The month and the year in the title open the
 * twelve months, or ten years at a time, in place of the days. Dates are ISO strings (YYYY-MM-DD), the same
 * as a date input's value. Names and numbers follow `locale` (ar-EG gives Arabic digits).
 *
 * ```html
 * <ui-calendar label="Delivery day" [(value)]="day" min="2026-11-19" />
 * <ui-calendar label="Stay" selection="range" [(range)]="stay" />
 * ```
 */
@Component({
  imports: [IconComponent],
  selector: 'ui-calendar',
  template: `
    <div
      class="ui-calendar"
      role="group"
      [attr.aria-label]="label()"
      (keydown.escape)="escape($event)"
    >
      <div class="ui-calendar__header">
        <button
          type="button"
          class="ui-button ui-button--ghost ui-button--sm ui-calendar__nav"
          [attr.aria-label]="arrowName(-1)"
          [disabled]="!canGo(-1)"
          (click)="go(-1)"
        >
          <ui-icon name="chevron-left" />
        </button>
        <h2
          class="ui-calendar__title ui-visually-hidden"
          [id]="id"
          aria-live="polite"
        >
          {{ title() }}
        </h2>
        <div class="ui-calendar__jump">
          @if (view() !== 'years') {
            <button
              type="button"
              class="ui-button ui-button--ghost ui-button--sm ui-calendar__switch"
              [attr.data-view]="'months'"
              [attr.aria-label]="fieldName('month') + ': ' + monthName()"
              [attr.aria-expanded]="view() === 'months'"
              (click)="view() === 'months' ? back() : zoom('months')"
            >
              {{ monthName() }}
            </button>
          }
          <button
            type="button"
            class="ui-button ui-button--ghost ui-button--sm ui-calendar__switch"
            [attr.data-view]="'years'"
            [attr.aria-label]="fieldName('year') + ': ' + yearText()"
            [attr.aria-expanded]="view() === 'years'"
            (click)="view() === 'years' ? back() : zoom('years')"
          >
            {{ yearText() }}
          </button>
        </div>
        <button
          type="button"
          class="ui-button ui-button--ghost ui-button--sm ui-calendar__nav"
          [attr.aria-label]="arrowName(1)"
          [disabled]="!canGo(1)"
          (click)="go(1)"
        >
          <ui-icon name="chevron-right" />
        </button>
      </div>
      @if (view() === 'days') {
        <table
          class="ui-calendar__grid"
          [class.ui-calendar__grid--in]="zoomed() === 'in'"
          [class.ui-calendar__grid--out]="zoomed() === 'out'"
          role="grid"
          [attr.aria-labelledby]="id"
        >
          <thead>
            <tr>
              @for (day of weekdays(); track day.long) {
                <th scope="col" [attr.abbr]="day.long">{{ day.short }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (week of weeks(); track $index) {
              <tr>
                @for (date of week; track $index) {
                  @if (date) {
                    <td role="gridcell" [attr.aria-selected]="picked(date)">
                      <button
                        type="button"
                        class="ui-calendar__day"
                        [class.ui-calendar__day--today]="date === today"
                        [class.ui-calendar__day--selected]="ends(date)"
                        [class.ui-calendar__day--in-range]="between(date)"
                        [class.ui-calendar__day--disabled]="off(date)"
                        [attr.data-date]="date"
                        [attr.tabindex]="date === focused() ? 0 : -1"
                        [attr.aria-label]="dayName(date)"
                        [attr.aria-current]="date === today ? 'date' : null"
                        [attr.aria-disabled]="off(date) || null"
                        (click)="pick(date)"
                        (keydown)="key($event)"
                      >
                        {{ dayNumber(date) }}
                      </button>
                    </td>
                  } @else {
                    <td></td>
                  }
                }
              </tr>
            }
          </tbody>
        </table>
      } @else {
        @for (shown of [view()]; track shown) {
          <table
            class="ui-calendar__grid ui-calendar__grid--pick"
            [class.ui-calendar__grid--in]="zoomed() === 'in'"
            [class.ui-calendar__grid--out]="zoomed() === 'out'"
            role="grid"
            [attr.aria-labelledby]="id"
          >
            <tbody>
              @for (row of choices(); track $index) {
                <tr>
                  @for (cell of row; track cell.date) {
                    <td role="gridcell" [attr.aria-selected]="cell.picked">
                      <button
                        type="button"
                        class="ui-calendar__day"
                        [class.ui-calendar__day--today]="cell.now"
                        [class.ui-calendar__day--selected]="cell.picked"
                        [class.ui-calendar__day--disabled]="cell.off"
                        [attr.data-date]="cell.date"
                        [attr.tabindex]="cell.focused ? 0 : -1"
                        [attr.aria-label]="cell.name"
                        [attr.aria-current]="cell.now ? 'date' : null"
                        [attr.aria-disabled]="cell.off || null"
                        (click)="choose(cell)"
                        (keydown)="key($event)"
                      >
                        {{ cell.text }}
                      </button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
      }
    </div>
  `,
})
export class CalendarComponent {
  private readonly uiLabels = inject(UI_LABELS);
  /** Names the calendar: "Delivery day". */
  readonly label = input.required<string>();
  readonly selection = input<'single' | 'range'>('single');
  /** The picked date when selection is single. */
  readonly value = model<string | null>(null);
  /** The picked range when selection is range. */
  readonly range = model<DateRange | null>(null);
  /** Earliest and latest dates that can be picked, as YYYY-MM-DD. */
  readonly min = input<string | null>(null);
  readonly max = input<string | null>(null);
  /** Other dates that can't be picked, such as closed days. */
  readonly isDisabled = input<(date: string) => boolean>(() => false);
  /** Month names, weekday names and digits follow this. Defaults to the app's LOCALE_ID. */
  readonly locale = input(inject(LOCALE_ID));
  readonly previousLabel = input<string>();
  protected readonly previousLabelText = computed(
    () => this.previousLabel() ?? this.uiLabels().previousMonth,
  );
  readonly nextLabel = input<string>();
  protected readonly nextLabelText = computed(
    () => this.nextLabel() ?? this.uiLabels().nextMonth,
  );

  protected readonly id = `ui-calendar-${nextId++}`;
  protected readonly today = toIso(
    new Date(Date.now() - new Date().getTimezoneOffset() * 60_000),
  );
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);
  /** The day with the Tab stop; its month is the one shown. Null = follow the value. */
  private readonly moved = signal<string | null>(null);

  protected readonly focused = computed(() =>
    this.clamp(
      this.moved() ??
        (this.selection() === 'range' ? this.range()?.start : this.value()) ??
        this.today,
    ),
  );
  private readonly format = computed(
    () => (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(this.locale(), { timeZone: 'UTC', ...options }),
  );
  /** The days, or the months or years to jump to. */
  protected readonly view = signal<View>('days');
  /** Which way the last change of view went; null until there is one. */
  protected readonly zoomed = signal<'in' | 'out' | null>(null);
  /** The day to come back to when a jump is called off. */
  private before: string | null = null;

  protected readonly title = computed(() => {
    const date = toDate(this.focused());
    const view = this.view();
    if (view === 'days')
      return this.format()({ month: 'long', year: 'numeric' }).format(date);
    if (view === 'months') return this.yearName();
    const years = this.choices().flat();
    return `${years[0].text} – ${years[years.length - 1].text}`;
  });
  protected readonly monthName = computed(() =>
    this.format()({ month: 'long' }).format(toDate(this.focused())),
  );
  protected readonly yearName = computed(() =>
    this.format()({ year: 'numeric' }).format(toDate(this.focused())),
  );
  /** The year, or the ten years on screen while choosing one. */
  protected readonly yearText = computed(() =>
    this.view() === 'years' ? this.title() : this.yearName(),
  );
  /** The first day of what is on screen, a month, a year or ten years, and of what comes next. */
  private readonly page = computed(() => {
    const date = this.focused();
    const view = this.view();
    const first =
      view === 'days'
        ? monthOf(date)
        : view === 'months'
          ? `${date.slice(0, 4)}-01-01`
          : `${date.slice(0, 3)}0-01-01`;
    return { first, next: addMonths(first, SPAN[view]) };
  });
  /** Twelve months in rows of three, or ten years in rows of two. */
  protected readonly choices = computed(() => {
    const years = this.view() === 'years';
    const [count, step, part] = years ? [10, 12, 4] : [12, 1, 7];
    const text = this.format()(
      years ? { year: 'numeric' } : { month: 'short' },
    );
    const name = this.format()(
      years ? { year: 'numeric' } : { month: 'short', year: 'numeric' },
    );
    const same = (a: string | null | undefined, b: string) =>
      a?.slice(0, part) === b.slice(0, part);
    const range = this.range();
    const picked =
      this.selection() === 'range'
        ? [range?.start, range?.end]
        : [this.value()];
    const cells = Array.from({ length: count }, (_, i) => {
      const date = addMonths(this.page().first, i * step);
      return {
        date,
        text: text.format(toDate(date)),
        name: name.format(toDate(date)),
        off: !same(this.clamp(date), date),
        now: same(this.today, date),
        focused: same(this.focused(), date),
        picked: picked.some((p) => same(p, date)),
      };
    });
    const columns = COLUMNS[this.view()];
    return Array.from({ length: count / columns }, (_, i) =>
      cells.slice(i * columns, (i + 1) * columns),
    );
  });
  /** "month" and "year" in the calendar's language, from the browser. */
  protected fieldName = (field: 'month' | 'year') =>
    new Intl.DisplayNames(this.locale(), { type: 'dateTimeField' }).of(field);
  private readonly firstDay = computed(() => firstDayOf(this.locale()));
  protected readonly weekdays = computed(() => {
    const long = this.format()({ weekday: 'long' });
    const short = this.format()({ weekday: 'narrow' });
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => {
      const d = toDate(addDays('2023-01-01', (this.firstDay() + i) % 7));
      return { long: long.format(d), short: short.format(d) };
    });
  });
  protected readonly weeks = computed(() => {
    const first = monthOf(this.focused());
    const lead = (toDate(first).getUTCDay() - this.firstDay() + 7) % 7;
    const cells: (string | null)[] = Array(lead).fill(null);
    for (let d = first; d.startsWith(first.slice(0, 7)); d = addDays(d, 1)) {
      cells.push(d);
    }
    while (cells.length % 7) cells.push(null);
    return Array.from({ length: cells.length / 7 }, (_, i) =>
      cells.slice(i * 7, i * 7 + 7),
    );
  });
  private readonly dayFormat = computed(() => ({
    long: this.format()({
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    short: this.format()({ day: 'numeric' }),
  }));

  protected dayName = (date: string) =>
    this.dayFormat().long.format(toDate(date));
  protected dayNumber = (date: string) =>
    this.dayFormat().short.format(toDate(date));

  protected off(date: string): boolean {
    const min = this.min();
    const max = this.max();
    return (
      (!!min && date < min) || (!!max && date > max) || this.isDisabled()(date)
    );
  }

  /** Filled: the single date, or a range's two ends. */
  protected ends(date: string): boolean {
    if (this.selection() === 'single') return date === this.value();
    const r = this.range();
    return !!r && (date === r.start || date === r.end);
  }

  protected between(date: string): boolean {
    const r = this.range();
    return (
      this.selection() === 'range' && !!r?.end && date > r.start && date < r.end
    );
  }

  protected picked(date: string): boolean {
    return this.ends(date) || this.between(date);
  }

  protected pick(date: string): void {
    if (this.off(date)) return;
    this.moved.set(date);
    if (this.selection() === 'single') {
      this.value.set(date);
      return;
    }
    const r = this.range();
    if (!r || r.end) {
      this.range.set({ start: date, end: null });
    } else {
      this.range.set(
        date < r.start
          ? { start: date, end: r.start }
          : { start: r.start, end: date },
      );
    }
  }

  /** Whether the arrow has anything left to show between min and max. */
  protected canGo(way: -1 | 1): boolean {
    const min = this.min();
    const max = this.max();
    return way < 0
      ? !min || min < this.page().first
      : !max || max >= this.page().next;
  }

  protected go(way: -1 | 1): void {
    this.moved.set(
      this.clamp(addMonths(this.focused(), way * SPAN[this.view()])),
    );
  }

  /** "Next month", or in the browser's own words "next year" and "in 10 years". */
  protected arrowName(way: -1 | 1): string {
    const view = this.view();
    if (view === 'days')
      return way < 0 ? this.previousLabelText() : this.nextLabelText();
    return new Intl.RelativeTimeFormat(this.locale(), {
      numeric: 'auto',
    }).format((way * SPAN[view]) / 12, 'year');
  }

  protected zoom(view: View): void {
    const order: View[] = ['days', 'months', 'years'];
    if (this.view() === 'days') this.before = this.moved();
    this.zoomed.set(
      order.indexOf(view) > order.indexOf(this.view()) ? 'out' : 'in',
    );
    this.view.set(view);
    this.focusOn('.ui-calendar__grid [tabindex="0"]');
  }

  /** A year leads to its months, a month to its days. */
  protected choose(cell: { date: string; off: boolean }): void {
    if (cell.off) return;
    const from = this.focused();
    const months =
      (Number(cell.date.slice(0, 4)) - Number(from.slice(0, 4))) * 12;
    const years = this.view() === 'years';
    this.moved.set(
      this.clamp(
        addMonths(
          from,
          years
            ? months
            : months + Number(cell.date.slice(5, 7)) - Number(from.slice(5, 7)),
        ),
      ),
    );
    this.zoom(years ? 'months' : 'days');
  }

  /** Back to the days as they were, on the button that opened the view. */
  protected back(options?: KeyFocus): void {
    const from = this.view();
    this.moved.set(this.before);
    this.zoomed.set('in');
    this.view.set('days');
    this.focusOn(`[data-view="${from}"]`, options);
  }

  /** Escape leaves the months or years, and only then the popup around the calendar. */
  protected escape(event: Event): void {
    if (this.view() === 'days') return;
    event.preventDefault();
    event.stopPropagation();
    this.back(BY_KEY);
  }

  protected key(event: KeyboardEvent): void {
    const from = this.focused();
    const rtl = getComputedStyle(this.host.nativeElement).direction === 'rtl';
    const ahead = rtl ? -1 : 1;
    const view = this.view();
    const columns = COLUMNS[view];
    const [year, month] = from.split('-').map(Number);
    const column =
      view === 'days'
        ? (toDate(from).getUTCDay() - this.firstDay() + 7) % 7
        : view === 'months'
          ? (month - 1) % columns
          : year % columns;
    const step = (n: number) =>
      view === 'days'
        ? addDays(from, n)
        : addMonths(from, view === 'months' ? n : n * 12);
    const page = event.shiftKey && view === 'days' ? 12 : SPAN[view];
    const to = {
      ArrowRight: () => step(ahead),
      ArrowLeft: () => step(-ahead),
      ArrowDown: () => step(columns),
      ArrowUp: () => step(-columns),
      Home: () => step(-column),
      End: () => step(columns - 1 - column),
      PageDown: () => addMonths(from, page),
      PageUp: () => addMonths(from, -page),
    }[event.key];
    if (!to) return;
    event.preventDefault();
    this.moved.set(this.clamp(to()));
    this.focusOn('.ui-calendar__grid [tabindex="0"]', BY_KEY);
  }

  private focusOn(selector: string, options?: KeyFocus): void {
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>(selector)
          ?.focus(options),
      { injector: this.injector },
    );
  }

  private clamp(date: string): string {
    const min = this.min();
    const max = this.max();
    return min && date < min ? min : max && date > max ? max : date;
  }
}
