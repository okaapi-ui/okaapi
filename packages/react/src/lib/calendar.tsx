'use client';

import {
  parseDate,
  toCalendar,
  toCalendarDate,
  today,
  type CalendarDate,
  type DateValue,
} from '@internationalized/date';
import {
  Button,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarStateContext,
  RangeCalendar as AriaRangeCalendar,
  RangeCalendarStateContext,
  useLocale,
  type CalendarCellRenderProps,
  type CalendarState,
  type RangeCalendarState,
} from 'react-aria-components';
import {
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  arrowName,
  clamp,
  fieldName,
  focusIn,
  isRtl,
  jumpGrid,
  jumpKey,
  monthName,
  turn,
  yearName,
  type JumpView,
} from './calendar-jump.js';
import { cx } from './class-names.js';
import { Icon } from './icon.js';

/** A picked range, as ISO dates (YYYY-MM-DD). */
export interface DateRange {
  start: string;
  end: string;
}

interface Shared {
  /** Names the calendar: "Delivery day". */
  label: string;
  /** Earliest and latest dates that can be picked, as YYYY-MM-DD. */
  min?: string;
  max?: string;
  /** Other dates that can't be picked, such as closed days. */
  isDisabled?: (date: string) => boolean;
  className?: string;
}

export interface CalendarProps extends Shared {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string) => void;
}

export interface RangeCalendarProps extends Shared {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (range: DateRange) => void;
}

// undefined leaves the calendar uncontrolled; null or '' means controlled with no date.
export const date = (iso?: string | null): CalendarDate | null | undefined =>
  iso ? parseDate(iso) : iso === undefined ? undefined : null;
const range = (r?: DateRange | null) =>
  r ? { start: parseDate(r.start), end: parseDate(r.end) } : r;

const Chevron = ({ name }: { name: 'chevron-left' | 'chevron-right' }) => (
  <Icon name={name} />
);

const day = (inRange: boolean) => (p: CalendarCellRenderProps) => {
  const middle = inRange && !p.isSelectionStart && !p.isSelectionEnd;
  return cx(
    'ui-calendar__day',
    p.isToday && 'ui-calendar__day--today',
    p.isSelected &&
      (middle ? 'ui-calendar__day--in-range' : 'ui-calendar__day--selected'),
    (p.isDisabled || p.isUnavailable) && 'ui-calendar__day--disabled',
    p.isOutsideMonth && 'ui-calendar__day--outside',
    p.isFocusVisible && 'ui-calendar__day--focus',
  );
};

const NAV = 'ui-button ui-button--ghost ui-button--sm ui-calendar__nav';

const pickedDates = (value: unknown): CalendarDate[] =>
  (value && typeof value === 'object' && 'start' in value
    ? [(value as RangeValue).start, (value as RangeValue).end]
    : [value as DateValue | null]
  ).flatMap((d) => (d ? [toCalendarDate(d)] : []));
interface RangeValue {
  start?: DateValue | null;
  end?: DateValue | null;
}

/**
 * The header and grid of one month, inside a React Aria Calendar or RangeCalendar. The month
 * and the year in the title open the months, or ten years at a time, in place of the days.
 */
export function Month({ inRange = false }: { inRange?: boolean }) {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  const state = (single ?? range) as CalendarState | RangeCalendarState;
  const { locale } = useLocale();
  const id = useId();
  const header = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<'days' | JumpView>('days');
  const [zoomed, setZoomed] = useState('');
  /** Where the jump has got to; the calendar itself moves only when a month is chosen. */
  const [at, setAt] = useState(state.focusedDate);
  const [focus, setFocus] = useState<{ selector: string; byKey?: boolean }>();
  useEffect(() => {
    if (focus)
      focusIn(header.current?.parentElement, focus.selector, focus.byKey);
  }, [focus]);

  const bounds = { min: state.minValue, max: state.maxValue };
  const shown = view === 'days' ? state.focusedDate : at;
  const open = (next: JumpView, from: CalendarDate) => {
    setZoomed(view === 'years' ? 'in' : 'out');
    setAt(from);
    setView(next);
    setFocus({ selector: '.ui-calendar__grid--pick [tabindex="0"]' });
  };
  const toDays = () => {
    setZoomed('in');
    setView('days');
  };
  const back = (byKey = false) => {
    toDays();
    setFocus({ selector: `[data-view="${view}"]`, byKey });
  };
  /** Escape leaves the months or years, and only then the popup around the calendar. */
  const escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || view === 'days') return;
    event.preventDefault();
    event.stopPropagation();
    back(true);
  };
  const title = (field: 'month' | 'year', text: string) => (
    <button
      type="button"
      className="ui-button ui-button--ghost ui-button--sm ui-calendar__switch"
      data-view={`${field}s`}
      aria-label={`${fieldName(locale, field)}: ${text}`}
      aria-expanded={view === `${field}s`}
      onClick={() => (view === `${field}s` ? back() : open(`${field}s`, shown))}
    >
      {text}
    </button>
  );
  const grid =
    view === 'days'
      ? null
      : jumpGrid(
          view,
          at,
          locale,
          toCalendar(today(state.timeZone), at.calendar),
          pickedDates(state.value),
          bounds,
        );
  const arrow = (way: -1 | 1) =>
    grid && view !== 'days' ? (
      <button
        type="button"
        className={NAV}
        aria-label={arrowName(locale, view, way)}
        disabled={way < 0 ? !grid.canGoBack : !grid.canGoAhead}
        onClick={() => setAt(clamp(turn(at, view, way), bounds))}
      >
        <Chevron name={way < 0 ? 'chevron-left' : 'chevron-right'} />
      </button>
    ) : (
      <Button slot={way < 0 ? 'previous' : 'next'} className={NAV}>
        <Chevron name={way < 0 ? 'chevron-left' : 'chevron-right'} />
      </Button>
    );
  const zoom = zoomed && `ui-calendar__grid--${zoomed}`;
  return (
    <>
      <div className="ui-calendar__header" ref={header} onKeyDown={escape}>
        {arrow(-1)}
        <div className="ui-calendar__jump">
          {view !== 'years' && title('month', monthName(locale, shown))}
          {title(
            'year',
            grid && view === 'years' ? grid.title : yearName(locale, shown),
          )}
        </div>
        {arrow(1)}
      </div>
      {grid && view !== 'days' ? (
        <>
          <span id={id} className="ui-visually-hidden" aria-live="polite">
            {grid.title}
          </span>
          <table
            key={view}
            className={cx('ui-calendar__grid ui-calendar__grid--pick', zoom)}
            role="grid"
            aria-labelledby={id}
            onKeyDown={(event) => {
              const to = jumpKey(
                event.key,
                view,
                at,
                isRtl(event.currentTarget),
              );
              if (!to) return escape(event);
              event.preventDefault();
              event.stopPropagation();
              setAt(clamp(to, bounds));
              setFocus({
                selector: '.ui-calendar__grid--pick [tabindex="0"]',
                byKey: true,
              });
            }}
          >
            <tbody>
              {grid.rows.map((row) => (
                <tr key={row[0].name}>
                  {row.map((cell) => (
                    <td
                      key={cell.name}
                      role="gridcell"
                      aria-selected={cell.picked}
                    >
                      <button
                        type="button"
                        className={cx(
                          'ui-calendar__day',
                          cell.now && 'ui-calendar__day--today',
                          cell.picked && 'ui-calendar__day--selected',
                          cell.off && 'ui-calendar__day--disabled',
                        )}
                        tabIndex={cell.focused ? 0 : -1}
                        aria-label={cell.name}
                        aria-current={cell.now ? 'date' : undefined}
                        aria-disabled={cell.off || undefined}
                        onClick={() => {
                          if (cell.off) return;
                          const to = clamp(
                            view === 'years'
                              ? at.add({ years: cell.date.year - at.year })
                              : at.set({ month: cell.date.month }),
                            bounds,
                          );
                          if (view === 'years') return open('months', to);
                          state.setFocusedDate(to);
                          state.setFocused(true);
                          toDays();
                        }}
                      >
                        {cell.text}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <CalendarGrid className={cx('ui-calendar__grid', zoom)}>
          {(d) => <CalendarCell date={d} className={day(inRange)} />}
        </CalendarGrid>
      )}
    </>
  );
}

const limits = ({ min, max, isDisabled, label, className }: Shared) => ({
  'aria-label': label,
  className: cx('ui-calendar', className),
  minValue: date(min),
  maxValue: date(max),
  isDateUnavailable:
    isDisabled && ((d: DateValue) => isDisabled(toCalendarDate(d).toString())),
});

/**
 * A month grid to pick a date. Arrow keys move by day and week (flipped in Arabic), Page Up
 * and Down change the month. Dates are ISO strings, the same as a date input's value.
 * Language and first weekday follow the nearest I18nProvider, else the browser.
 *
 * ```tsx
 * <Calendar label="Delivery day" value={day} onChange={setDay} min="2026-11-19" />
 * ```
 */
export function Calendar({
  value,
  defaultValue,
  onChange,
  ...rest
}: CalendarProps) {
  return (
    <AriaCalendar
      {...limits(rest)}
      value={date(value)}
      defaultValue={date(defaultValue)}
      onChange={(d) => onChange?.(d.toString())}
    >
      <Month />
    </AriaCalendar>
  );
}

/**
 * A month grid to pick a range: the first click is the start, the second the end.
 *
 * ```tsx
 * <RangeCalendar label="Stay" value={stay} onChange={setStay} />
 * ```
 */
export function RangeCalendar({
  value,
  defaultValue,
  onChange,
  ...rest
}: RangeCalendarProps) {
  return (
    <AriaRangeCalendar
      {...limits(rest)}
      value={range(value)}
      defaultValue={range(defaultValue)}
      onChange={(r) =>
        r && onChange?.({ start: r.start.toString(), end: r.end.toString() })
      }
    >
      <Month inRange />
    </AriaRangeCalendar>
  );
}
