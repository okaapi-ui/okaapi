// What a combo chart draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import {
  barY,
  defineChart,
  dot,
  group,
  lineY,
  ruleY,
  text,
} from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  curveOf,
  DASH,
  FOCUS_RING,
  xFocus,
  GRID,
  NOTE,
  paint,
  readAxis,
  readNumber,
  seriesRows,
  SURFACE,
  TEXT,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type AxisChartOptions,
  type ChartModel,
  type ChartReference,
  type ChartSeries,
  type ChartTable,
  type ChartValuePoint,
  type ChartX,
  type LineCurve,
} from './chart-shared.js';

/** One set of values, as bars or as a line. */
export interface ComboSeries extends ChartSeries {
  as: 'bar' | 'line';
}

export interface ComboChartOptions extends Omit<AxisChartOptions, 'highlight'> {
  series: readonly ComboSeries[];
  /** The bars on top of each other. */
  stacked?: boolean;
  curve?: LineCurve;
  references?: readonly ChartReference[];
}

interface Part extends ChartValuePoint {
  from: number;
  to: number;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildComboChart(options: ComboChartOptions): ChartModel {
  const {
    rows,
    series,
    stacked = false,
    curve = 'straight',
    references = [],
    hidden,
    rtl = false,
  } = options;
  const { xOf, axisX, fullX, formatY, cell, empty } = readAxis(options);
  const { legend: painted, patterns } = paint(series, {
    hidden,
    patterns: options.patterns,
    id: options.id,
    shape: 'block',
  });
  const kind = new Map(series.map((s) => [s.key, s.as]));
  const lineKeys = series.filter((s) => s.as === 'line').map((s) => s.key);
  const legend = painted.map((item) =>
    kind.get(item.key) === 'line'
      ? {
          ...item,
          shape: 'line' as const,
          dash: lineKeys.indexOf(item.key) ? DASH.dashed : '',
        }
      : item,
  );
  const shown = legend.filter((s) => !s.hidden);
  const barKeys = shown.filter((s) => s.shape === 'block');
  const lines = shown.filter((s) => s.shape === 'line');
  // A band is found by its value, so a Date or a number becomes text here.
  const place = (x: ChartX) =>
    x instanceof Date ? x.toISOString() : String(x);
  const names = new Map(rows.map((row) => [place(xOf(row)), xOf(row)]));

  const bars = rows.flatMap((row) => {
    let up = 0;
    let down = 0;
    return barKeys.flatMap((s): Part[] => {
      const y = readNumber(row, s.key);
      if (y === null) return [];
      const from = stacked ? (y < 0 ? down : up) : 0;
      if (y < 0) down += y;
      else up += y;
      return [
        { row, x: place(xOf(row)), y, series: s.key, from, to: from + y },
      ];
    });
  });
  const fills = new Map(shown.map((s) => [s.key, s.fill]));
  const keys = barKeys.map((s) => s.key);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [
    barY(bars, {
      id: 'bars',
      x: 'x',
      y1: 'from',
      y2: 'to',
      z: 'series',
      fill: (bar: Part) => fills.get(bar.series) ?? '',
      radius: 3,
      maxThickness: 56,
      ...(stacked
        ? { stroke: SURFACE, strokeWidth: 2 }
        : keys.length > 1
          ? {
              layout: group({
                scale: scaleBand<string>()
                  .domain(rtl ? [...keys].reverse() : keys)
                  .paddingInner(0.08),
              }),
            }
          : {}),
    } as never),
  ];
  lines.forEach((s) => {
    const points: ChartValuePoint[] = rows.map((row) => ({
      row,
      x: place(xOf(row)),
      y: readNumber(row, s.key),
      series: s.key,
    }));
    const line = {
      x: 'x',
      y: 'y',
      z: 'series',
      curve: curveOf(curve),
    } as const;
    marks.push(
      // A rim in the surface colour, so the line reads where it crosses a bar.
      decorative(
        lineY(points, {
          id: `rim-${s.key}`,
          ...line,
          stroke: SURFACE,
          strokeWidth: 7,
        }),
      ),
      lineY(points, {
        id: `line-${s.key}`,
        ...line,
        stroke: s.color,
        strokeWidth: 2.5,
        strokeDasharray: s.dash || undefined,
      }),
      decorative(
        dot(
          points.filter((p) => p.y !== null),
          {
            id: `dot-${s.key}`,
            x: 'x',
            y: 'y',
            r: 4.5,
            fill: s.color,
            stroke: SURFACE,
            strokeWidth: 2,
          },
        ),
      ),
    );
  });

  const first = rows.length ? place(xOf(rows[0])) : '';
  references.forEach((reference, i) => {
    marks.push(
      ruleY([reference.value], {
        id: `reference-${i}`,
        stroke: TEXT,
        strokeOpacity: 1,
        strokeWidth: 1.5,
        strokeDasharray: '2 4',
      }),
      decorative(
        text([{ x: first, y: reference.value, label: reference.label }], {
          id: `reference-text-${i}`,
          x: 'x',
          y: 'y',
          text: 'label',
          dy: -10,
          fontWeight: 600,
          ...NOTE,
        }),
      ),
    );
  });

  const ends = [
    ...bars.flatMap((b) => [b.from, b.to]),
    ...lines.flatMap((s) => rows.map((row) => readNumber(row, s.key) ?? 0)),
  ];
  const domain =
    options.yMin !== undefined || options.yMax !== undefined
      ? ([
          options.yMin ?? Math.min(0, ...ends),
          options.yMax ?? Math.max(0, ...ends),
        ] as const)
      : null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: scaleBand<string>()
          .domain([...names.keys()])
          .padding(0.28),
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
        scale: domain ? scaleLinear().domain(domain) : scaleLinear,
        nice: domain === null,
        grid: GRID,
        side: rtl ? 'right' : 'left',
        axis: {
          label: axisName(options.yLabel),
          line: false,
          ticks: { line: false, count: 5, format: (y: number) => formatY(y) },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focus: xFocus(rtl),
    focusRing: FOCUS_RING,
    tooltip: tooltipOf(rtl, (points) => ({
      title: points[0] ? fullX(names.get(String(points[0].x)) ?? '') : '',
      rows: seriesRows(points, legend, (p) => cell(p.y)),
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
    legendByDefault: true,
    sparkline: false,
  };
}
