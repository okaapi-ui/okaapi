// What a treemap draws, without a framework: options in, a TanStack Charts definition, the legend
// and the data table out.
// This file is the same in @okaapi-ui/angular/charts, /react and /vue (tools/api-parity.mjs
// checks it); each package wraps it in its own components.
import { defineChart } from '@tanstack/charts';
import { treemap, type TreemapNode } from '@tanstack/charts/hierarchy/treemap';
import {
  paint,
  readNumber,
  TEXT,
  THEME,
  tooltipOf,
  type ChartModel,
  type ChartWords,
} from './chart-shared.js';

export interface TreemapChartOptions {
  rows: readonly object[];
  /** The row fields with the name and the number of a part. */
  name: string;
  value: string;
  /** The row field with the group a part belongs to. */
  group?: string;
  /** The group to bring forward; the others turn grey. */
  highlight?: string;
  hidden?: readonly string[];
  formatValue?: (value: number) => string;
  nameLabel?: string;
  groupLabel?: string;
  valueLabel?: string;
  words: ChartWords;
  locale?: string;
  rtl?: boolean;
}

interface Tile {
  id: string;
  parent: string | null;
  row?: object;
  name: string;
  group: string;
  amount: number;
}

/** The chart, its legend and its table, from plain options. Pure: the same on a server. */
export function buildTreemapChart(options: TreemapChartOptions): ChartModel {
  const {
    rows,
    hidden = [],
    highlight,
    words,
    locale = 'en',
    rtl = false,
  } = options;
  const plain = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  });
  const formatValue = options.formatValue ?? ((v: number) => plain.format(v));
  const read = (row: object, key?: string) =>
    key ? String((row as Record<string, unknown>)[key] ?? '') : '';

  const parts = rows.flatMap((row, i): Tile[] => {
    const amount = readNumber(row, options.value);
    const group = read(row, options.group);
    return amount === null || amount <= 0
      ? []
      : [
          {
            id: `part ${i}`,
            parent: `group ${group}`,
            row,
            name: read(row, options.name),
            group,
            amount,
          },
        ];
  });
  const groups = [...new Set(parts.map((p) => p.group))];
  const { legend: painted } = paint(
    groups.map((key) => ({ key, label: key })),
    { hidden, highlight, patterns: false, shape: 'block' },
  );
  // Soft fills, so the names on them keep full contrast; the edge carries the colour.
  const soft = (color: string) =>
    `color-mix(in oklab, ${color} 22%, var(--ui-surface))`;
  const legend = painted.map((item) => ({
    ...item,
    mark: {
      d: 'M3 1H25V11H3Z',
      fill: soft(item.color),
      stroke: item.color,
    },
  }));
  const shown = parts.filter((p) => !hidden.includes(p.group));
  const whole = shown.reduce((sum, p) => sum + p.amount, 0);
  const colors = new Map(legend.map((g) => [g.key, g.color]));
  const colorOf = (node: TreemapNode<Tile>) =>
    colors.get(node.data?.group ?? '') ?? 'var(--ui-chart-1)';
  const node = (id: string, parent: string | null): Tile => ({
    id,
    parent,
    name: '',
    group: '',
    amount: 0,
  });
  const tree: Tile[] = [
    node('root', null),
    ...groups
      .filter((g) => !hidden.includes(g))
      .map((g) => node(`group ${g}`, 'root')),
    ...shown,
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const definition: any = defineChart({
    margin: 2,
    marks: shown.length
      ? [
          treemap(tree, {
            id: 'tiles',
            nodeId: 'id',
            parentId: 'parent',
            value: 'amount',
            sort: (a, b) => b.value - a.value,
            paddingInner: 2,
            fill: (n) => soft(colorOf(n)),
            stroke: (n) => colorOf(n),
            strokeWidth: 1.5,
            inset: 1,
            radius: 3,
            label: (n: TreemapNode<Tile>) => n.data?.name ?? '',
            labelFill: () => TEXT,
            labelFontSize: 14,
            states: [
              {
                when: { focus: 'primary' },
                style: { stroke: TEXT, strokeWidth: 3 },
              },
            ],
          }),
        ]
      : [],
    scales: { x: null, y: null },
    theme: THEME,
    focusRing: { radius: 0, strokeWidth: 0 },
    tooltip: {
      ...tooltipOf(rtl, () => ({ rows: [] })),
      anchor: 'point',
      content: (points: readonly { datum: TreemapNode<Tile> }[]) => {
        const tile = points[0]?.datum.data;
        return tile
          ? {
              title: tile.name,
              rows: [
                {
                  label: tile.group || (options.valueLabel ?? words.chartValue),
                  value: formatValue(tile.amount),
                  color: colors.get(tile.group),
                },
                {
                  label: words.chartShare,
                  value: percent.format(whole ? tile.amount / whole : 0),
                },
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
      head: [
        options.nameLabel ?? '',
        ...(options.group ? [options.groupLabel ?? ''] : []),
        options.valueLabel ?? words.chartValue,
        words.chartShare,
      ],
      rows: [...parts]
        .sort((a, b) => b.amount - a.amount)
        .map((p) => {
          const all = parts.reduce((sum, x) => sum + x.amount, 0);
          return [
            p.name,
            ...(options.group ? [p.group] : []),
            formatValue(p.amount),
            percent.format(p.amount / all),
          ];
        }),
    },
    patterns: [],
    empty: parts.length === 0,
    legendByDefault: groups.length > 1,
    sparkline: false,
    rowOf: (datum) => (datum as TreemapNode<Tile>).data?.row,
  };
}
