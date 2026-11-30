// What a heatmap draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart, rect, text } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleBand } from '@tanstack/charts/scales/band';
import {
  axisName,
  readNumber,
  SURFACE,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartTable,
  type LegendItem,
} from './chart-shared.js';

export interface HeatmapChartOptions {
  rows: readonly object[];
  /** The row fields with the column, the line and the number of a cell. */
  x: string;
  y: string;
  value: string;
  /** Writes the number in each cell. Defaults to on for up to 60 cells. */
  valueLabels?: boolean;
  /** Where each of the five steps starts. Defaults to five equal steps. */
  steps?: readonly number[];
  /** The order of the columns and the lines. Defaults to the order they come in. */
  xOrder?: readonly string[];
  yOrder?: readonly string[];
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: string) => string;
  formatY?: (y: string) => string;
  formatValue?: (value: number) => string;
  locale?: string;
  rtl?: boolean;
}

interface Cell {
  row: object;
  x: string;
  y: string;
  amount: number;
  step: number;
}

const STEPS = 5;

/** Where each step starts: the given places, or five equal ones. */
export function stepStarts(
  values: readonly number[],
  given?: readonly number[],
): number[] {
  if (given?.length) return [...given].sort((a, b) => a - b).slice(0, STEPS);
  const low = Math.min(...values);
  const high = Math.max(...values);
  if (low === high) return [low];
  // Whole numbers get whole limits.
  const whole = values.every(Number.isInteger) && high - low >= STEPS;
  return Array.from({ length: STEPS }, (_, i) => {
    const start = low + ((high - low) * i) / STEPS;
    return whole ? Math.ceil(start) : start;
  });
}

/** The step a value is in, from 0. */
export function stepOf(value: number, starts: readonly number[]): number {
  let at = 0;
  starts.forEach((start, i) => {
    if (value >= start) at = i;
  });
  return at;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildHeatmapChart(options: HeatmapChartOptions): ChartModel {
  const { rows, locale = 'en', rtl = false } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const formatX = options.formatX ?? ((x: string) => x);
  const formatY = options.formatY ?? ((y: string) => y);
  const read = (row: object, key: string) =>
    String((row as Record<string, unknown>)[key]);

  const found = rows.flatMap((row) => {
    const amount = readNumber(row, options.value);
    return amount === null
      ? []
      : [{ row, x: read(row, options.x), y: read(row, options.y), amount }];
  });
  const xs = [
    ...(options.xOrder ?? new Set(rows.map((r) => read(r, options.x)))),
  ];
  const ys = [
    ...(options.yOrder ?? new Set(rows.map((r) => read(r, options.y)))),
  ];
  const starts = found.length
    ? stepStarts(
        found.map((c) => c.amount),
        options.steps,
      )
    : [];
  // Few steps use the far ends of the scale, so they stay easy to tell apart.
  const tone = (step: number) =>
    starts.length < 2
      ? 3
      : 1 + Math.round((step * (STEPS - 1)) / (starts.length - 1));
  const cells: Cell[] = found.map((c) => ({
    ...c,
    step: tone(stepOf(c.amount, starts)),
  }));
  const valueLabels = options.valueLabels ?? cells.length <= 60;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [1, 2, 3, 4, 5].map((step) =>
    rect(
      cells.filter((c) => c.step === step),
      {
        id: `cells-${step}`,
        x: 'x',
        y: 'y',
        key: (c: Cell) => `${c.x}\u0000${c.y}`,
        fill: `var(--ui-chart-heat-${step})`,
        inset: 1,
        radius: 3,
        states: [
          {
            when: { focus: 'primary' },
            style: { stroke: TEXT, strokeWidth: 3 },
          },
        ],
      },
    ),
  );
  if (valueLabels)
    marks.push(
      decorative(
        text(cells, {
          id: 'values',
          x: 'x',
          y: 'y',
          text: (c: Cell) => formatValue(c.amount),
          // Each step has a text colour that reaches 7:1 on it.
          fill: (c: Cell) => `var(--ui-chart-on-heat-${c.step})`,
          fontSize: 14,
        }),
      ),
    );

  const legend = starts.map((start, i): LegendItem => {
    const next = starts[i + 1];
    const color = `var(--ui-chart-heat-${tone(i)})`;
    return {
      key: String(i),
      label:
        next === undefined
          ? `${formatValue(start)}+`
          : `${formatValue(start)} – ${formatValue(next)}`,
      color,
      fill: color,
      dash: '',
      shape: 'block',
      hidden: false,
    };
  });

  const axis = (name: string | undefined, format: (v: string) => string) => ({
    label: axisName(name),
    line: false,
    ticks: { line: false, format },
    tickLabels: { ...TICK_LABELS, thin: true },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: { ...THEME, background: 'transparent' },
    scales: {
      x: {
        scale: scaleBand<string>().domain(xs),
        reverse: rtl,
        axis: axis(options.xLabel, formatX),
      },
      y: {
        scale: scaleBand<string>().domain(ys),
        side: rtl ? 'right' : 'left',
        axis: axis(options.yLabel, formatY),
      },
    },
    focusRing: { radius: 0, strokeWidth: 0, fill: SURFACE },
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      anchor: 'point',
      content: (points: readonly { datum: Cell }[]) => {
        const c = points[0]?.datum;
        return c
          ? {
              title: `${formatY(c.y)}, ${formatX(c.x)}`,
              rows: [
                {
                  label: '',
                  value: formatValue(c.amount),
                  color: `var(--ui-chart-heat-${c.step})`,
                },
              ],
            }
          : { rows: [] };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  const at = new Map(cells.map((c) => [`${c.x}\u0000${c.y}`, c.amount]));
  const table: ChartTable = {
    head: ['', ...xs.map(formatX)],
    rows: ys.map((y) => [
      formatY(y),
      ...xs.map((x) => {
        const amount = at.get(`${x}\u0000${y}`);
        return amount === undefined ? '–' : formatValue(amount);
      }),
    ]),
  };
  return {
    definition,
    legend,
    table,
    patterns: [],
    empty: cells.length === 0,
    legendByDefault: true,
    sparkline: false,
  };
}
