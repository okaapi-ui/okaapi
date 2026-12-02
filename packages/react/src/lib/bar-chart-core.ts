// What a bar chart draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import {
  barX,
  barY,
  defineChart,
  group,
  ruleX,
  ruleY,
  text,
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
  paint,
  readAxis,
  readNumber,
  seriesRows,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type AxisChartOptions,
  type ChartModel,
  type ChartReference,
  type ChartTable,
  type ChartValuePoint,
  type ChartX,
} from './chart-shared.js';

export type BarLayout = 'grouped' | 'stacked' | 'percent';

export interface BarChartOptions extends AxisChartOptions {
  layout?: BarLayout;
  /** Bars run along the reading direction: for long names. */
  horizontal?: boolean;
  /** By the total of each row. */
  sort?: 'ascending' | 'descending';
  /** Writes each value, or the total of each stack. Not for several bars side by side. */
  valueLabels?: boolean;
  references?: readonly ChartReference[];
}

interface Bar extends ChartValuePoint {
  /** Where the bar starts and ends on the value axis. */
  from: number;
  to: number;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildBarChart(options: BarChartOptions): ChartModel {
  const {
    series,
    layout = 'grouped',
    horizontal = false,
    sort,
    valueLabels = false,
    references = [],
    hidden,
    highlight,
    rtl = false,
  } = options;
  const { xOf, axisX, fullX, formatY, formatPercent, cell, empty } =
    readAxis(options);
  const { legend, patterns } = paint(series, {
    hidden,
    patterns: options.patterns,
    id: options.id,
    // Here highlight is a place along the axis, not a series.
    shape: 'block',
  });
  const shown = legend.filter((s) => !s.hidden);
  const total = (row: object) =>
    shown.reduce((sum, s) => sum + (readNumber(row, s.key) ?? 0), 0);
  const rows = sort
    ? [...options.rows].sort(
        (a, b) => (total(a) - total(b)) * (sort === 'ascending' ? 1 : -1),
      )
    : options.rows;
  // A band is found by its value, so a Date or a number becomes text here.
  const place = (x: ChartX) =>
    x instanceof Date ? x.toISOString() : String(x);
  const names = new Map(rows.map((row) => [place(xOf(row)), xOf(row)]));
  const stacked = layout !== 'grouped' && shown.length > 1;
  const percent = layout === 'percent';

  const bars: Bar[] = rows.flatMap((row) => {
    const whole = shown.reduce(
      (sum, s) => sum + Math.abs(readNumber(row, s.key) ?? 0),
      0,
    );
    let up = 0;
    let down = 0;
    return shown.flatMap((s): Bar[] => {
      const y = readNumber(row, s.key);
      if (y === null) return [];
      const size = percent ? (whole ? y / whole : 0) : y;
      const from = stacked ? (size < 0 ? down : up) : 0;
      if (size < 0) down += size;
      else up += size;
      return [
        { row, x: place(xOf(row)), y, series: s.key, from, to: from + size },
      ];
    });
  });

  const fills = new Map(shown.map((s) => [s.key, s.fill]));
  const fill = (bar: Bar) =>
    highlight !== undefined && bar.x !== highlight
      ? 'var(--ui-chart-muted)'
      : (fills.get(bar.series) ?? '');
  const keys = shown.map((s) => s.key);
  // Side by side, the first bar is on the reading side; stacked across, rows read downwards.
  const side = rtl && !horizontal ? [...keys].reverse() : keys;
  const look = {
    z: 'series',
    fill,
    radius: 3,
    maxThickness: 56,
    ...(stacked
      ? // The gap keeps neighbours apart without relying on their colours.
        { stroke: 'var(--ui-chart-surface, var(--ui-surface))', strokeWidth: 2 }
      : shown.length > 1
        ? {
            layout: group({
              scale: scaleBand<string>().domain(side).paddingInner(0.08),
            }),
          }
        : {}),
  } as const;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = horizontal
    ? [
        barX(bars, {
          id: 'bars',
          y: 'x',
          x1: 'from',
          x2: 'to',
          ...look,
        } as never),
      ]
    : [
        barY(bars, {
          id: 'bars',
          x: 'x',
          y1: 'from',
          y2: 'to',
          ...look,
        } as never),
      ];

  if (valueLabels && (stacked || shown.length === 1) && !percent) {
    const sums = rows.map((row) => ({
      x: place(xOf(row)),
      y: total(row),
      label: formatY(total(row)),
    }));
    // Past the end of the bar: outside it above zero, and below it under zero.
    const out = (s: { y: number }) => (s.y < 0 ? -1 : 1);
    marks.push(
      decorative(
        horizontal
          ? text(sums, {
              id: 'values',
              x: 'y',
              y: 'x',
              text: 'label',
              anchor: (s) => (s.y < 0 ? 'end' : 'start'),
              dx: (s) => out(s) * (rtl ? -8 : 8),
              ...NOTE,
            })
          : text(sums, {
              id: 'values',
              x: 'x',
              y: 'y',
              text: 'label',
              dy: (s) => -12 * out(s),
              ...NOTE,
            }),
      ),
    );
  }

  // A line at zero, so bars under it have something to hang from.
  if (bars.some((b) => b.to < 0)) {
    const zero = { id: 'zero', stroke: 'var(--ui-border)', strokeOpacity: 1 };
    marks.push(horizontal ? ruleX([0], zero) : ruleY([0], zero));
  }
  const first = rows.length ? place(xOf(rows[0])) : '';
  references.forEach((reference, i) => {
    const line = {
      id: `reference-${i}`,
      stroke: TEXT,
      strokeOpacity: 1,
      strokeWidth: 1.5,
      strokeDasharray: '2 4',
    };
    const note = {
      id: `reference-text-${i}`,
      text: 'label',
      fontWeight: 600,
      ...NOTE,
    } as const;
    const row = [
      { place: first, value: reference.value, label: reference.label },
    ];
    marks.push(
      horizontal
        ? ruleX([reference.value], line)
        : ruleY([reference.value], line),
      decorative(
        horizontal
          ? text(row, {
              ...note,
              x: 'value',
              y: 'place',
              anchor: 'start',
              dx: rtl ? -6 : 6,
              dy: -18,
            })
          : text(row, { ...note, x: 'place', y: 'value', dy: -10 }),
      ),
    );
  });

  const ends = bars.flatMap((b) => [b.from, b.to]);
  const domain =
    percent && !ends.some((v) => v < 0)
      ? ([0, 1] as const)
      : options.yMin !== undefined || options.yMax !== undefined
        ? ([
            options.yMin ?? Math.min(0, ...ends),
            options.yMax ?? Math.max(0, ...ends),
          ] as const)
        : null;
  const value = {
    scale: domain ? scaleLinear().domain(domain) : scaleLinear,
    nice: domain === null,
    grid: GRID,
    axis: {
      label: axisName(options.yLabel),
      line: false,
      ticks: {
        line: false,
        count: 5,
        format: (y: number) => (percent ? formatPercent(y) : formatY(y)),
      },
      tickLabels: TICK_LABELS,
    },
  };
  const bands = {
    scale: scaleBand<string>()
      .domain([...names.keys()])
      .padding(0.28),
    axis: {
      label: axisName(options.xLabel),
      line: BASELINE,
      ticks: {
        line: false,
        format: (x: string) => axisX(names.get(x) ?? x),
      },
      tickLabels: { ...TICK_LABELS, thin: !horizontal },
    },
  };
  const reading = rtl ? 'right' : 'left';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: horizontal
      ? {
          x: { ...value, reverse: rtl },
          y: { ...bands, side: reading },
        }
      : {
          x: { ...bands, reverse: rtl },
          y: { ...value, side: reading },
        },
    focus: horizontal ? 'group-y' : xFocus(rtl),
    focusRing: FOCUS_RING,
    tooltip: tooltipOf(rtl, (points) => ({
      title: points[0] ? fullX(names.get(String(points[0].x)) ?? '') : '',
      rows: seriesRows(points, legend, (p) => {
        const bar = p as Bar;
        return percent
          ? `${cell(p.y)} (${formatPercent(bar.to - bar.from)})`
          : cell(p.y);
      }),
    })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  const table: ChartTable = {
    head: [options.xLabel ?? '', ...series.map((s) => s.label)],
    rows: rows.map((row) => [
      fullX(xOf(row)),
      ...series.map((s) => cell(readNumber(row, s.key))),
    ]),
  };
  return {
    definition,
    legend,
    table,
    patterns,
    empty,
    legendByDefault: series.length > 1,
    sparkline: false,
  };
}
