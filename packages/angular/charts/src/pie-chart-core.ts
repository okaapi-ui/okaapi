// What a pie or donut draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart } from '@tanstack/charts';
import {
  pie,
  polar,
  radialArc,
  radialRule,
  radialText,
} from '@tanstack/charts/polar';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  MUTED,
  paint,
  readNumber,
  TEXT,
  THEME,
  tooltipOf,
  type ChartModel,
  type ChartTable,
} from './chart-shared.js';

export interface PieChartOptions {
  rows: readonly object[];
  /** The row field with the slice's name. */
  name: string;
  /** The row field with its number, zero or more. */
  value: string;
  donut?: boolean;
  /** Half a ring, for a short box. */
  half?: boolean;
  /** Names and shares around the pie, where there is room. */
  labels?: boolean;
  /** Text in the middle of a donut. */
  center?: string;
  /** A second, quieter line under it. */
  centerText?: string;
  /** The name of the slice to bring forward; the others turn grey. */
  highlight?: string;
  hidden?: readonly string[];
  /** Biggest first; `none` keeps the order of the rows. */
  sort?: 'value' | 'none';
  /** How many slices before the rest join into one. */
  maxSlices?: number;
  /** The name of the slice that joins the rest. */
  otherLabel: string;
  formatValue?: (value: number) => string;
  /** Names the columns of the table. */
  nameLabel?: string;
  valueLabel?: string;
  shareLabel?: string;
  patterns?: boolean;
  locale?: string;
  rtl?: boolean;
  id?: string;
}

interface Part {
  /** A slice of one row, or of all the small ones together. */
  row: object;
  key: string;
  name: string;
  amount: number;
}

const FULL = 2 * Math.PI;
/** The pie needs this much width before names fit around it. */
const ROOM = 420;

/** The slices, biggest first, with the small ones joined. */
export function slicesOf(options: PieChartOptions): Part[] {
  const { rows, name, value, sort = 'value', maxSlices = 5 } = options;
  const parts = rows.flatMap((row): Part[] => {
    const amount = readNumber(row, value);
    const label = String((row as Record<string, unknown>)[name]);
    return amount === null || amount < 0
      ? []
      : [{ row, key: label, name: label, amount }];
  });
  if (sort === 'value') parts.sort((a, b) => b.amount - a.amount);
  if (parts.length <= maxSlices) return parts;
  const rest = parts.slice(maxSlices - 1);
  return [
    ...parts.slice(0, maxSlices - 1),
    {
      row: { [name]: options.otherLabel, rows: rest.map((p) => p.row) },
      // Not a name a row could have.
      key: '\u0000other',
      name: options.otherLabel,
      amount: rest.reduce((sum, p) => sum + p.amount, 0),
    },
  ];
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildPieChart(options: PieChartOptions): ChartModel {
  const {
    donut = false,
    half = false,
    labels = false,
    highlight,
    hidden = [],
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const share = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const parts = slicesOf(options);
  const { legend, patterns } = paint(
    parts.map((p) => ({
      key: p.key,
      label: p.name,
      ...(p.key === '\u0000other' ? { color: 'muted' as const } : {}),
    })),
    {
      highlight,
      hidden,
      patterns: options.patterns,
      id: options.id,
      shape: 'block',
    },
  );
  const shown = parts.filter((p) => !hidden.includes(p.key));
  const whole = shown.reduce((sum, p) => sum + p.amount, 0);
  const empty = !parts.some((p) => p.amount > 0);
  const shareOf = (amount: number) => share.format(whole ? amount / whole : 0);
  const look = new Map(legend.map((item) => [item.key, item]));

  // Clockwise from the top, or the other way where reading runs from right to left.
  const sweep = half ? Math.PI : FULL;
  const start = half ? -Math.PI / 2 : 0;
  const forward = pie(shown, {
    value: 'amount',
    startAngle: start,
    endAngle: start + sweep,
  });
  const slices = forward.map((s) =>
    rtl
      ? {
          ...s,
          startAngle: 2 * start + sweep - s.endAngle,
          endAngle: 2 * start + sweep - s.startAngle,
          angle: 2 * start + sweep - s.angle,
        }
      : s,
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart(
    (({ width, height }: { width: number; height: number }) => {
      const around = labels && width >= ROOM;
      // A half ring sits on the bottom edge: the circle's centre is lowered to it.
      const radius = half
        ? Math.min(width / 2 - (around ? 110 : 4), height - (around ? 40 : 12))
        : Math.min(
            width / 2 - (around ? 110 : 4),
            height / 2 - (around ? 34 : 4),
          );
      const hole = donut || half ? radius * 0.62 : 0;
      const lower = half ? height - 24 : 0;
      return {
        margin: half
          ? { top: lower - 4, bottom: -lower + 4, left: 0, right: 0 }
          : 0,
        marks: [
          polar({
            scales: { angle: null, radius: null },
            marks: [
              radialArc(slices, {
                id: 'slices',
                innerRadius: hole,
                outerRadius: Math.max(radius, 1),
                cornerRadius: 2,
                key: 'key',
                z: 'key',
                fill: (s) => look.get(s.key)?.fill ?? '',
                // The gap keeps neighbours apart without relying on their colours.
                stroke: 'var(--ui-chart-surface, var(--ui-surface))',
                strokeWidth: 2,
                // Keyboard readers see which slice they are on.
                states: [
                  {
                    when: { focus: 'primary' },
                    style: { stroke: TEXT, strokeWidth: 4 },
                  },
                ],
              }),
            ],
          }),
          // Words are not stops for the keyboard, so they are a layer of their own.
          ...(around || (hole && (options.center || options.centerText))
            ? [
                decorative(
                  polar({
                    scales: {
                      angle: { scale: scaleLinear().domain([0, FULL]) },
                      radius: {
                        scale: scaleLinear().domain([0, 1]),
                        range: [0, Math.max(radius, 1)],
                      },
                    },
                    marks: [
                      ...(around
                        ? [
                            radialRule(slices, {
                              id: 'leaders',
                              angle: 'angle',
                              radius1: 1,
                              radius2: 1,
                              radius1Offset: 3,
                              radius2Offset: 14,
                              stroke: MUTED,
                              strokeOpacity: 1,
                              key: 'key',
                            }),
                            radialText(slices, {
                              id: 'names',
                              angle: 'angle',
                              radius: () => 1,
                              radiusOffset: 20,
                              text: (s) => `${s.name} ${shareOf(s.value)}`,
                              anchor: 'outside',
                              fill: TEXT,
                              fontSize: 14,
                              key: 'key',
                            }),
                          ]
                        : []),
                      ...(options.center && hole
                        ? [
                            radialText(
                              [{ key: 'center', label: options.center }],
                              {
                                id: 'center',
                                angle: () => 0,
                                radius: () => 0,
                                text: 'label',
                                fill: TEXT,
                                fontSize: 28,
                                fontWeight: 800,
                                dy:
                                  (half ? -24 : 0) +
                                  (options.centerText ? -10 : 0),
                                key: 'key',
                              },
                            ),
                          ]
                        : []),
                      ...(options.centerText && hole
                        ? [
                            radialText(
                              [{ key: 'under', label: options.centerText }],
                              {
                                id: 'under',
                                angle: () => 0,
                                radius: () => 0,
                                text: 'label',
                                fill: MUTED,
                                fontSize: 14,
                                dy: half ? -6 : 16,
                                key: 'key',
                              },
                            ),
                          ]
                        : []),
                    ],
                  }) as never,
                ),
              ]
            : []),
        ],
        scales: { x: null, y: null },
        theme: THEME,
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any,
    // Fixed for every width, so they are given once.
    {
      focusRing: false,
      tooltip: {
        ...tooltipOf(rtl, () => ({ rows: [] })),
        anchor: 'point',
        content: (points: readonly { datum: Part }[]) => ({
          title: points[0]?.datum.name ?? '',
          rows: points.slice(0, 1).map(({ datum }) => ({
            label: shareOf(datum.amount),
            value: formatValue(datum.amount),
            color: look.get(datum.key)?.color,
          })),
        }),
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any,
  );

  const table: ChartTable = {
    head: [
      options.nameLabel ?? '',
      options.valueLabel ?? '',
      options.shareLabel ?? '',
    ],
    // Every row, the small ones too: the table is where the joined slices stay readable.
    rows: options.rows.flatMap((row) => {
      const amount = readNumber(row, options.value);
      if (amount === null) return [];
      const all = parts.reduce((sum, p) => sum + p.amount, 0);
      return [
        [
          String((row as Record<string, unknown>)[options.name]),
          formatValue(amount),
          share.format(all ? amount / all : 0),
        ],
      ];
    }),
  };
  return {
    definition,
    legend: legend.map((item) => {
      const part = parts.find((p) => p.key === item.key);
      return part && !item.hidden
        ? { ...item, label: `${item.label} ${shareOf(part.amount)}` }
        : item;
    }),
    table,
    patterns,
    empty,
    legendByDefault: true,
    sparkline: false,
  };
}
