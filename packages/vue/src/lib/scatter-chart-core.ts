// What a scatter or bubble chart draws, without a framework: options in, a TanStack Charts
// definition, the legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import {
  defineChart,
  dot,
  hexagon,
  lineY,
  ruleX,
  ruleY,
  text,
} from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  GRID,
  MUTED,
  NOTE,
  paint,
  readNumber,
  SURFACE,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartReference,
  type ChartTable,
} from './chart-shared.js';

export interface ScatterChartOptions {
  rows: readonly object[];
  /** The row fields with the numbers along the bottom and up the side. */
  x: string;
  y: string;
  /** The row field with a third number: the area of the bubble. */
  size?: string;
  /** The row field that sorts the points into groups, up to four. */
  group?: string;
  /** The row field with the name of a point, in the tooltip and the table. */
  name?: string;
  /** Writes the name beside each point. */
  nameLabels?: boolean;
  /** The straight line that fits the points best. */
  trend?: boolean;
  /** The group to bring forward; the others turn grey. */
  highlight?: string;
  hidden?: readonly string[];
  xReferences?: readonly ChartReference[];
  yReferences?: readonly ChartReference[];
  xLabel?: string;
  yLabel?: string;
  sizeLabel?: string;
  nameLabel?: string;
  groupLabel?: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  formatSize?: (size: number) => string;
  locale?: string;
  rtl?: boolean;
}

interface Spot {
  row: object;
  x: number;
  y: number;
  size: number | null;
  group: string;
  name: string;
}

/** Circle, ring, hexagon, hollow hexagon: groups differ without colour. */
const SHAPES = [
  'M14 1.5A4.5 4.5 0 1 1 13.99 1.5Z',
  'M14 1.5A4.5 4.5 0 1 1 13.99 1.5Z',
  'M14 1L18.3 3.5V8.5L14 11L9.7 8.5V3.5Z',
  'M14 1L18.3 3.5V8.5L14 11L9.7 8.5V3.5Z',
];
const SMALL = 5;
const LARGE = 26;

/** Least squares. Null when every point has the same x. */
export function fitLine(
  points: readonly { x: number; y: number }[],
): { slope: number; start: number } | null {
  const n = points.length;
  if (n < 2) return null;
  const mean = (pick: (p: { x: number; y: number }) => number) =>
    points.reduce((sum, p) => sum + pick(p), 0) / n;
  const mx = mean((p) => p.x);
  const my = mean((p) => p.y);
  const spread = points.reduce((sum, p) => sum + (p.x - mx) ** 2, 0);
  if (!spread) return null;
  const slope =
    points.reduce((sum, p) => sum + (p.x - mx) * (p.y - my), 0) / spread;
  return { slope, start: my - slope * mx };
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildScatterChart(options: ScatterChartOptions): ChartModel {
  const {
    rows,
    size,
    nameLabels = false,
    trend = false,
    hidden = [],
    xReferences = [],
    yReferences = [],
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const write = (v: number) => plain.format(v);
  const formatX = options.formatX ?? write;
  const formatY = options.formatY ?? write;
  const formatSize = options.formatSize ?? write;
  const words = (row: object, key?: string) =>
    key ? String((row as Record<string, unknown>)[key] ?? '') : '';

  const spots = rows.flatMap((row): Spot[] => {
    const x = readNumber(row, options.x);
    const y = readNumber(row, options.y);
    return x === null || y === null
      ? []
      : [
          {
            row,
            x,
            y,
            size: size ? readNumber(row, size) : null,
            group: words(row, options.group),
            name: words(row, options.name),
          },
        ];
  });
  const groups = [...new Set(spots.map((s) => s.group))];
  const { legend: painted } = paint(
    groups.map((key) => ({ key, label: key })),
    { hidden, highlight: options.highlight, patterns: false, shape: 'block' },
  );
  const hollow = (i: number) => i % 2 === 1;
  const legend = painted.map((item, i) => ({
    ...item,
    mark: {
      d: SHAPES[i % SHAPES.length],
      fill: hollow(i) ? 'none' : item.color,
      stroke: item.color,
    },
  }));
  const shown = legend.filter((g) => !g.hidden);
  const seen = spots.filter((s) => !hidden.includes(s.group));

  // The area, not the radius, stands for the number, or big ones look far too big.
  const most = Math.max(0, ...spots.map((s) => s.size ?? 0));
  const radius = (s: Spot) =>
    !size
      ? SMALL
      : s.size === null || s.size <= 0 || !most
        ? SMALL
        : Math.max(4, Math.sqrt(s.size / most) * LARGE);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [];
  const guide = {
    stroke: TEXT,
    strokeOpacity: 1,
    strokeWidth: 1.5,
    strokeDasharray: '2 4',
  };
  const xs = seen.map((s) => s.x);
  const ys = seen.map((s) => s.y);
  const far = options.xMax ?? Math.max(...xs);
  const top = options.yMax ?? Math.max(...ys);
  const label = { x: 'x', y: 'y', text: 'label', fontWeight: 600 } as const;
  yReferences.forEach((r, i) =>
    marks.push(
      ruleY([r.value], { id: `y-reference-${i}`, ...guide }),
      decorative(
        text([{ x: far, y: r.value, label: r.label }], {
          id: `y-reference-text-${i}`,
          ...label,
          anchor: 'end',
          dy: -10,
          ...NOTE,
        }),
      ),
    ),
  );
  xReferences.forEach((r, i) =>
    marks.push(
      ruleX([r.value], { id: `x-reference-${i}`, ...guide }),
      decorative(
        text([{ x: r.value, y: top, label: r.label }], {
          id: `x-reference-text-${i}`,
          ...label,
          anchor: 'start',
          dx: rtl ? -6 : 6,
          ...NOTE,
        }),
      ),
    ),
  );

  shown.forEach((g) => {
    const i = groups.indexOf(g.key);
    const own = seen
      .filter((s) => s.group === g.key)
      // Small bubbles on top of big ones, so none is lost.
      .sort((a, b) => radius(b) - radius(a));
    const look = {
      id: `points-${i}`,
      x: 'x',
      y: 'y',
      z: 'group',
      key: (s: Spot) => `${g.key}-${rows.indexOf(s.row)}`,
      r: radius,
      fill: hollow(i) ? SURFACE : g.color,
      fillOpacity: size ? 0.55 : 1,
      stroke: hollow(i) || size ? g.color : SURFACE,
      strokeWidth: hollow(i) ? 2 : 1.5,
    } as const;
    marks.push(i % 4 < 2 ? dot(own, look) : hexagon(own, look));
  });

  // The line has to stay on the plot too.
  const onTrend: number[] = [];
  if (trend) {
    const fit = fitLine(seen);
    if (fit) {
      const ends = [Math.min(...xs), Math.max(...xs)];
      onTrend.push(...ends.map((x) => fit.start + fit.slope * x));
      marks.push(
        decorative(
          lineY(
            ends.map((x) => ({ x, y: fit.start + fit.slope * x })),
            {
              id: 'trend',
              x: 'x',
              y: 'y',
              stroke: MUTED,
              strokeWidth: 2,
              strokeDasharray: '7 5',
            },
          ),
        ),
      );
    }
  }
  if (nameLabels)
    marks.push(
      decorative(
        text(seen, {
          id: 'names',
          x: 'x',
          y: 'y',
          text: 'name',
          dy: (s: Spot) => -radius(s) - 9,
          ...NOTE,
        }),
      ),
    );

  const span = (
    values: number[],
    min: number | undefined,
    max: number | undefined,
  ) => {
    const low = min ?? Math.min(...values);
    const high = max ?? Math.max(...values);
    // Room at the edges, so no point is cut.
    const pad = (high - low || 1) * (size || nameLabels ? 0.14 : 0.05);
    return [min ?? low - pad, max ?? high + pad] as const;
  };
  const number = (
    values: number[],
    min: number | undefined,
    max: number | undefined,
    name: string | undefined,
    format: (v: number) => string,
  ) => ({
    scale: values.length
      ? scaleLinear().domain(span(values, min, max))
      : scaleLinear,
    grid: GRID,
    axis: {
      label: axisName(name),
      line: BASELINE,
      ticks: { line: false, count: 5, format },
      tickLabels: TICK_LABELS,
    },
  });

  const colors = new Map(legend.map((g) => [g.key, g.color]));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    clip: false,
    scales: {
      x: {
        ...number(xs, options.xMin, options.xMax, options.xLabel, formatX),
        reverse: rtl,
      },
      y: {
        ...number(
          [...ys, ...onTrend],
          options.yMin,
          options.yMax,
          options.yLabel,
          formatY,
        ),
        side: rtl ? 'right' : 'left',
      },
    },
    focusRing: { radius: 8, strokeWidth: 3, fill: 'transparent', stroke: TEXT },
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      anchor: 'point',
      content: (points: readonly { datum: Spot }[]) => {
        const s = points[0]?.datum;
        if (!s) return { rows: [] };
        return {
          title: s.name || s.group,
          rows: [
            {
              label: options.xLabel ?? '',
              value: formatX(s.x),
              color: colors.get(s.group),
            },
            { label: options.yLabel ?? '', value: formatY(s.y) },
            ...(s.size === null
              ? []
              : [
                  {
                    label: options.sizeLabel ?? '',
                    value: formatSize(s.size),
                  },
                ]),
          ],
        };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  const table: ChartTable = {
    head: [
      ...(options.name ? [options.nameLabel ?? ''] : []),
      ...(options.group ? [options.groupLabel ?? ''] : []),
      options.xLabel ?? '',
      options.yLabel ?? '',
      ...(size ? [options.sizeLabel ?? ''] : []),
    ],
    rows: spots.map((s) => [
      ...(options.name ? [s.name] : []),
      ...(options.group ? [s.group] : []),
      formatX(s.x),
      formatY(s.y),
      ...(size ? [s.size === null ? '–' : formatSize(s.size)] : []),
    ]),
  };
  return {
    definition,
    legend,
    table,
    patterns: [],
    empty: spots.length === 0,
    legendByDefault: groups.length > 1,
    sparkline: false,
  };
}
