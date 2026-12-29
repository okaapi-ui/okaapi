// The same file in packages/react and packages/vue: change both.
import { toCalendarDate, type CalendarDate } from '@internationalized/date';

/** What a calendar shows in place of its days, to jump to another month or year. */
export type JumpView = 'months' | 'years';

export interface JumpCell {
  date: CalendarDate;
  text: string;
  name: string;
  /** Wholly before min or after max. */
  off: boolean;
  now: boolean;
  picked: boolean;
  focused: boolean;
}

interface Bounds {
  min?: Parameters<typeof toCalendarDate>[0] | null;
  max?: Parameters<typeof toCalendarDate>[0] | null;
}

const COLUMNS = { months: 3, years: 2 };
/** How many years the arrows beside the title move. */
const SPAN = { months: 1, years: 10 };

const format =
  (locale: string, options: Intl.DateTimeFormatOptions) => (d: CalendarDate) =>
    new Intl.DateTimeFormat(locale, {
      timeZone: 'UTC',
      calendar: d.calendar.identifier,
      ...options,
    }).format(d.toDate('UTC'));

export const monthName = (locale: string, d: CalendarDate): string =>
  format(locale, { month: 'long' })(d);
export const yearName = (locale: string, d: CalendarDate): string =>
  format(locale, { year: 'numeric' })(d);
/** "month" and "year" in the reader's language, from the browser. */
export const fieldName = (locale: string, field: 'month' | 'year') =>
  new Intl.DisplayNames(locale, { type: 'dateTimeField' }).of(field);
/** "next year", "in 10 years", in the browser's own words. */
export const arrowName = (locale: string, view: JumpView, way: -1 | 1) =>
  new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    way * SPAN[view],
    'year',
  );

export function clamp(d: CalendarDate, { min, max }: Bounds): CalendarDate {
  if (min && d.compare(min) < 0) return toCalendarDate(min);
  return max && d.compare(max) > 0 ? toCalendarDate(max) : d;
}

export const turn = (d: CalendarDate, view: JumpView, way: number) =>
  d.add({ years: way * SPAN[view] });

/** The months of a year in rows of three, or ten years in rows of two. */
export function jumpGrid(
  view: JumpView,
  at: CalendarDate,
  locale: string,
  today: CalendarDate,
  picked: CalendarDate[],
  { min, max }: Bounds,
) {
  const year = at.set({ month: 1, day: 1 });
  const first =
    view === 'months' ? year : year.subtract({ years: at.year % 10 });
  const text = format(
    locale,
    view === 'months' ? { month: 'short' } : { year: 'numeric' },
  );
  const name = format(
    locale,
    view === 'months'
      ? { month: 'short', year: 'numeric' }
      : { year: 'numeric' },
  );
  const count = view === 'months' ? at.calendar.getMonthsInYear(at) : 10;
  const cells = Array.from({ length: count }, (_, i): JumpCell => {
    const date = first.add({ [view]: i });
    const next = first.add({ [view]: i + 1 });
    const holds = (d: CalendarDate) =>
      d.compare(date) >= 0 && d.compare(next) < 0;
    return {
      date,
      text: text(date),
      name: name(date),
      off:
        (!!min && next.compare(min) <= 0) || (!!max && date.compare(max) > 0),
      now: holds(today),
      picked: picked.some(holds),
      focused: holds(at),
    };
  });
  const columns = COLUMNS[view];
  return {
    title:
      view === 'months'
        ? yearName(locale, at)
        : `${cells[0].text} – ${cells[count - 1].text}`,
    rows: Array.from({ length: Math.ceil(count / columns) }, (_, i) =>
      cells.slice(i * columns, (i + 1) * columns),
    ),
    canGoBack: !min || first.compare(min) > 0,
    canGoAhead: !max || first.add({ years: SPAN[view] }).compare(max) <= 0,
  };
}

/** Where a key leads in the months or years; undefined for any other key. */
export function jumpKey(
  key: string,
  view: JumpView,
  at: CalendarDate,
  rtl: boolean,
): CalendarDate | undefined {
  const columns = COLUMNS[view];
  const column = (view === 'months' ? at.month - 1 : at.year % 10) % columns;
  const step = {
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
    ArrowDown: columns,
    ArrowUp: -columns,
    Home: -column,
    End: columns - 1 - column,
  }[key];
  if (step !== undefined) return at.add({ [view]: step });
  return key === 'PageDown'
    ? turn(at, view, 1)
    : key === 'PageUp'
      ? turn(at, view, -1)
      : undefined;
}

export const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl';

/** Firefox keeps the ring hidden after a mouse click, even for keys, so keys ask for it. */
export const focusIn = (
  root: Element | null | undefined,
  selector: string,
  byKey = false,
) =>
  root
    ?.querySelector<HTMLElement>(selector)
    ?.focus((byKey ? { focusVisible: true } : {}) as FocusOptions);
