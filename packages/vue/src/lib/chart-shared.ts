// What every chart shares, without a framework: how rows are read, colours and textures, the
// axes, the tooltip and the data table.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import type { ChartCurve, DomChartDefinition } from '@tanstack/charts';
import { focusGroupX } from '@tanstack/charts/focus';
import { tooltip } from '@tanstack/charts/tooltip';

export type ChartX = string | number | Date;
export type LineCurve = 'straight' | 'smooth' | 'step';
export type LineDash = 'solid' | 'dashed' | 'dotted' | 'dash-dot';
/** One of the four chart colours, or grey. */
export type ChartColor = 1 | 2 | 3 | 4 | 'muted';

/** One set of values. */
export interface ChartSeries {
  /** The row field with its numbers. Null is a missing value. */
  key: string;
  /** The translated name, in the legend, the tooltip and the table. */
  label: string;
  /** Defaults to its place, 1 to 4; from the fifth on, grey. */
  color?: ChartColor;
}

/** A level to compare with, such as a target: a line across the chart. */
export interface ChartReference {
  value: number;
  label: string;
}
/** A normal range: a soft strip across the chart. */
export interface ChartBand {
  from: number;
  to: number;
  label: string;
}
/** Something that happened: a line up the chart. */
export interface ChartEvent {
  x: ChartX;
  label: string;
}

/** A texture over a colour, so shapes differ without colour. */
export interface ChartPattern {
  id: string;
  color: string;
  kind: 'stripes' | 'dots' | 'grid';
}

export interface LegendItem {
  key: string;
  label: string;
  /** A CSS colour. */
  color: string;
  /** What a block is painted with: the colour, or a texture over it. */
  fill: string;
  /** SVG stroke-dasharray; empty is a solid line. */
  dash: string;
  shape: 'line' | 'block';
  /** A shape of its own, drawn in a 28 by 12 box. */
  mark?: { d: string; fill: string; stroke: string };
  hidden: boolean;
}

/** The data as words, for the table view. */
export interface ChartTable {
  head: string[];
  rows: string[][];
}

// TanStack's own types carry the row type through every mark; here rows are read by key.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyDefinition = DomChartDefinition<any, any, any>;

/** The built-in words charts use, from the kit's labels. */
export interface ChartWords {
  chartOther: string;
  chartValue: string;
  chartShare: string;
  chartIncrease: string;
  chartDecrease: string;
  chartTotal: string;
  chartRising: string;
  chartFalling: string;
  chartOpen: string;
  chartHigh: string;
  chartLow: string;
  chartClose: string;
  chartCount: string;
  chartLowest: string;
  chartLowerQuarter: string;
  chartMedian: string;
  chartUpperQuarter: string;
  chartHighest: string;
  chartOutliers: string;
  chartOfFirst: string;
}

/** Everything a component needs to draw one chart. */
export interface ChartModel {
  definition: AnyDefinition;
  legend: LegendItem[];
  table: ChartTable;
  patterns: ChartPattern[];
  /** Nothing to draw. */
  empty: boolean;
  /** Whether the legend shows when the caller does not say. */
  legendByDefault: boolean;
  sparkline: boolean;
  /** The row of a point, when it is not its `row`. */
  rowOf?: (datum: unknown) => object | undefined;
  /** Said after the name of the chart, when the drawing is one value. */
  summary?: string;
}

/** A value on the chart: its row and its number. */
export interface ChartValuePoint {
  row: object;
  x: ChartX;
  y: number | null;
  series: string;
}

/** Options every chart with two axes takes. */
export interface AxisChartOptions {
  rows: readonly object[];
  x: string;
  series: readonly ChartSeries[];
  highlight?: string;
  hidden?: readonly string[];
  xLabel?: string;
  yLabel?: string;
  yMin?: number;
  yMax?: number;
  formatX?: (x: ChartX) => string;
  formatY?: (y: number) => string;
  locale?: string;
  rtl?: boolean;
  /** Turns the textures off: only where something else tells the shapes apart. */
  patterns?: boolean;
  /** Keeps texture ids apart when several charts share a page. */
  id?: string;
}

export const DASH: Record<LineDash, string> = {
  solid: '',
  dashed: '7 5',
  dotted: '1.5 5',
  'dash-dot': '10 4 2 4',
};
export const DASHES: LineDash[] = ['solid', 'dashed', 'dotted', 'dash-dot'];
const KINDS = [null, 'stripes', 'dots', 'grid'] as const;
export const TEXT = 'var(--ui-text)';
export const MUTED = 'var(--ui-text-muted)';
export const SURFACE = 'var(--ui-chart-surface, var(--ui-surface))';
const DAY = 86_400_000;

export const THEME = {
  foreground: TEXT,
  muted: MUTED,
  grid: 'var(--ui-divider)',
  background: 'transparent',
};
export const TICK_LABELS = { fontSize: 14, opacity: 1 };
export const GRID = { stroke: 'var(--ui-divider)', strokeOpacity: 1 };
export const BASELINE = { stroke: 'var(--ui-border)', strokeOpacity: 1 };
export const FOCUS_RING = { radius: 6, strokeWidth: 3, fill: SURFACE };

/** Right to left, the keyboard starts on the first value, at the right edge, and Home and End
 * follow it. The order runs right to left, so the frame swaps the arrows (rtlArrows) to keep each
 * one moving the way it points. */
export const focusGroupXRtl: typeof focusGroupX = {
  ...focusGroupX,
  navigation: (points) => focusGroupX.navigation(points).reverse(),
};
export const xFocus = (rtl: boolean) => (rtl ? focusGroupXRtl : 'group-x');

const SWAPPED: Record<string, string> = {
  ArrowLeft: 'ArrowRight',
  ArrowRight: 'ArrowLeft',
};
/** Keydown around a chart, in the capture phase: see focusGroupXRtl. */
export function rtlArrows(
  event: KeyboardEvent,
  definition: { focus?: unknown },
): void {
  const key = SWAPPED[event.key];
  if (!key || !event.isTrusted || definition.focus !== focusGroupXRtl) return;
  event.stopPropagation();
  event.preventDefault();
  event.target?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
}
/** Text on a chart: readable size, full contrast. */
export const NOTE = { fill: TEXT, fontSize: 14 } as const;

export const axisName = (name?: string) =>
  name
    ? { text: name, fontSize: 14, fontWeight: 600, fill: MUTED, opacity: 1 }
    : undefined;

type Pixel = readonly [number, number];

/** Monotone cubic: passes through every point and never rises above or dips below the data. */
export function smoothPath(points: readonly Pixel[]): string {
  const n = points.length;
  if (n < 3) return straightPath(points);
  const slope = (i: number) =>
    (points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0] || 1);
  const tangent = points.map((_, i) => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const a = slope(i - 1);
    const b = slope(i);
    // Fritsch and Carlson: flat at a peak, and limited elsewhere.
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let path = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const third = (x1 - x0) / 3;
    path += `C${x0 + third},${y0 + third * tangent[i]},${x1 - third},${y1 - third * tangent[i + 1]},${x1},${y1}`;
  }
  return path;
}

function straightPath(points: readonly Pixel[]): string {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');
}

/** Holds each value until the next one. */
export function stepPath(points: readonly Pixel[]): string {
  return points.map(([x, y], i) => (i ? `H${x}V${y}` : `M${x},${y}`)).join('');
}

export function curveOf(name: LineCurve): ChartCurve | undefined {
  if (name === 'straight') return undefined;
  if (name === 'smooth')
    return {
      line: smoothPath,
      area: (top, bottom) =>
        `${smoothPath(top)}L${smoothPath([...bottom].reverse()).slice(1)}Z`,
    };
  // Backwards, the lower edge goes up or down first and then along.
  const back = (points: readonly Pixel[]) =>
    [...points]
      .reverse()
      .map(([x, y], i, all) => (i ? `V${y}H${x}` : `L${x},${all[0][1]}`))
      .join('');
  return {
    line: stepPath,
    area: (top, bottom) => `${stepPath(top)}${back(bottom)}Z`,
  };
}

/** Dates are read in UTC, so a chart looks the same in every time zone. */
function dateFormats(xs: ChartX[], locale: string) {
  const times = xs.map(Number);
  const days = (Math.max(...times) - Math.min(...times)) / DAY;
  const axis: Intl.DateTimeFormatOptions =
    days > 1100
      ? { year: 'numeric' }
      : days > 62
        ? { month: 'short' }
        : days > 2
          ? { day: 'numeric', month: 'short' }
          : { hour: 'numeric', minute: '2-digit' };
  const full: Intl.DateTimeFormatOptions =
    days > 2
      ? { day: 'numeric', month: 'short', year: 'numeric' }
      : { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };
  const make = (o: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(locale, { ...o, timeZone: 'UTC' });
    return (x: ChartX) => f.format(x as Date);
  };
  return { axis: make(axis), full: make(full) };
}

export function readNumber(row: object, key: string): number | null {
  const value = (row as Record<string, unknown>)[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Colour and texture of each series or slice, by place. */
export function paint(
  items: readonly { key: string; label: string; color?: ChartColor }[],
  options: {
    highlight?: string;
    hidden?: readonly string[];
    patterns?: boolean;
    id?: string;
    shape: LegendItem['shape'];
    dashes?: readonly (LineDash | undefined)[];
  },
): { legend: LegendItem[]; patterns: ChartPattern[] } {
  const patterns: ChartPattern[] = [];
  const legend = items.map((item, i): LegendItem => {
    const faded =
      options.highlight !== undefined && item.key !== options.highlight;
    const place = item.color ?? (i < 4 ? ((i + 1) as ChartColor) : 'muted');
    const tone = faded ? 'muted' : place;
    const color = `var(--ui-chart-${tone})`;
    const kind =
      options.patterns === false || items.length < 2 || options.highlight
        ? null
        : KINDS[i % KINDS.length];
    const id = `${options.id ?? 'ui-chart'}-fill-${i}`;
    if (kind && options.shape === 'block') patterns.push({ id, color, kind });
    return {
      key: item.key,
      label: item.label,
      color,
      fill: kind && options.shape === 'block' ? `url(#${id})` : color,
      dash: DASH[options.dashes?.[i] ?? DASHES[i % DASHES.length]],
      shape: options.shape,
      hidden: options.hidden?.includes(item.key) ?? false,
    };
  });
  return { legend, patterns };
}

/** The x values and how they and the numbers are written. */
export function readAxis(options: AxisChartOptions) {
  const { rows, locale = 'en' } = options;
  const xOf = (row: object) =>
    (row as Record<string, unknown>)[options.x] as ChartX;
  const xs = rows.map(xOf);
  const isDate = xs[0] instanceof Date;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  });
  const formatY = options.formatY ?? ((y: number) => plain.format(y));
  const dates = isDate ? dateFormats(xs, locale) : null;
  const asText = (x: ChartX) =>
    typeof x === 'number' ? plain.format(x) : String(x);
  return {
    xOf,
    xs,
    isDate,
    isNumber: typeof xs[0] === 'number',
    formatY,
    formatPercent: (y: number) => percent.format(y),
    axisX: options.formatX ?? dates?.axis ?? asText,
    fullX: options.formatX ?? dates?.full ?? asText,
    cell: (y: number | null) => (y === null ? '–' : formatY(y)),
    empty: !options.series.some((s) =>
      rows.some((row) => readNumber(row, s.key) !== null),
    ),
  };
}

/** A tooltip with a heading and one line per value, in the order of the legend. */
export function tooltipOf(
  rtl: boolean,
  content: (points: readonly ChartValuePoint[]) => {
    title?: string;
    rows: { label: string; value: string; color?: string }[];
  },
) {
  return {
    use: tooltip,
    className: 'ui-chart__tooltip',
    anchor: 'group-center',
    placement: rtl
      ? ['left', 'right', 'top', 'bottom']
      : ['right', 'left', 'top', 'bottom'],
    content: (points: readonly { datum: ChartValuePoint }[]) =>
      content(points.map((p) => p.datum)),
  };
}

/** The same tooltip rows for every chart with series. */
export function seriesRows(
  points: readonly ChartValuePoint[],
  legend: readonly LegendItem[],
  write: (point: ChartValuePoint) => string,
) {
  return legend.flatMap((item) =>
    points
      .filter((p) => p.series === item.key)
      .map((p) => ({ label: item.label, value: write(p), color: item.color })),
  );
}
