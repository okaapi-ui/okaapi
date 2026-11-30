// What a gauge draws, without a framework: options in, a TanStack Charts definition, the legend
// and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import {
  polar,
  radialArc,
  radialRule,
  radialText,
} from '@tanstack/charts/polar';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  MUTED,
  SURFACE,
  TEXT,
  THEME,
  tooltipOf,
  type ChartModel,
  type LegendItem,
} from './chart-shared.js';

export type GaugeTone = 'neutral' | 'success' | 'warning' | 'danger';

/** A part of the scale with a name. */
export interface GaugeZone {
  from: number;
  to: number;
  label: string;
  tone?: GaugeTone;
}

export interface GaugeChartOptions {
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** Three quarters of a ring, half of one, or all of it. */
  shape?: 'arc' | 'half' | 'ring';
  /** The value in words. Defaults to the number. */
  valueText?: string;
  /** Colour of the fill, when there are no zones. */
  tone?: GaugeTone;
  zones?: readonly GaugeZone[];
  target?: { value: number; label: string };
  /** The lowest and highest value at the ends of the scale. */
  ends?: boolean;
  formatValue?: (value: number) => string;
  valueLabel?: string;
  locale?: string;
  rtl?: boolean;
}

const FULL = 2 * Math.PI;
const SWEEP = { arc: FULL * 0.75, half: Math.PI, ring: FULL };
const TONE: Record<GaugeTone, string> = {
  neutral: 'var(--ui-chart-1)',
  success: 'var(--ui-success)',
  warning: 'var(--ui-warning)',
  danger: 'var(--ui-danger)',
};

/** Where value sits between min and max, from 0 to 1, clamped. */
export function gaugeRatio(value: number, min: number, max: number): number {
  return Math.min(Math.max((value - min) / (max - min || 1), 0), 1);
}

/** The zone a value is in. The end of a zone belongs to the next one. */
export function zoneOf(
  value: number,
  zones: readonly GaugeZone[],
): GaugeZone | undefined {
  return (
    zones.find((z) => value >= z.from && value < z.to) ??
    zones.find((z) => value === z.to)
  );
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildGaugeChart(options: GaugeChartOptions): ChartModel {
  const {
    value,
    min = 0,
    max = 100,
    shape = 'arc',
    zones = [],
    target,
    ends = true,
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const words = options.valueText ?? formatValue(value);
  const zone = zoneOf(value, zones);
  const color =
    TONE[zone ? (zone.tone ?? 'neutral') : (options.tone ?? 'neutral')];

  const sweep = SWEEP[shape];
  const start = shape === 'ring' ? 0 : -sweep / 2;
  // Fills clockwise, or the other way where reading runs from right to left.
  const turn = rtl ? -1 : 1;
  const angle = (v: number) => turn * (start + gaugeRatio(v, min, max) * sweep);
  const arc = (key: string, from: number, to: number) => ({
    key,
    startAngle: Math.min(angle(from), angle(to)),
    endAngle: Math.max(angle(from), angle(to)),
    row: { value, min, max, zone: zone?.label },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart(
    (({ width, height }: { width: number; height: number }) => {
      // How far down the ring the drawing goes: half stops at the centre.
      const below = shape === 'half' ? 0 : shape === 'arc' ? Math.SQRT1_2 : 1;
      const room = ends && shape !== 'ring' ? 26 : 4;
      const radius = Math.max(
        Math.min(width / 2 - 34, (height - room - 8) / (1 + below)),
        20,
      );
      const middle = radius + 6;
      const shift = middle - height / 2;
      const thick = Math.max(radius * 0.2, 10);
      const inner = radius - thick;
      const showEnds = ends && shape !== 'ring' && radius >= 50;
      const ring = (inside: number, outside: number) => ({
        innerRadius: inside,
        outerRadius: outside,
        cornerRadius: 3,
      });
      return {
        // The circle's centre moves so the part that is drawn fills the box.
        margin: { top: shift, bottom: -shift, left: 0, right: 0 },
        marks: [
          decorative(
            polar({
              scales: { angle: null, radius: null },
              marks: [
                radialArc([arc('track', min, max)], {
                  id: 'track',
                  ...ring(inner, radius),
                  key: 'key',
                  fill: 'var(--ui-chart-band)',
                }),
                ...zones.map((z, i) =>
                  radialArc([arc(`zone-${i}`, z.from, z.to)], {
                    id: `zone-${i}`,
                    ...ring(inner - 9, inner - 4),
                    key: 'key',
                    fill: TONE[z.tone ?? 'neutral'],
                    stroke: SURFACE,
                    strokeWidth: 2,
                  }),
                ),
              ],
            } as never),
          ),
          polar({
            scales: { angle: null, radius: null },
            marks: [
              radialArc([arc('value', min, value)], {
                id: 'value',
                ...ring(inner, radius),
                key: 'key',
                fill: color,
              }),
            ],
          } as never),
          decorative(
            polar({
              scales: {
                angle: { scale: scaleLinear().domain([0, FULL]) },
                radius: {
                  scale: scaleLinear().domain([0, 1]),
                  range: [0, radius],
                },
              },
              marks: [
                ...(target
                  ? [
                      radialRule([{ key: 'target', at: angle(target.value) }], {
                        id: 'target',
                        angle: 'at',
                        radius1: 1,
                        radius2: 1,
                        radius1Offset: -thick - 3,
                        radius2Offset: 6,
                        stroke: TEXT,
                        strokeOpacity: 1,
                        strokeWidth: 3,
                        key: 'key',
                      }),
                    ]
                  : []),
                radialText([{ key: 'words', label: words }], {
                  id: 'words',
                  angle: () => 0,
                  radius: () => 0,
                  text: 'label',
                  fill: TEXT,
                  fontSize: Math.max(Math.min(radius * 0.36, 40), 18),
                  fontWeight: 800,
                  dy: (shape === 'half' ? -radius * 0.2 : 0) - (zone ? 8 : 0),
                  key: 'key',
                }),
                ...(zone
                  ? [
                      radialText([{ key: 'zone', label: zone.label }], {
                        id: 'zone',
                        angle: () => 0,
                        radius: () => 0,
                        text: 'label',
                        fill: MUTED,
                        fontSize: 14,
                        dy: (shape === 'half' ? -radius * 0.2 : 0) + 18,
                        key: 'key',
                      }),
                    ]
                  : []),
                ...(showEnds
                  ? [
                      radialText(
                        [
                          {
                            key: 'min',
                            at: angle(min),
                            label: formatValue(min),
                          },
                          {
                            key: 'max',
                            at: angle(max),
                            label: formatValue(max),
                          },
                        ],
                        {
                          id: 'ends',
                          angle: 'at',
                          radius: () => 1,
                          radiusOffset: -thick / 2,
                          text: 'label',
                          fill: MUTED,
                          fontSize: 14,
                          dy: shape === 'half' ? 16 : 20,
                          key: 'key',
                        },
                      ),
                    ]
                  : []),
              ],
            } as never),
          ),
        ],
        scales: { x: null, y: null },
        theme: THEME,
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }) as any,
    {
      focusRing: false,
      tooltip: {
        ...tooltipOf(rtl, () => ({ rows: [] })),
        anchor: 'point',
        content: () => ({
          title: words,
          rows: [
            ...(zone ? [{ label: zone.label, value: '', color }] : []),
            ...(target
              ? [{ label: target.label, value: formatValue(target.value) }]
              : []),
          ],
        }),
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any,
  );

  const legend = zones.map((z, i): LegendItem => ({
    key: String(i),
    label: `${z.label}: ${formatValue(z.from)} – ${formatValue(z.to)}`,
    color: TONE[z.tone ?? 'neutral'],
    fill: TONE[z.tone ?? 'neutral'],
    dash: '',
    shape: 'block',
    hidden: false,
  }));
  return {
    definition,
    legend,
    table: {
      head: ['', options.valueLabel ?? ''],
      rows: [
        [options.label, words],
        ...(target ? [[target.label, formatValue(target.value)]] : []),
        ...zones.map((z) => [
          z.label,
          `${formatValue(z.from)} – ${formatValue(z.to)}`,
        ]),
      ],
    },
    patterns: [],
    empty: !Number.isFinite(value),
    legendByDefault: zones.length > 0,
    sparkline: false,
    summary: zone ? `${words}, ${zone.label}` : words,
  };
}
