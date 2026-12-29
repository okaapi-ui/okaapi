import {
  getLocalTimeZone,
  parseDate,
  toCalendarDate,
  today,
  type CalendarDate,
  type DateValue,
} from '@internationalized/date';
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
  DatePickerCalendar,
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerContent,
  DatePickerField,
  DatePickerGrid,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerInput,
  DatePickerNext,
  DatePickerPrev,
  DatePickerRoot,
  DatePickerTrigger,
  DateRangePickerCalendar,
  DateRangePickerCell,
  DateRangePickerCellTrigger,
  DateRangePickerContent,
  DateRangePickerField,
  DateRangePickerGrid,
  DateRangePickerGridBody,
  DateRangePickerGridHead,
  DateRangePickerGridRow,
  DateRangePickerHeadCell,
  DateRangePickerHeader,
  DateRangePickerHeading,
  DateRangePickerInput,
  DateRangePickerNext,
  DateRangePickerPrev,
  DateRangePickerRoot,
  DateRangePickerTrigger,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
  injectCalendarRootContext,
  injectRangeCalendarRootContext,
} from 'reka-ui';
import {
  defineComponent,
  h,
  nextTick,
  ref,
  shallowRef,
  useId,
  type Component,
  type PropType,
  type VNodeChild,
} from 'vue';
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
  type JumpCell,
  type JumpView,
} from './calendar-jump.js';
import { Icon } from './content.js';
import { usePage } from './page.js';
import { useUiLabels } from './labels.js';

export interface DateRange {
  start: string;
  end: string;
}

/** ISO yyyy-mm-dd ↔ the date objects Reka works with. */
const toDate = (iso?: string | null) => (iso ? parseDate(iso) : undefined);
const toRange = (r?: DateRange | null) =>
  r ? { start: parseDate(r.start), end: parseDate(r.end) } : undefined;
const fromDate = (d?: DateValue | null) =>
  d ? toCalendarDate(d).toString() : null;
const unavailable =
  (isDisabled?: (iso: string) => boolean) =>
  (d: DateValue): boolean =>
    !!isDisabled?.(toCalendarDate(d).toString());

/** The same month view for every family of Reka parts (calendar, range calendar, pickers). */
type Family = 'Calendar' | 'RangeCalendar' | 'DatePicker' | 'DateRangePicker';
const PARTS: Record<string, Component> = {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
  DatePickerCalendar,
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerContent,
  DatePickerField,
  DatePickerGrid,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerInput,
  DatePickerNext,
  DatePickerPrev,
  DatePickerRoot,
  DatePickerTrigger,
  DateRangePickerCalendar,
  DateRangePickerCell,
  DateRangePickerCellTrigger,
  DateRangePickerContent,
  DateRangePickerField,
  DateRangePickerGrid,
  DateRangePickerGridBody,
  DateRangePickerGridHead,
  DateRangePickerGridRow,
  DateRangePickerHeadCell,
  DateRangePickerHeader,
  DateRangePickerHeading,
  DateRangePickerInput,
  DateRangePickerNext,
  DateRangePickerPrev,
  DateRangePickerRoot,
  DateRangePickerTrigger,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  RangeCalendarCell,
  RangeCalendarCellTrigger,
  RangeCalendarGrid,
  RangeCalendarGridBody,
  RangeCalendarGridHead,
  RangeCalendarGridRow,
  RangeCalendarHeadCell,
  RangeCalendarHeader,
  RangeCalendarHeading,
  RangeCalendarNext,
  RangeCalendarPrev,
  RangeCalendarRoot,
};
const part = (family: Family, name: string) => PARTS[`${family}${name}`];

interface CellSlot {
  dayValue: string;
  disabled: boolean;
  selected: boolean;
  today: boolean;
  outsideView: boolean;
  unavailable: boolean;
  selectionStart?: boolean;
  selectionEnd?: boolean;
}

const NAV = 'ui-button ui-button--ghost ui-button--sm ui-calendar__nav';

/**
 * The header and the days of one month. The month and the year in the title open the
 * months, or ten years at a time, in place of the days.
 */
const Month = defineComponent({
  props: {
    family: { type: String as PropType<Family>, required: true },
    inRange: Boolean,
    grid: {
      type: Array as PropType<{ value: unknown; rows: unknown[][] }[]>,
      required: true,
    },
    weekDays: { type: Array as PropType<string[]>, required: true },
  },
  setup(props) {
    const root =
      injectCalendarRootContext(null) ?? injectRangeCalendarRootContext();
    const page = usePage();
    const id = useId();
    const view = ref<'days' | JumpView>('days');
    const zoomed = ref('');
    const placeholder = () => toCalendarDate(root.placeholder.value);
    /** Where the jump has got to; the calendar itself moves only when a month is chosen. */
    const at = shallowRef(placeholder());
    const bounds = () => ({
      min: root.minValue.value,
      max: root.maxValue.value,
    });
    const focus = async (selector: string, byKey = false) => {
      await nextTick();
      focusIn(root.parentElement.value, selector, byKey);
    };
    const open = (next: JumpView, from: CalendarDate) => {
      zoomed.value = view.value === 'years' ? 'in' : 'out';
      at.value = from;
      view.value = next;
      focus('.ui-calendar__grid--pick [tabindex="0"]');
    };
    const toDays = (selector: string, byKey = false) => {
      zoomed.value = 'in';
      view.value = 'days';
      focus(selector, byKey);
    };
    const back = (byKey = false) =>
      toDays(`[data-view="${view.value}"]`, byKey);
    /** Escape leaves the months or years, and only then the popup around the calendar. */
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || view.value === 'days') return;
      event.preventDefault();
      event.stopPropagation();
      back(true);
    };
    const pickedDates = () => {
      const value = root.modelValue.value as
        | DateValue
        | DateValue[]
        | { start?: DateValue; end?: DateValue }
        | null
        | undefined;
      const list =
        value && 'start' in value
          ? [value.start, value.end]
          : Array.isArray(value)
            ? value
            : [value as DateValue | null | undefined];
      return list.flatMap((d) => (d ? [toCalendarDate(d)] : []));
    };
    const choose = (cell: JumpCell) => {
      if (cell.off) return;
      const years = view.value === 'years';
      const to = clamp(
        years
          ? at.value.add({ years: cell.date.year - at.value.year })
          : at.value.set({ month: cell.date.month }),
        bounds(),
      );
      if (years) return open('months', to);
      root.onPlaceholderChange(to);
      toDays('[data-reka-calendar-cell-trigger][tabindex="0"]');
    };
    const key = (event: KeyboardEvent) => {
      const to = jumpKey(
        event.key,
        view.value as JumpView,
        at.value,
        isRtl(event.currentTarget as Element),
      );
      if (!to) return escape(event);
      event.preventDefault();
      event.stopPropagation();
      at.value = clamp(to, bounds());
      focus('.ui-calendar__grid--pick [tabindex="0"]', true);
    };

    return () => {
      const P = (n: string) => part(props.family, n);
      const { inRange, weekDays } = props;
      const locale = page.locale.value;
      const now = view.value;
      const shown = now === 'days' ? placeholder() : at.value;
      const jump =
        now === 'days'
          ? null
          : jumpGrid(
              now,
              at.value,
              locale,
              today(getLocalTimeZone()),
              pickedDates(),
              bounds(),
            );
      const title = (field: 'month' | 'year', text: string) =>
        h(
          'button',
          {
            type: 'button',
            key: field,
            class:
              'ui-button ui-button--ghost ui-button--sm ui-calendar__switch',
            'data-view': `${field}s`,
            'aria-label': `${fieldName(locale, field)}: ${text}`,
            'aria-expanded': now === `${field}s`,
            onClick: () =>
              now === `${field}s` ? back() : open(`${field}s`, shown),
          },
          text,
        );
      const arrow = (way: -1 | 1) => {
        const icon = () =>
          h(Icon, { name: way < 0 ? 'chevron-left' : 'chevron-right' });
        return jump && now !== 'days'
          ? h(
              'button',
              {
                type: 'button',
                class: NAV,
                'aria-label': arrowName(locale, now, way),
                disabled: way < 0 ? !jump.canGoBack : !jump.canGoAhead,
                onClick: () =>
                  (at.value = clamp(turn(at.value, now, way), bounds())),
              },
              icon(),
            )
          : h(P(way < 0 ? 'Prev' : 'Next'), { class: NAV }, icon);
      };
      const zoom = zoomed.value && `ui-calendar__grid--${zoomed.value}`;
      return [
        h(
          P('Header'),
          { class: 'ui-calendar__header', onKeydown: escape },
          () => [
            arrow(-1),
            jump
              ? h(
                  'h2',
                  {
                    id,
                    class: 'ui-calendar__title ui-visually-hidden',
                    'aria-live': 'polite',
                  },
                  jump.title,
                )
              : h(P('Heading'), {
                  class: 'ui-calendar__title ui-visually-hidden',
                  as: 'h2',
                }),
            h('div', { class: 'ui-calendar__jump' }, [
              now !== 'years' && title('month', monthName(locale, shown)),
              title(
                'year',
                jump && now === 'years' ? jump.title : yearName(locale, shown),
              ),
            ]),
            arrow(1),
          ],
        ),
        ...(jump
          ? [
              h(
                'table',
                {
                  key: now,
                  class: ['ui-calendar__grid ui-calendar__grid--pick', zoom],
                  role: 'grid',
                  'aria-labelledby': id,
                  onKeydown: key,
                },
                h(
                  'tbody',
                  jump.rows.map((row) =>
                    h(
                      'tr',
                      { key: row[0].name },
                      row.map((cell) =>
                        h(
                          'td',
                          {
                            key: cell.name,
                            role: 'gridcell',
                            'aria-selected': cell.picked,
                          },
                          h(
                            'button',
                            {
                              type: 'button',
                              class: [
                                'ui-calendar__day',
                                cell.now && 'ui-calendar__day--today',
                                cell.picked && 'ui-calendar__day--selected',
                                cell.off && 'ui-calendar__day--disabled',
                              ],
                              tabindex: cell.focused ? 0 : -1,
                              'aria-label': cell.name,
                              'aria-current': cell.now ? 'date' : undefined,
                              'aria-disabled': cell.off || undefined,
                              onClick: () => choose(cell),
                            },
                            cell.text,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ]
          : [
              ...props.grid.map((m) =>
                h(
                  P('Grid'),
                  { key: 'days', class: ['ui-calendar__grid', zoom] },
                  () => [
                    h(P('GridHead'), null, () =>
                      h(P('GridRow'), null, () =>
                        weekDays.map((d) =>
                          h(P('HeadCell'), { key: d }, () => d),
                        ),
                      ),
                    ),
                    h(P('GridBody'), null, () =>
                      m.rows.map((week, w) =>
                        h(P('GridRow'), { key: w }, () =>
                          week.map((d) =>
                            h(P('Cell'), { key: String(d), date: d }, () =>
                              h(
                                P('CellTrigger'),
                                { day: d, month: m.value },
                                {
                                  default: (s: CellSlot) => {
                                    const middle =
                                      inRange &&
                                      !s.selectionStart &&
                                      !s.selectionEnd;
                                    return h(
                                      'span',
                                      {
                                        class: [
                                          'ui-calendar__day',
                                          s.today && 'ui-calendar__day--today',
                                          s.selected &&
                                            (middle
                                              ? 'ui-calendar__day--in-range'
                                              : 'ui-calendar__day--selected'),
                                          (s.disabled || s.unavailable) &&
                                            'ui-calendar__day--disabled',
                                          s.outsideView &&
                                            'ui-calendar__day--outside',
                                        ],
                                      },
                                      s.dayValue,
                                    );
                                  },
                                },
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ]),
      ];
    };
  },
});

function month(
  family: Family,
  inRange: boolean,
  slot: { grid: { value: unknown; rows: unknown[][] }[]; weekDays: string[] },
): VNodeChild {
  return h(Month, {
    family,
    inRange,
    grid: slot.grid,
    weekDays: slot.weekDays,
  });
}

const sharedProps = {
  /** Names the calendar grid. */
  label: { type: String, required: true },
  min: String,
  max: String,
  /** Days to block, such as closed days: return true to disable. */
  isDisabled: Function as PropType<(date: string) => boolean>,
} as const;

export interface CalendarProps {
  modelValue?: string | null;
  label: string;
  min?: string;
  max?: string;
  isDisabled?: (date: string) => boolean;
}

/** A month to pick one day from. v-model is an ISO date string ("2026-11-23"). */
export const Calendar = defineComponent({
  name: 'UiCalendar',
  props: { modelValue: String as PropType<string | null>, ...sharedProps },
  emits: { 'update:modelValue': (_date: string) => true },
  setup(props, { emit }) {
    const page = usePage();
    return () =>
      h(
        CalendarRoot,
        {
          dir: page.dir.value,
          locale: page.locale.value,
          class: 'ui-calendar',
          'aria-label': props.label,
          modelValue: toDate(props.modelValue),
          minValue: toDate(props.min),
          maxValue: toDate(props.max),
          isDateUnavailable: unavailable(props.isDisabled),
          weekdayFormat: 'short',
          'onUpdate:modelValue': (d?: DateValue) => {
            const iso = fromDate(d);
            if (iso) emit('update:modelValue', iso);
          },
        },
        {
          default: (slot: Parameters<typeof month>[2]) =>
            month('Calendar', false, slot),
        },
      );
  },
});

export interface RangeCalendarProps {
  modelValue?: DateRange | null;
  label: string;
  min?: string;
  max?: string;
  isDisabled?: (date: string) => boolean;
}

/** A month to pick a start and an end day from. v-model is { start, end } in ISO dates. */
export const RangeCalendar = defineComponent({
  name: 'UiRangeCalendar',
  props: { modelValue: Object as PropType<DateRange | null>, ...sharedProps },
  emits: { 'update:modelValue': (_range: DateRange) => true },
  setup(props, { emit }) {
    const page = usePage();
    return () =>
      h(
        RangeCalendarRoot,
        {
          dir: page.dir.value,
          locale: page.locale.value,
          class: 'ui-calendar',
          'aria-label': props.label,
          modelValue: toRange(props.modelValue),
          minValue: toDate(props.min),
          maxValue: toDate(props.max),
          isDateUnavailable: unavailable(props.isDisabled),
          weekdayFormat: 'short',
          'onUpdate:modelValue': (r: {
            start?: DateValue;
            end?: DateValue;
          }) => {
            const start = fromDate(r?.start);
            const end = fromDate(r?.end);
            if (start && end) emit('update:modelValue', { start, end });
          },
        },
        {
          default: (slot: Parameters<typeof month>[2]) =>
            month('RangeCalendar', true, slot),
        },
      );
  },
});

const message = (kind: 'hint' | 'error', id: string, text?: string) =>
  text
    ? h(
        'p',
        {
          class: `ui-field__${kind}`,
          id: `${id}-${kind}`,
          ...(kind === 'error' ? { role: 'alert' } : {}),
        },
        text,
      )
    : null;

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') ||
  undefined;

/** The typed date: one segment per part (day, month, year), in the reader's locale order. */
function segments(
  family: 'DatePicker' | 'DateRangePicker',
  list: { part: string; value: string }[],
  type?: 'start' | 'end',
) {
  return list.map((s, i) =>
    h(
      part(family, 'Input'),
      {
        key: `${s.part}-${i}`,
        part: s.part,
        type,
        class: 'ui-date-input__segment',
        'data-type': s.part,
      },
      () => s.value,
    ),
  );
}

export interface DatePickerProps {
  modelValue?: string | DateRange | null;
  label: string;
  /** 'range' picks a start and an end date; v-model is then { start, end }. */
  selection?: 'single' | 'range';
  min?: string;
  max?: string;
  isDisabled?: (date: string) => boolean;
  hint?: string;
  error?: string;
  /** Accessible name of the calendar button; pass the translated text. */
  calendarLabel?: string;
  rangeStartLabel?: string;
  rangeEndLabel?: string;
  disabled?: boolean;
  name?: string;
  testId?: string;
}

/** A typed date with a calendar button. Typing works in every locale; the calendar is optional. */
export const DatePicker = defineComponent({
  name: 'UiDatePicker',
  props: {
    modelValue: [String, Object] as PropType<string | DateRange | null>,
    ...sharedProps,
    selection: {
      type: String as PropType<'single' | 'range'>,
      default: 'single',
    },
    hint: String,
    error: String,
    calendarLabel: String,
    rangeStartLabel: String,
    rangeEndLabel: String,
    disabled: Boolean,
    name: String,
    testId: String,
  },
  emits: {
    'update:modelValue': (_value: string | DateRange | null) => true,
  },
  setup(props, { emit }) {
    const page = usePage();
    const uiLabels = useUiLabels();
    const id = useId();
    const open = ref(false);
    return () => {
      const range = props.selection === 'range';
      const family = range ? 'DateRangePicker' : 'DatePicker';
      const P = (n: string) => part(family, n);
      return h(
        'div',
        {
          class: [
            'ui-field ui-date-picker',
            props.error && 'ui-field--invalid',
          ],
        },
        [
          h(
            'span',
            { class: 'ui-field__label', id: `${id}-label` },
            props.label,
          ),
          h(
            P('Root'),
            {
              dir: page.dir.value,
              locale: page.locale.value,
              id,
              open: open.value,
              'onUpdate:open': (v: boolean) => (open.value = v),
              modelValue: range
                ? toRange(props.modelValue as DateRange | null)
                : toDate(props.modelValue as string | null),
              'onUpdate:modelValue': (v: unknown) => {
                if (range) {
                  const r = v as
                    { start?: DateValue; end?: DateValue } | undefined;
                  const start = fromDate(r?.start);
                  const end = fromDate(r?.end);
                  emit(
                    'update:modelValue',
                    start && end ? { start, end } : null,
                  );
                } else emit('update:modelValue', fromDate(v as DateValue));
              },
              granularity: 'day',
              minValue: toDate(props.min),
              maxValue: toDate(props.max),
              isDateUnavailable: unavailable(props.isDisabled),
              disabled: props.disabled,
              name: props.name,
              weekdayFormat: 'short',
            },
            () => [
              h(
                P('Field'),
                {
                  class: 'ui-input-group',
                  'aria-labelledby': `${id}-label`,
                  'aria-describedby': describedBy(id, props.hint, props.error),
                  'aria-invalid': props.error ? 'true' : undefined,
                  'data-testid': props.testId,
                },
                {
                  default: ({ segments: s }: { segments: unknown }) =>
                    range
                      ? [
                          h(
                            'span',
                            {
                              class: 'ui-date-input',
                              role: 'group',
                              'aria-label': `${props.label}: ${props.rangeStartLabel ?? uiLabels.value.startDate}`,
                            },
                            segments(
                              family,
                              (
                                s as {
                                  start: { part: string; value: string }[];
                                }
                              ).start,
                              'start',
                            ),
                          ),
                          h(
                            'span',
                            {
                              class: 'ui-date-picker__separator',
                              'aria-hidden': 'true',
                            },
                            '–',
                          ),
                          h(
                            'span',
                            {
                              class: 'ui-date-input',
                              role: 'group',
                              'aria-label': `${props.label}: ${props.rangeEndLabel ?? uiLabels.value.endDate}`,
                            },
                            segments(
                              family,
                              (s as { end: { part: string; value: string }[] })
                                .end,
                              'end',
                            ),
                          ),
                          trigger(),
                        ]
                      : [
                          h(
                            'span',
                            { class: 'ui-date-input' },
                            segments(
                              family,
                              s as { part: string; value: string }[],
                            ),
                          ),
                          trigger(),
                        ],
                },
              ),
              h(
                P('Content'),
                {
                  dir: page.dir.value,
                  side: 'bottom',
                  align: 'start',
                  sideOffset: 8,
                  class: 'ui-popover ui-date-picker__popover',
                  style: { zIndex: 'var(--ui-layer-popover)' },
                },
                () =>
                  h(
                    P('Calendar'),
                    { class: 'ui-calendar' },
                    {
                      default: (slot: Parameters<typeof month>[2]) =>
                        month(family, range, slot),
                    },
                  ),
              ),
            ],
          ),
          message('hint', id, props.hint),
          message('error', id, props.error),
        ],
      );

      function trigger() {
        return h(
          P('Trigger'),
          {
            class: 'ui-input-group__button',
            'aria-label': props.calendarLabel ?? uiLabels.value.chooseDate,
          },
          () => h(Icon, { name: 'calendar' }),
        );
      }
    };
  },
});

export interface NumberFieldProps {
  modelValue?: number | null;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** Intl.NumberFormat options: currency, percent, units. */
  formatOptions?: Intl.NumberFormatOptions;
  hint?: string;
  error?: string;
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
  name?: string;
  testId?: string;
}

/** A number with − and + buttons, formatted for the reader's locale. Arrow keys step it. */
export const NumberField = defineComponent({
  name: 'UiNumberField',
  props: {
    modelValue: { type: Number as PropType<number | null>, default: undefined },
    label: { type: String, required: true },
    min: Number,
    max: Number,
    step: Number,
    formatOptions: Object as PropType<Intl.NumberFormatOptions>,
    hint: String,
    error: String,
    decrementLabel: String,
    incrementLabel: String,
    disabled: Boolean,
    name: String,
    testId: String,
  },
  emits: { 'update:modelValue': (_value: number | null) => true },
  setup(props, { emit }) {
    const page = usePage();
    const uiLabels = useUiLabels();
    const id = useId();
    return () =>
      h(
        NumberFieldRoot,
        {
          locale: page.locale.value,
          id: `${id}-root`,
          class: [
            'ui-field ui-number-field',
            props.error && 'ui-field--invalid',
          ],
          modelValue: props.modelValue ?? undefined,
          'onUpdate:modelValue': (v: number | undefined) =>
            emit(
              'update:modelValue',
              v === undefined || Number.isNaN(v) ? null : v,
            ),
          min: props.min,
          max: props.max,
          step: props.step,
          formatOptions: props.formatOptions,
          disabled: props.disabled,
          name: props.name,
        },
        () => [
          h('label', { class: 'ui-field__label', for: id }, props.label),
          h('div', { class: 'ui-input-group' }, [
            h(
              NumberFieldDecrement,
              {
                class: 'ui-input-group__button',
                'aria-label': props.decrementLabel ?? uiLabels.value.decrease,
              },
              () => h(Icon, { name: 'minus' }),
            ),
            h(NumberFieldInput, {
              id,
              class: 'ui-input-group__input',
              'data-testid': props.testId,
              'aria-invalid': props.error ? 'true' : undefined,
              'aria-describedby': describedBy(id, props.hint, props.error),
            }),
            h(
              NumberFieldIncrement,
              {
                class: 'ui-input-group__button',
                'aria-label': props.incrementLabel ?? uiLabels.value.increase,
              },
              () => h(Icon, { name: 'plus' }),
            ),
          ]),
          message('hint', id, props.hint),
          message('error', id, props.error),
        ],
      );
  },
});

export interface SearchFieldProps {
  modelValue?: string;
  label: string;
  /** Keep the label for screen readers only, when a search icon and placeholder say enough. */
  hideLabel?: boolean;
  placeholder?: string;
  hint?: string;
  /** Accessible name of the clear button; pass the translated text. */
  clearLabel?: string;
  disabled?: boolean;
  name?: string;
  testId?: string;
}

/** A search input with a clear button. Enter fires @search; Escape clears. */
export const SearchField = defineComponent({
  name: 'UiSearchField',
  inheritAttrs: false,
  props: {
    modelValue: { type: String, default: '' },
    label: { type: String, required: true },
    hideLabel: Boolean,
    placeholder: String,
    hint: String,
    clearLabel: String,
    disabled: Boolean,
    name: String,
    testId: String,
  },
  emits: {
    'update:modelValue': (_value: string) => true,
    search: (_value: string) => true,
    blur: (_event: FocusEvent) => true,
  },
  setup(props, { attrs, emit }) {
    const uiLabels = useUiLabels();
    const id = useId();
    const input = ref<HTMLInputElement>();
    const value = ref(props.modelValue);
    const set = (v: string) => {
      value.value = v;
      emit('update:modelValue', v);
    };
    return () => {
      const current = props.modelValue || value.value;
      return h('div', { class: 'ui-field ui-search-field' }, [
        h(
          'label',
          {
            class: ['ui-field__label', props.hideLabel && 'ui-visually-hidden'],
            for: id,
          },
          props.label,
        ),
        h('div', { class: 'ui-input-group' }, [
          h(
            'span',
            { class: 'ui-input-group__addon', 'aria-hidden': 'true' },
            h(Icon, { name: 'search' }),
          ),
          h('input', {
            ...attrs,
            ref: input,
            id,
            type: 'search',
            class: 'ui-input-group__input',
            enterkeyhint: 'search',
            placeholder: props.placeholder,
            disabled: props.disabled,
            name: props.name,
            value: current,
            'data-testid': props.testId,
            'aria-describedby': props.hint ? `${id}-hint` : undefined,
            onInput: (e: Event) => set((e.target as HTMLInputElement).value),
            onKeydown: (e: KeyboardEvent) => {
              if (e.key === 'Enter') emit('search', current);
              else if (e.key === 'Escape' && current) {
                e.preventDefault();
                set('');
              }
            },
            onBlur: (e: FocusEvent) => emit('blur', e),
          }),
          current && !props.disabled
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'ui-input-group__button',
                  'aria-label': props.clearLabel ?? uiLabels.value.clearSearch,
                  onClick: () => {
                    set('');
                    input.value?.focus();
                  },
                },
                h(Icon, { name: 'x' }),
              )
            : null,
        ]),
        message('hint', id, props.hint),
      ]);
    };
  },
});
