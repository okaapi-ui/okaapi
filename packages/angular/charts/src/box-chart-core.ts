// What a box plot draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { barY, defineChart, dot, link, tickY } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  FOCUS_RING,
  xFocus,
  GRID,
  readNumber,
  SURFACE,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartWords,
} from './chart-shared.js';
import { quantile } from './histogram-chart-core.js';

export interface BoxChartOptions {
  rows: readonly object[];
  /** The row fields with the group and the number. */
  group: string;
  value: string;
  /** A dot for each value far from the rest. */
  outliers?: boolean;
  /** The group to bring forward; the others turn grey. */
  highlight?: string;
  xLabel?: string;
  yLabel?: string;
  yMin?: number;
  yMax?: number;
  formatValue?: (value: number) => string;
  words: ChartWords;
  locale?: string;
  rtl?: boolean;
}

export interface Box {
  row: object;
  group: string;
  low: number;
  q1: number;
  median: number;
  q3: number;
  high: number;
  outliers: number[];
  count: number;
}

/** Tukey: the whiskers end at the last value within one and a half boxes. */
export function boxOf(group: string, all: readonly number[]): Box {
  const sorted = [...all].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const reach = 1.5 * (q3 - q1);
  const inside = sorted.filter((v) => v >= q1 - reach && v <= q3 + reach);
  return {
    row: { group, values: sorted },
    group,
    low: inside[0],
    q1,
    median: quantile(sorted, 0.5),
    q3,
    high: inside[inside.length - 1],
    outliers: sorted.filter((v) => v < q1 - reach || v > q3 + reach),
    count: sorted.length,
  };
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildBoxChart(options: BoxChartOptions): ChartModel {
  const {
    rows,
    words,
    outliers = true,
    highlight,
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const groups = new Map<string, number[]>();
  for (const row of rows) {
    const v = readNumber(row, options.value);
    if (v === null) continue;
    const key = String((row as Record<string, unknown>)[options.group]);
    groups.set(key, [...(groups.get(key) ?? []), v]);
  }
  const boxes = [...groups].map(([key, values]) => boxOf(key, values));
  const color = (b: { group: string }) =>
    highlight === undefined || b.group === highlight
      ? 'var(--ui-chart-1)'
      : 'var(--ui-chart-muted)';
  const line = {
    x1: 'group',
    x2: 'group',
    key: 'group',
    stroke: color,
    strokeWidth: 2,
  } as const;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [
    decorative(link(boxes, { id: 'down', ...line, y1: 'low', y2: 'q1' })),
    decorative(link(boxes, { id: 'up', ...line, y1: 'q3', y2: 'high' })),
    decorative(
      tickY(
        boxes.flatMap((b) => [
          { key: `${b.group} low`, group: b.group, at: b.low },
          { key: `${b.group} high`, group: b.group, at: b.high },
        ]),
        {
          id: 'ends',
          x: 'group',
          y: 'at',
          key: 'key',
          stroke: color,
          strokeWidth: 2,
          length: 18,
        },
      ),
    ),
    barY(boxes, {
      id: 'boxes',
      x: 'group',
      y1: 'q1',
      y2: 'q3',
      fill: (b: Box) => `color-mix(in oklab, ${color(b)} 22%, ${SURFACE})`,
      stroke: color,
      strokeWidth: 2,
      radius: 3,
      maxThickness: 72,
    }),
    decorative(
      tickY(boxes, {
        id: 'median',
        x: 'group',
        y: 'median',
        key: 'group',
        stroke: TEXT,
        strokeWidth: 3,
        length: 40,
      }),
    ),
  ];
  if (outliers)
    marks.push(
      decorative(
        dot(
          boxes.flatMap((b) =>
            b.outliers.map((at, i) => ({
              key: `${b.group} ${i}`,
              group: b.group,
              at,
            })),
          ),
          {
            id: 'outliers',
            x: 'group',
            y: 'at',
            key: 'key',
            r: 4,
            fill: SURFACE,
            stroke: TEXT,
            strokeWidth: 1.5,
          },
        ),
      ),
    );

  const domain =
    options.yMin !== undefined || options.yMax !== undefined
      ? ([
          options.yMin ?? Math.min(...boxes.map((b) => b.low)),
          options.yMax ?? Math.max(...boxes.map((b) => b.high)),
        ] as const)
      : null;
  const parts = (b: Box) =>
    [
      [words.chartHighest, b.high],
      [words.chartUpperQuarter, b.q3],
      [words.chartMedian, b.median],
      [words.chartLowerQuarter, b.q1],
      [words.chartLowest, b.low],
    ] as const;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: scaleBand<string>()
          .domain([...groups.keys()])
          .padding(0.4),
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: { line: false },
          tickLabels: { ...TICK_LABELS, thin: true },
        },
      },
      y: {
        scale: domain ? scaleLinear().domain(domain) : scaleLinear,
        nice: domain === null,
        grid: GRID,
        side: rtl ? 'right' : 'left',
        axis: {
          label: axisName(options.yLabel),
          line: false,
          ticks: { line: false, count: 5, format: formatValue },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focus: xFocus(rtl),
    focusRing: FOCUS_RING,
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      content: (points: readonly { datum: Box }[]) => {
        const b = points[0]?.datum;
        return b
          ? {
              title: b.group,
              rows: parts(b).map(([label, v]) => ({
                label,
                value: formatValue(v),
              })),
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
      head: [
        options.xLabel ?? '',
        words.chartLowest,
        words.chartLowerQuarter,
        words.chartMedian,
        words.chartUpperQuarter,
        words.chartHighest,
        words.chartOutliers,
      ],
      rows: boxes.map((b) => [
        b.group,
        ...[b.low, b.q1, b.median, b.q3, b.high].map(formatValue),
        b.outliers.map(formatValue).join(', ') || '–',
      ]),
    },
    patterns: [],
    empty: boxes.length === 0,
    legendByDefault: false,
    sparkline: false,
  };
}
