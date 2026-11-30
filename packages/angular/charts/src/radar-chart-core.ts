// What a radar draws, without a framework: options in, a TanStack Charts definition, the legend
// and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import {
  focusGroupAngle,
  polar,
  radialArea,
  radialDot,
  radialLine,
  radialText,
} from '@tanstack/charts/polar';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  MUTED,
  paint,
  readAxis,
  readNumber,
  seriesRows,
  SURFACE,
  TEXT,
  THEME,
  tooltipOf,
  type AxisChartOptions,
  type ChartModel,
  type ChartValuePoint,
} from './chart-shared.js';

export interface RadarChartOptions extends Omit<
  AxisChartOptions,
  'yMin' | 'yMax' | 'yLabel' | 'patterns' | 'id'
> {
  /** The value at the rim. Defaults to the highest, rounded up. */
  max?: number;
  /** How many rings. */
  levels?: number;
  /** A soft fill inside each shape. */
  filled?: boolean;
}

interface Spoke extends ChartValuePoint {
  angle: number;
}

const FULL = 2 * Math.PI;

/** The next round number: 1, 2, 2.5, 5 or 10 times a power of ten. */
export function roundUp(value: number): number {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => value <= s * power + 1e-9) ?? 10;
  return step * power;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildRadarChart(options: RadarChartOptions): ChartModel {
  const {
    rows,
    series,
    levels = 4,
    filled = true,
    hidden,
    highlight,
    rtl = false,
  } = options;
  const { xOf, axisX, fullX, formatY, cell, empty } = readAxis(options);
  const { legend } = paint(series, { hidden, highlight, shape: 'line' });
  const shown = legend.filter((s) => !s.hidden);
  const values = shown.flatMap((s) =>
    rows.map((row) => readNumber(row, s.key) ?? 0),
  );
  const max = options.max ?? roundUp(Math.max(0, ...values));
  // Clockwise from the top, or the other way where reading runs from right to left.
  const angle = (i: number) => ((rtl ? -1 : 1) * i * FULL) / rows.length;
  const closed = <T extends { angle: number }>(points: T[]) =>
    points.length ? [...points, { ...points[0] }] : [];

  const spokes = (key: string): Spoke[] =>
    rows.flatMap((row, i) => {
      const y = readNumber(row, key);
      return y === null
        ? []
        : [{ row, x: xOf(row), y, series: key, angle: angle(i) }];
    });
  const order = [...shown].sort(
    (a, b) => Number(a.key === highlight) - Number(b.key === highlight),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart(
    (({ width, height }: { width: number; height: number }) => {
      const radius = Math.max(Math.min(width / 2 - 76, height / 2 - 30), 40);
      const scales = {
        angle: { scale: scaleLinear().domain([0, FULL]) },
        radius: { scale: scaleLinear().domain([0, max]), range: [0, radius] },
      };
      const rings = Array.from({ length: levels }, (_, i) => ({
        ring: i,
        at: (max * (i + 1)) / levels,
      }));
      return {
        margin: 0,
        marks: [
          decorative(
            polar({
              scales,
              marks: [
                ...rings.map(({ ring, at }) =>
                  radialLine(
                    closed(rows.map((_, i) => ({ angle: angle(i), at }))),
                    {
                      id: `ring-${ring}`,
                      angle: 'angle',
                      radius: 'at',
                      stroke: 'var(--ui-divider)',
                      strokeWidth: 1,
                    },
                  ),
                ),
                ...rows.map((_, i) =>
                  radialLine(
                    [
                      { angle: angle(i), at: 0 },
                      { angle: angle(i), at: max },
                    ],
                    {
                      id: `spoke-${i}`,
                      angle: 'angle',
                      radius: 'at',
                      stroke: 'var(--ui-divider)',
                      strokeWidth: 1,
                    },
                  ),
                ),
                ...order.flatMap((s) => {
                  const points = closed(spokes(s.key));
                  return [
                    ...(filled
                      ? [
                          radialArea(points, {
                            id: `area-${s.key}`,
                            angle: 'angle',
                            radius: 'y',
                            fill: s.color,
                            fillOpacity: 0.14,
                          }),
                        ]
                      : []),
                    radialLine(points, {
                      id: `line-${s.key}`,
                      angle: 'angle',
                      radius: 'y',
                      stroke: s.color,
                      strokeWidth: 2.5,
                      strokeDasharray: s.dash || undefined,
                    }),
                  ];
                }),
                radialText(
                  rows.map((row, i) => ({
                    key: String(i),
                    angle: angle(i),
                    label: axisX(xOf(row)),
                  })),
                  {
                    id: 'names',
                    angle: 'angle',
                    radius: () => max,
                    radiusOffset: 14,
                    text: 'label',
                    anchor: 'outside',
                    fill: TEXT,
                    fontSize: 14,
                    key: 'key',
                  },
                ),
                radialText(
                  rings.map(({ ring, at }) => ({
                    key: String(ring),
                    at,
                    label: formatY(at),
                  })),
                  {
                    id: 'levels',
                    angle: () => 0,
                    radius: 'at',
                    text: 'label',
                    dx: rtl ? 14 : -14,
                    fill: MUTED,
                    fontSize: 14,
                    key: 'key',
                  },
                ),
              ],
            } as never),
          ),
          polar({
            scales,
            marks: order.map((s) =>
              radialDot(spokes(s.key), {
                id: `dots-${s.key}`,
                angle: 'angle',
                radius: 'y',
                z: 'series',
                key: (p: Spoke) => `${s.key}-${p.angle}`,
                r: 4,
                fill: s.color,
                stroke: SURFACE,
                strokeWidth: 2,
              } as never),
            ),
          } as never),
        ],
        scales: { x: null, y: null },
        theme: THEME,
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any,
    {
      focus: focusGroupAngle,
      focusRing: { radius: 7, strokeWidth: 3, fill: SURFACE },
      tooltip: tooltipOf(rtl, (points) => ({
        title: points[0] ? fullX(points[0].x) : '',
        rows: seriesRows(points, legend, (p) => cell(p.y)),
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any,
  );

  return {
    definition,
    legend,
    table: {
      head: [options.xLabel ?? '', ...series.map((s) => s.label)],
      rows: rows.map((row) => [
        fullX(xOf(row)),
        ...series.map((s) => cell(readNumber(row, s.key))),
      ]),
    },
    patterns: [],
    empty,
    legendByDefault: series.length > 1,
    sparkline: false,
  };
}
