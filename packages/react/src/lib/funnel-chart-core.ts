// What a funnel draws, without a framework: options in, a TanStack Charts definition, the legend
// and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart, rect, text } from '@tanstack/charts';
import { areaX } from '@tanstack/charts/area-x';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  NOTE,
  readNumber,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartWords,
} from './chart-shared.js';

export interface FunnelChartOptions {
  rows: readonly object[];
  /** The row fields with the step's name and its number, in the order of the steps. */
  name: string;
  value: string;
  /** The name of the step to bring forward; the others turn grey. */
  highlight?: string;
  formatValue?: (value: number) => string;
  nameLabel?: string;
  valueLabel?: string;
  words: ChartWords;
  locale?: string;
  rtl?: boolean;
}

interface Step {
  row: object;
  name: string;
  amount: number;
  /** Of the first step, and of the one before. */
  share: number;
  kept: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Half the height of a step, where 1 is the distance between two. */
const HALF = 0.36;

/** The steps with how much is left, of the first and of the one before. */
export function stepsOf(
  rows: readonly object[],
  name: string,
  value: string,
): Step[] {
  const amounts = rows.map((row) => Math.max(readNumber(row, value) ?? 0, 0));
  return rows.map((row, i) => ({
    row,
    name: String((row as Record<string, unknown>)[name]),
    amount: amounts[i],
    share: amounts[0] ? amounts[i] / amounts[0] : 0,
    kept: i === 0 ? 1 : amounts[i - 1] ? amounts[i] / amounts[i - 1] : 0,
    left: -amounts[i] / 2,
    right: amounts[i] / 2,
    top: i - HALF,
    bottom: i + HALF,
  }));
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildFunnelChart(options: FunnelChartOptions): ChartModel {
  const { rows, highlight, words, locale = 'en', rtl = false } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const steps = stepsOf(rows, options.name, options.value);
  const most = Math.max(0, ...steps.map((s) => s.amount));
  const color = (s: Step) =>
    highlight === undefined || s.name === highlight
      ? 'var(--ui-chart-1)'
      : 'var(--ui-chart-muted)';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks: [
      // Between two steps, the part that narrows.
      ...steps.slice(1).map((s, i) => {
        const before = steps[i];
        return decorative(
          areaX(
            [
              { y: before.bottom, left: before.left, right: before.right },
              { y: s.top, left: s.left, right: s.right },
            ],
            {
              id: `neck-${i}`,
              y: 'y',
              x1: 'left',
              x2: 'right',
              fill: 'var(--ui-chart-band)',
              fillOpacity: 1,
            },
          ),
        );
      }),
      ...steps.map((s, i) =>
        rect([s], {
          id: `step-${i}`,
          x1: 'left',
          x2: 'right',
          y1: 'top',
          y2: 'bottom',
          key: () => String(i),
          fill: color(s),
          radius: 3,
          states: [
            {
              when: { focus: 'primary' },
              style: { stroke: TEXT, strokeWidth: 3 },
            },
          ],
        }),
      ),
      decorative(
        text(steps, {
          id: 'values',
          x: () => most / 2,
          y: (s: Step) => (s.top + s.bottom) / 2,
          key: (s: Step) => s.name,
          text: (s: Step) =>
            `${formatValue(s.amount)} (${percent.format(s.share)})`,
          anchor: 'start',
          dx: rtl ? -12 : 12,
          ...NOTE,
        }),
      ),
    ],
    theme: THEME,
    scales: {
      x: {
        scale: scaleLinear().domain([-most / 2 || -1, most / 2 || 1]),
        reverse: rtl,
        axis: false,
      },
      y: {
        scale: scaleLinear().domain([-0.5, Math.max(steps.length, 1) - 0.5]),
        reverse: true,
        side: rtl ? 'right' : 'left',
        axis: {
          line: false,
          ticks: {
            line: false,
            values: steps.map((_, i) => i),
            format: (i: number) => steps[i]?.name ?? '',
          },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focusRing: { radius: 0, strokeWidth: 0 },
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      anchor: 'point',
      content: (points: readonly { datum: Step }[]) => {
        const s = points[0]?.datum;
        if (!s) return { rows: [] };
        const i = steps.indexOf(s);
        return {
          title: s.name,
          rows: [
            {
              label: options.valueLabel ?? words.chartValue,
              value: formatValue(s.amount),
              color: color(s),
            },
            { label: words.chartOfFirst, value: percent.format(s.share) },
            ...(i > 1
              ? [
                  {
                    label: steps[i - 1].name,
                    value: percent.format(s.kept),
                  },
                ]
              : []),
          ],
        };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  return {
    definition,
    legend: [],
    table: {
      head: [
        options.nameLabel ?? '',
        options.valueLabel ?? words.chartValue,
        words.chartOfFirst,
      ],
      rows: steps.map((s) => [
        s.name,
        formatValue(s.amount),
        percent.format(s.share),
      ]),
    },
    patterns: [],
    empty: most === 0,
    legendByDefault: false,
    sparkline: false,
  };
}
