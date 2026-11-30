// What a histogram draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart, rect, ruleX, text } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  GRID,
  NOTE,
  readNumber,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartReference,
  type ChartWords,
} from './chart-shared.js';

export interface HistogramChartOptions {
  rows: readonly object[];
  /** The row field with the number to count. */
  value: string;
  /** About how many bars. Defaults to a number that suits the data. */
  bins?: number;
  /** Marks the middle value. */
  median?: boolean;
  references?: readonly ChartReference[];
  xLabel?: string;
  yLabel?: string;
  formatValue?: (value: number) => string;
  words: ChartWords;
  locale?: string;
  rtl?: boolean;
}

interface Bin {
  from: number;
  to: number;
  count: number;
  row: object;
}

/** A round step: 1, 2, 2.5 or 5 times a power of ten. */
function roundStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  return (
    ([1, 2, 2.5, 5, 10].find((s) => raw <= s * power * 1.0001) ?? 10) * power
  );
}

/** Equal ranges with round edges, and how many values are in each. */
export function binsOf(values: readonly number[], wanted?: number): Bin[] {
  if (!values.length) return [];
  const low = Math.min(...values);
  const high = Math.max(...values);
  // Sturges: more values, more bars, slowly.
  const count = wanted ?? Math.ceil(Math.log2(values.length)) + 1;
  const step = low === high ? 1 : roundStep((high - low) / Math.max(count, 1));
  const start = Math.floor(low / step) * step;
  const size = Math.max(Math.floor((high - start) / step) + 1, 1);
  const bins = Array.from({ length: size }, (_, i): Bin => {
    // Rounded, so 0.1 + 0.2 does not show.
    const from = Number((start + i * step).toPrecision(12));
    const to = Number((start + (i + 1) * step).toPrecision(12));
    return { from, to, count: 0, row: { from, to } };
  });
  for (const v of values)
    bins[Math.min(Math.floor((v - start) / step + 1e-9), size - 1)].count++;
  for (const bin of bins) bin.row = { ...bin.row, count: bin.count };
  return bins;
}

/** The value below which a share of the sorted values falls. */
export function quantile(sorted: readonly number[], share: number): number {
  const at = (sorted.length - 1) * share;
  const low = Math.floor(at);
  const next = sorted[Math.min(low + 1, sorted.length - 1)];
  return sorted[low] + (next - sorted[low]) * (at - low);
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildHistogramChart(
  options: HistogramChartOptions,
): ChartModel {
  const {
    rows,
    words,
    median = false,
    references = [],
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const values = rows
    .flatMap((row) => readNumber(row, options.value) ?? [])
    .sort((a, b) => a - b);
  const bins = binsOf(values, options.bins);
  const most = Math.max(0, ...bins.map((b) => b.count));
  const range = (b: Bin) => `${formatValue(b.from)} – ${formatValue(b.to)}`;
  const guides = [
    ...references,
    ...(median && values.length
      ? [
          {
            value: quantile(values, 0.5),
            label: `${words.chartMedian} ${formatValue(quantile(values, 0.5))}`,
          },
        ]
      : []),
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [
    rect(bins, {
      id: 'bins',
      x1: 'from',
      x2: 'to',
      y1: () => 0,
      y2: 'count',
      key: (b: Bin) => String(b.from),
      fill: 'var(--ui-chart-1)',
      inset: 0.75,
      radius: 2,
      states: [
        { when: { focus: 'primary' }, style: { stroke: TEXT, strokeWidth: 3 } },
      ],
    }),
    ...guides.flatMap((r, i) => [
      ruleX([r.value], {
        id: `reference-${i}`,
        stroke: TEXT,
        strokeOpacity: 1,
        strokeWidth: 1.5,
        strokeDasharray: '2 4',
      }),
      decorative(
        text([{ x: r.value, y: most, label: r.label }], {
          id: `reference-text-${i}`,
          x: 'x',
          y: 'y',
          text: 'label',
          anchor: 'start',
          dx: rtl ? -6 : 6,
          dy: -12,
          fontWeight: 600,
          ...NOTE,
        }),
      ),
    ]),
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: bins.length
          ? scaleLinear().domain([bins[0].from, bins[bins.length - 1].to])
          : scaleLinear,
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: {
            line: false,
            values: [
              ...bins.map((b) => b.from),
              ...bins.slice(-1).map((b) => b.to),
            ],
            format: formatValue,
          },
          tickLabels: { ...TICK_LABELS, thin: true },
        },
      },
      y: {
        scale: scaleLinear,
        nice: true,
        grid: GRID,
        side: rtl ? 'right' : 'left',
        axis: {
          label: axisName(options.yLabel),
          line: false,
          ticks: {
            line: false,
            count: 5,
            format: (v: number) => (Number.isInteger(v) ? plain.format(v) : ''),
          },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focusRing: { radius: 0, strokeWidth: 0 },
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      anchor: 'point',
      content: (points: readonly { datum: Bin }[]) => {
        const b = points[0]?.datum;
        return b
          ? {
              title: range(b),
              rows: [
                {
                  label: options.yLabel ?? words.chartCount,
                  value: plain.format(b.count),
                  color: 'var(--ui-chart-1)',
                },
              ],
            }
          : { rows: [] };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  return {
    definition,
    legend: [],
    table: {
      head: [options.xLabel ?? '', options.yLabel ?? words.chartCount],
      rows: bins.map((b) => [range(b), plain.format(b.count)]),
    },
    patterns: [],
    empty: bins.length === 0,
    legendByDefault: false,
    sparkline: false,
  };
}
