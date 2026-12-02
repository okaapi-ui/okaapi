// What an area chart draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { areaY, defineChart, lineY, ruleY, text } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { scalePoint } from '@tanstack/charts/scales/point';
import { scaleUtc } from '@tanstack/charts/scales/time';
import {
  axisName,
  BASELINE,
  curveOf,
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
  type LineCurve,
} from './chart-shared.js';

export type AreaLayout = 'overlap' | 'stacked' | 'percent';

export interface AreaChartOptions extends AxisChartOptions {
  layout?: AreaLayout;
  curve?: LineCurve;
  references?: readonly ChartReference[];
}

interface Slice extends ChartValuePoint {
  /** The lower and upper edge of the area here. */
  from: number;
  to: number | null;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildAreaChart(options: AreaChartOptions): ChartModel {
  const {
    rows,
    series,
    layout = 'overlap',
    curve = 'straight',
    references = [],
    hidden,
    highlight,
    rtl = false,
  } = options;
  const axis = readAxis(options);
  const { xOf, xs, axisX, fullX, formatY, formatPercent, cell, empty } = axis;
  const { legend, patterns } = paint(series, {
    hidden,
    highlight,
    // Textures would fight where areas lie over each other; there the edges have dashes.
    patterns: layout === 'overlap' ? false : options.patterns,
    id: options.id,
    shape: 'block',
  });
  const shown = legend.filter((s) => !s.hidden);
  const percent = layout === 'percent';
  const stacked = layout !== 'overlap';

  const floor = options.yMin ?? 0;
  const slices = new Map<string, Slice[]>(shown.map((s) => [s.key, []]));
  for (const row of rows) {
    const whole = shown.reduce(
      (sum, s) => sum + Math.max(readNumber(row, s.key) ?? 0, 0),
      0,
    );
    let top = 0;
    for (const s of shown) {
      const y = readNumber(row, s.key);
      // A missing part of a stack adds nothing; alone, it is a gap.
      const size = percent ? (whole ? (y ?? 0) / whole : 0) : (y ?? 0);
      const from = stacked ? top : floor;
      const to = stacked ? top + size : y;
      if (stacked) top += size;
      slices.get(s.key)?.push({ row, x: xOf(row), y, series: s.key, from, to });
    }
  }

  const shape = curveOf(curve);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [];
  const order = [...shown].sort(
    (a, b) => Number(a.key === highlight) - Number(b.key === highlight),
  );
  for (const s of order) {
    const points = slices.get(s.key) ?? [];
    marks.push(
      decorative(
        areaY(points, {
          id: `area-${s.key}`,
          x: 'x',
          y1: 'from',
          y2: 'to',
          fill: stacked ? s.fill : s.color,
          fillOpacity: stacked ? 1 : 0.2,
          curve: shape,
        }),
      ),
      lineY(points, {
        id: `edge-${s.key}`,
        x: 'x',
        y: 'to',
        z: 'series',
        // Between stacked areas, a gap in the surface colour.
        stroke: stacked
          ? 'var(--ui-chart-surface, var(--ui-surface))'
          : s.color,
        strokeWidth: 2.5,
        strokeDasharray: stacked ? undefined : s.dash || undefined,
        curve: shape,
      }),
    );
  }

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
        text([{ x: xs[0], y: reference.value, label: reference.label }], {
          id: `reference-text-${i}`,
          x: 'x',
          y: 'y',
          text: 'label',
          anchor: 'start',
          dx: rtl ? -6 : 6,
          dy: -10,
          fontWeight: 600,
          ...NOTE,
        }),
      ),
    );
  });

  const tops = [...slices.values()].flat().map((p) => p.to ?? 0);
  const domain = percent
    ? ([0, 1] as const)
    : options.yMin !== undefined || options.yMax !== undefined
      ? ([floor, options.yMax ?? Math.max(...tops)] as const)
      : null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: axis.isDate
          ? scaleUtc
          : axis.isNumber
            ? scaleLinear
            : scalePoint<string>()
                .domain([...new Set(xs as string[])])
                .padding(0),
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: { line: false, format: axisX },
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
          ticks: {
            line: false,
            count: 5,
            format: (y: number) => (percent ? formatPercent(y) : formatY(y)),
          },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focus: xFocus(rtl),
    focusRing: FOCUS_RING,
    tooltip: tooltipOf(rtl, (points) => ({
      title: points[0] ? fullX(points[0].x) : '',
      rows: seriesRows(points, legend, (p) => {
        const slice = p as Slice;
        return percent && slice.to !== null
          ? `${cell(p.y)} (${formatPercent(slice.to - slice.from)})`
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
    legend: stacked ? legend : legend.map((s) => ({ ...s, shape: 'line' })),
    table,
    patterns,
    empty,
    legendByDefault: series.length > 1,
    sparkline: false,
  };
}
