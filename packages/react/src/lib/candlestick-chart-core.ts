// What a candlestick chart draws, without a framework: options in, a TanStack Charts definition,
// the legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import {
  barY,
  defineChart,
  lineY,
  link,
  ruleY,
  text,
  tickY,
} from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  FOCUS_RING,
  xFocus,
  GRID,
  NOTE,
  readAxis,
  readNumber,
  SURFACE,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartReference,
  type ChartWords,
  type ChartX,
  type LegendItem,
} from './chart-shared.js';

export interface CandlestickChartOptions {
  rows: readonly object[];
  /** The row field along the bottom: a Date or text. */
  x: string;
  /** The row fields with the four prices. */
  open?: string;
  high?: string;
  low?: string;
  close?: string;
  /** A line through the average of this many closing prices. */
  average?: number;
  references?: readonly ChartReference[];
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: ChartX) => string;
  formatY?: (y: number) => string;
  words: ChartWords;
  locale?: string;
  rtl?: boolean;
}

interface Candle {
  row: object;
  x: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

const UP = 'var(--ui-chart-4)';
const DOWN = 'var(--ui-chart-2)';

/** The average of the last `size` values, from the first place there are enough. */
export function movingAverage(
  values: readonly number[],
  size: number,
): (number | null)[] {
  return values.map((_, i) =>
    i + 1 < size
      ? null
      : values.slice(i + 1 - size, i + 1).reduce((sum, v) => sum + v, 0) / size,
  );
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildCandlestickChart(
  options: CandlestickChartOptions,
): ChartModel {
  const {
    rows,
    open = 'open',
    high = 'high',
    low = 'low',
    close = 'close',
    average,
    references = [],
    words,
    rtl = false,
  } = options;
  const { xOf, axisX, fullX, formatY } = readAxis({
    ...options,
    series: [{ key: close, label: words.chartClose }],
  });
  const place = (x: ChartX) =>
    x instanceof Date ? x.toISOString() : String(x);
  const candles = rows.flatMap((row): Candle[] => {
    const [o, h, l, c] = [open, high, low, close].map((k) =>
      readNumber(row, k),
    );
    return o === null || h === null || l === null || c === null
      ? []
      : [{ row, x: place(xOf(row)), open: o, high: h, low: l, close: c }];
  });
  const names = new Map(rows.map((row) => [place(xOf(row)), xOf(row)]));
  const rising = (c: Candle) => c.close >= c.open;
  const color = (c: Candle) => (rising(c) ? UP : DOWN);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [
    decorative(
      link(candles, {
        id: 'wicks',
        x1: 'x',
        x2: 'x',
        y1: 'low',
        y2: 'high',
        key: 'x',
        stroke: color,
        strokeWidth: 2,
      }),
    ),
    barY(candles, {
      id: 'bodies',
      x: 'x',
      y1: 'open',
      y2: 'close',
      // Rising is hollow and falling is filled: told apart without colour.
      fill: (c: Candle) => (rising(c) ? SURFACE : DOWN),
      stroke: color,
      strokeWidth: 2,
      maxThickness: 22,
    }),
    // A day that closes where it opened still shows.
    decorative(
      tickY(
        candles.filter((c) => c.open === c.close),
        {
          id: 'flat',
          x: 'x',
          y: 'close',
          key: 'x',
          stroke: UP,
          strokeWidth: 2,
          length: 14,
        },
      ),
    ),
  ];
  if (average) {
    const line = movingAverage(
      candles.map((c) => c.close),
      average,
    );
    marks.push(
      decorative(
        lineY(
          candles.map((c, i) => ({ x: c.x, y: line[i] })),
          {
            id: 'average',
            x: 'x',
            y: 'y',
            stroke: 'var(--ui-chart-1)',
            strokeWidth: 2.5,
          },
        ),
      ),
    );
  }
  references.forEach((r, i) =>
    marks.push(
      ruleY([r.value], {
        id: `reference-${i}`,
        stroke: TEXT,
        strokeOpacity: 1,
        strokeWidth: 1.5,
        strokeDasharray: '2 4',
      }),
      decorative(
        text(
          candles
            .slice(-1)
            .map((c) => ({ x: c.x, y: r.value, label: r.label })),
          {
            id: `reference-text-${i}`,
            x: 'x',
            y: 'y',
            text: 'label',
            anchor: 'end',
            dy: -10,
            fontWeight: 600,
            ...NOTE,
          },
        ),
      ),
    ),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: scaleBand<string>()
          .domain([...names.keys()])
          .padding(0.35),
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: {
            line: false,
            format: (x: string) => axisX(names.get(x) ?? x),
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
          ticks: { line: false, count: 5, format: formatY },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focus: xFocus(rtl),
    focusRing: FOCUS_RING,
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      content: (points: readonly { datum: Candle }[]) => {
        const c = points[0]?.datum;
        return c
          ? {
              title: fullX(names.get(c.x) ?? c.x),
              rows: [
                {
                  label: rising(c) ? words.chartRising : words.chartFalling,
                  value: '',
                  color: color(c),
                },
                { label: words.chartOpen, value: formatY(c.open) },
                { label: words.chartHigh, value: formatY(c.high) },
                { label: words.chartLow, value: formatY(c.low) },
                { label: words.chartClose, value: formatY(c.close) },
              ],
            }
          : { rows: [] };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  const key = (
    name: string,
    label: string,
    fill: string,
    stroke: string,
  ): LegendItem => ({
    key: name,
    label,
    color: stroke,
    fill,
    dash: '',
    shape: 'block',
    mark: { d: 'M9 1H19V11H9Z', fill, stroke },
    hidden: false,
  });
  return {
    definition,
    legend: [
      key('rising', words.chartRising, 'none', UP),
      key('falling', words.chartFalling, DOWN, DOWN),
    ],
    table: {
      head: [
        options.xLabel ?? '',
        words.chartOpen,
        words.chartHigh,
        words.chartLow,
        words.chartClose,
      ],
      rows: candles.map((c) => [
        fullX(names.get(c.x) ?? c.x),
        ...[c.open, c.high, c.low, c.close].map(formatY),
      ]),
    },
    patterns: [],
    empty: candles.length === 0,
    legendByDefault: true,
    sparkline: false,
  };
}
