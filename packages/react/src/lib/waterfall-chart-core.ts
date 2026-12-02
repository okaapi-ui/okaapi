// What a waterfall draws, without a framework: options in, a TanStack Charts definition, the
// legend and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { barY, defineChart, link, ruleY, text } from '@tanstack/charts';
import { decorative } from '@tanstack/charts/mark/decorative';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import {
  axisName,
  BASELINE,
  FOCUS_RING,
  xFocus,
  GRID,
  MUTED,
  NOTE,
  paint,
  readNumber,
  THEME,
  TICK_LABELS,
  tooltipOf,
  type ChartModel,
  type ChartWords,
} from './chart-shared.js';

export interface WaterfallChartOptions {
  rows: readonly object[];
  /** The row fields with the step's name and how much it adds or takes away. */
  name: string;
  value: string;
  /** The row field that is true where the bar is the total so far; its number is not needed. */
  total?: string;
  valueLabels?: boolean;
  xLabel?: string;
  yLabel?: string;
  formatValue?: (value: number) => string;
  words: ChartWords;
  patterns?: boolean;
  locale?: string;
  rtl?: boolean;
  id?: string;
}

type Kind = 'increase' | 'decrease' | 'total';
interface Step {
  row: object;
  name: string;
  kind: Kind;
  /** What it adds or takes away; on a total, the total. */
  amount: number;
  from: number;
  to: number;
}

/** Each step, from where the one before it ended. */
export function runningSteps(
  rows: readonly object[],
  name: string,
  value: string,
  total?: string,
): Step[] {
  let at = 0;
  return rows.map((row) => {
    const isTotal = Boolean(total && (row as Record<string, unknown>)[total]);
    const label = String((row as Record<string, unknown>)[name]);
    if (isTotal)
      return { row, name: label, kind: 'total', amount: at, from: 0, to: at };
    const amount = readNumber(row, value) ?? 0;
    const from = at;
    at += amount;
    return {
      row,
      name: label,
      kind: amount < 0 ? 'decrease' : 'increase',
      amount,
      from,
      to: at,
    };
  });
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildWaterfallChart(
  options: WaterfallChartOptions,
): ChartModel {
  const {
    rows,
    words,
    valueLabels = true,
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const signed = (s: Step) =>
    s.kind === 'increase'
      ? `+${formatValue(s.amount)}`
      : s.kind === 'decrease'
        ? `−${formatValue(-s.amount)}`
        : formatValue(s.amount);
  const steps = runningSteps(rows, options.name, options.value, options.total);
  const kinds = (['increase', 'decrease', 'total'] as const).filter((k) =>
    steps.some((s) => s.kind === k),
  );
  const label: Record<Kind, string> = {
    increase: words.chartIncrease,
    decrease: words.chartDecrease,
    total: words.chartTotal,
  };
  const tone = { increase: 1, decrease: 2, total: 'muted' } as const;
  const { legend, patterns } = paint(
    kinds.map((key) => ({ key, label: label[key], color: tone[key] })),
    { patterns: options.patterns, id: options.id, shape: 'block' },
  );
  const look = new Map(legend.map((item) => [item.key, item]));
  const names = steps.map((s) => s.name);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marks: any[] = [
    decorative(
      link(
        steps.slice(1).map((s, i) => ({
          key: String(i),
          x1: steps[i].name,
          x2: s.name,
          at: steps[i].to,
        })),
        {
          id: 'levels',
          x1: 'x1',
          x2: 'x2',
          y1: 'at',
          y2: 'at',
          key: 'key',
          stroke: MUTED,
          strokeWidth: 1,
          strokeDasharray: '3 3',
        },
      ),
    ),
    barY(steps, {
      id: 'steps',
      x: 'name',
      y1: 'from',
      y2: 'to',
      fill: (s: Step) => look.get(s.kind)?.fill ?? '',
      radius: 3,
      maxThickness: 64,
    }),
    ruleY([0], {
      id: 'zero',
      stroke: 'var(--ui-border)',
      strokeOpacity: 1,
    }),
  ];
  if (valueLabels)
    marks.push(
      decorative(
        text(steps, {
          id: 'values',
          x: 'name',
          y: (s: Step) =>
            s.kind === 'decrease'
              ? Math.min(s.from, s.to)
              : Math.max(s.from, s.to),
          text: signed,
          dy: (s: Step) => (s.kind === 'decrease' ? 14 : -12),
          ...NOTE,
        }),
      ),
    );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    marks,
    theme: THEME,
    scales: {
      x: {
        scale: scaleBand<string>().domain(names).padding(0.28),
        reverse: rtl,
        axis: {
          label: axisName(options.xLabel),
          line: BASELINE,
          ticks: { line: false },
          tickLabels: { ...TICK_LABELS, thin: true },
        },
      },
      y: {
        scale: scaleLinear,
        nice: true,
        grid: GRID,
        side: rtl ? 'right' : 'left',
        axis: {
          label: axisName(options.yLabel),
          line: false,
          ticks: { line: false, count: 5, format: formatValue },
          tickLabels: TICK_LABELS,
        },
      },
    },
    focusRing: FOCUS_RING,
    focus: xFocus(rtl),
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      content: (points: readonly { datum: Step }[]) => {
        const s = points[0]?.datum;
        return s
          ? {
              title: s.name,
              rows: [
                {
                  label: label[s.kind],
                  value: signed(s),
                  color: look.get(s.kind)?.color,
                },
                ...(s.kind === 'total'
                  ? []
                  : [{ label: words.chartTotal, value: formatValue(s.to) }]),
              ],
            }
          : { rows: [] };
      },
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  return {
    definition,
    legend,
    table: {
      head: [options.xLabel ?? '', words.chartValue, words.chartTotal],
      rows: steps.map((s) => [s.name, signed(s), formatValue(s.to)]),
    },
    patterns,
    empty: steps.length === 0,
    legendByDefault: true,
    sparkline: false,
  };
}
