// What a line chart draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import {
  areaY,
  defineChart,
  dot,
  lineY,
  ruleX,
  ruleY,
  text,
} from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { scalePoint } from '@tanstack/charts/scales/point';
import { scaleUtc } from '@tanstack/charts/scales/time';
import {
  axisName,
  BASELINE,
  curveOf,
  DASH,
  FOCUS_RING,
  xFocus,
  GRID,
  MUTED,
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
  type ChartEvent,
  type ChartBand,
  type ChartModel,
  type ChartReference,
  type ChartSeries,
  type ChartTable,
  type ChartValuePoint,
  type ChartX,
  type LineCurve,
  type LineDash,
} from './chart-shared.js';

/** One line. */
export interface LineSeries extends ChartSeries {
  /** Defaults to the line's place, so lines differ without colour too. */
  dash?: LineDash;
  /** A soft fill under the line. */
  area?: boolean;
}

/** A low and a high field: the range around a line. */
export interface ChartRange {
  low: string;
  high: string;
  label: string;
}

export interface LineChartOptions extends Omit<
  AxisChartOptions,
  'patterns' | 'id'
> {
  series: readonly LineSeries[];
  curve?: LineCurve;
  points?: boolean;
  connectGaps?: boolean;
  endLabels?: boolean;
  extremes?: boolean;
  references?: readonly ChartReference[];
  bands?: readonly ChartBand[];
  events?: readonly ChartEvent[];
  range?: ChartRange;
  forecastFrom?: ChartX;
  sparkline?: boolean;
}

const same = (a: ChartX, b: ChartX) => +a === +b || a === b;

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildLineChart(options: LineChartOptions): ChartModel {
  const {
    rows,
    series,
    curve = 'straight',
    connectGaps = false,
    highlight,
    hidden = [],
    endLabels = false,
    extremes = false,
    references = [],
    bands = [],
    events = [],
    range,
    forecastFrom,
    sparkline = false,
    rtl = false,
  } = options;
  const points = options.points ?? (!sparkline && rows.length <= 12);

  const number = readNumber;
  const { xOf, xs, isDate, isNumber, formatY, axisX, fullX, cell, empty } =
    readAxis(options);
  const { legend } = paint(series, {
    highlight,
    hidden,
    shape: 'line',
    dashes: series.map((s) => s.dash),
  });
  const shown = legend.filter((s) => !s.hidden);
  const data = new Map<string, ChartValuePoint[]>(
    shown.map((s) => [
      s.key,
      rows
        .map((row) => ({
          row,
          x: xOf(row),
          y: number(row, s.key),
          series: s.key,
        }))
        .filter((p) => !connectGaps || p.y !== null),
    ]),
  );
  const pointsOf = (key: string) => data.get(key) ?? [];
  const real = (key: string) => pointsOf(key).filter((p) => p.y !== null);
  const shape = curveOf(curve);
  const at = { x: 'x', y: 'y' } as const;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [];

  // Where a label can start reading: the first x in reading order.
  const firstX = xs[0];
  const lastX = xs[xs.length - 1];

  bands.forEach((band, i) => {
    const strip = [firstX, lastX].map((x) => ({
      x,
      y1: band.from,
      y2: band.to,
    }));
    marks.push(
      decorative(
        areaY(strip, {
          id: `band-${i}`,
          x: 'x',
          y1: 'y1',
          y2: 'y2',
          fill: 'var(--ui-chart-band)',
          fillOpacity: 1,
        }),
      ),
      decorative(
        text([{ x: firstX, y: band.to, label: band.label }], {
          id: `band-text-${i}`,
          ...at,
          text: 'label',
          anchor: 'start',
          dx: rtl ? -6 : 6,
          dy: 12,
          fill: TEXT,
          fontSize: 14,
        }),
      ),
    );
  });

  if (range && !empty) {
    const low = rows
      .map((row) => ({
        x: xOf(row),
        y1: number(row, range.low),
        y2: number(row, range.high),
      }))
      .filter((r) => r.y1 !== null && r.y2 !== null);
    marks.push(
      decorative(
        areaY(low, {
          id: 'range',
          x: 'x',
          y1: 'y1',
          y2: 'y2',
          fill: shown[0]?.color ?? 'var(--ui-chart-1)',
          fillOpacity: 0.18,
          curve: shape,
        }),
      ),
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
        text([{ x: firstX, y: reference.value, label: reference.label }], {
          id: `reference-text-${i}`,
          ...at,
          text: 'label',
          anchor: 'start',
          dx: rtl ? -6 : 6,
          dy: -10,
          fill: TEXT,
          fontSize: 14,
          fontWeight: 600,
        }),
      ),
    );
  });

  events.forEach((event, i) => {
    marks.push(
      ruleX([event.x], {
        id: `event-${i}`,
        stroke: MUTED,
        strokeOpacity: 1,
        strokeWidth: 1.5,
      }),
    );
  });

  // Highlighted lines are drawn last, on top.
  const order = [...shown].sort(
    (a, b) => Number(a.key === highlight) - Number(b.key === highlight),
  );
  for (const s of order) {
    const all = pointsOf(s.key);
    const thick = highlight === undefined || s.key === highlight;
    const line = {
      ...at,
      z: 'series',
      stroke: s.color,
      strokeWidth: sparkline ? 2 : thick ? 2.5 : 1.5,
      lineCap: 'round',
      curve: shape,
    } as const;
    if (series.find((x) => x.key === s.key)?.area) {
      const floor =
        options.yMin ?? Math.min(0, ...real(s.key).map((p) => p.y ?? 0));
      marks.push(
        decorative(
          areaY(all, {
            id: `area-${s.key}`,
            x: 'x',
            y1: () => floor,
            y2: 'y',
            fill: s.color,
            fillOpacity: 0.16,
            curve: shape,
          }),
        ),
      );
    }
    const split =
      forecastFrom === undefined
        ? -1
        : all.findIndex((p) => same(p.x, forecastFrom));
    const solid = split < 0 ? all : all.slice(0, split + 1);
    marks.push(
      lineY(solid, {
        id: `line-${s.key}`,
        ...line,
        strokeDasharray: s.dash || undefined,
      }),
    );
    if (split >= 0) {
      marks.push(
        decorative(
          lineY(all.slice(split), {
            id: `forecast-${s.key}`,
            ...line,
            strokeDasharray: DASH.dotted,
          }),
        ),
        dot(
          all.slice(split + 1).filter((p) => p.y !== null),
          {
            id: `forecast-dot-${s.key}`,
            ...at,
            z: 'series',
            r: 4,
            fill: SURFACE,
            stroke: s.color,
            strokeWidth: 2,
          },
        ),
      );
    }
    if (points)
      marks.push(
        decorative(
          dot(
            solid.filter((p) => p.y !== null),
            {
              id: `dot-${s.key}`,
              ...at,
              r: thick ? 4 : 3,
              fill: s.color,
              stroke: SURFACE,
              strokeWidth: 2,
            },
          ),
        ),
      );
    const values = real(s.key);
    if (extremes && values.length && thick) {
      const by = (pick: (a: number, b: number) => boolean) =>
        values.reduce((best, p) => (pick(p.y ?? 0, best.y ?? 0) ? p : best));
      const high = by((a, b) => a > b);
      const low = by((a, b) => a < b);
      for (const [name, p, dy] of [
        ['high', high, -16],
        ['low', low, 18],
      ] as const)
        marks.push(
          decorative(
            dot([p], {
              id: `${name}-${s.key}`,
              ...at,
              r: 5,
              fill: s.color,
              stroke: SURFACE,
              strokeWidth: 2,
            }),
          ),
          decorative(
            text([{ ...p, label: formatY(p.y ?? 0) }], {
              id: `${name}-text-${s.key}`,
              ...at,
              text: 'label',
              dy,
              fill: TEXT,
              fontSize: 14,
              fontWeight: 600,
            }),
          ),
        );
    }
    const last = values[values.length - 1];
    if (sparkline && last)
      marks.push(
        decorative(
          dot([last], { id: `end-${s.key}`, ...at, r: 4, fill: s.color }),
        ),
      );
  }

  if (endLabels) {
    // ponytail: names closer than 18 px of a 280 px plot are pushed apart in value space;
    // measure real pixels here if charts get much taller or shorter than that.
    const ends = shown
      .map((s) => ({ s, p: real(s.key).slice(-1)[0] }))
      .filter((e) => e.p !== undefined)
      .sort((a, b) => (b.p.y ?? 0) - (a.p.y ?? 0));
    const every = shown.flatMap((s) => real(s.key).map((p) => p.y ?? 0));
    const top = options.yMax ?? Math.max(...every);
    const bottom = options.yMin ?? Math.min(...every);
    const pixel = 230 / (top - bottom || 1);
    let previous = -Infinity;
    for (const { s, p } of ends) {
      const own = (top - (p.y ?? 0)) * pixel;
      const place = Math.max(own, previous + 18);
      previous = place;
      marks.push(
        decorative(
          text([{ ...p, label: s.label }], {
            id: `name-${s.key}`,
            ...at,
            text: 'label',
            anchor: 'start',
            dx: rtl ? -10 : 10,
            dy: place - own,
            fill: TEXT,
            fontSize: 14,
            fontWeight: highlight === s.key ? 700 : 400,
          }),
        ),
      );
    }
  }

  const eventLabels = events.length
    ? events
        .map((e) => ({ x: e.x, label: e.label }))
        .map((e, i) =>
          decorative(
            text([{ ...e, y: eventTop() }], {
              id: `event-text-${i}`,
              ...at,
              text: 'label',
              anchor: 'start',
              dx: rtl ? -6 : 6,
              dy: 8,
              fill: TEXT,
              fontSize: 14,
            }),
          ),
        )
    : [];
  function eventTop(): number {
    const every = shown.flatMap((s) => real(s.key).map((p) => p.y ?? 0));
    return (
      options.yMax ?? Math.max(...every, ...references.map((r) => r.value))
    );
  }
  marks.push(...eventLabels);

  const domain =
    options.yMin !== undefined || options.yMax !== undefined
      ? ([
          options.yMin ??
            Math.min(...shown.flatMap((s) => real(s.key).map((p) => p.y ?? 0))),
          options.yMax ?? eventTop(),
        ] as const)
      : null;
  const xScale = isDate
    ? scaleUtc
    : isNumber
      ? scaleLinear
      : scalePoint<string>()
          // In row order, whatever is drawn first.
          .domain([...new Set(xs as string[])])
          .padding(sparkline ? 0.05 : 0.2);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    ...(sparkline ? { guides: false as const } : {}),
    margin: sparkline ? 6 : undefined,
    theme: THEME,
    scales: {
      x: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        scale: xScale as any,
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: {
            line: false,
            format: (x: ChartX) => axisX(x),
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
    tooltip: tooltipOf(rtl, (group) => ({
      title: group[0] ? fullX(group[0].x) : '',
      rows: seriesRows(group, legend, (p) => cell(p.y)),
    })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any) as any;

  const table: ChartTable = {
    head: [
      options.xLabel ?? '',
      ...series.map((s) => s.label),
      ...(range ? [range.label] : []),
    ],
    rows: rows.map((row) => [
      fullX(xOf(row)),
      ...series.map((s) => cell(number(row, s.key))),
      ...(range
        ? [`${cell(number(row, range.low))} – ${cell(number(row, range.high))}`]
        : []),
    ]),
  };

  return {
    definition,
    legend,
    table,
    patterns: [],
    empty,
    legendByDefault: series.length > 1 && !endLabels,
    sparkline,
  };
}
