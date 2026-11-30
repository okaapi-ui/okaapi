import { createChartRuntime } from '@tanstack/charts';
import { buildAreaChart } from './area-chart-core';
import { buildBarChart, type BarChartOptions } from './bar-chart-core';
import type { ChartModel } from './chart-shared';
import {
  buildPieChart,
  slicesOf,
  type PieChartOptions,
} from './pie-chart-core';

const rows = [
  { month: 'Jan', web: 10, shop: 30 },
  { month: 'Feb', web: 20, shop: -5 },
  { month: 'Mar', web: 5, shop: 15 },
];
const series = [
  { key: 'web', label: 'Web' },
  { key: 'shop', label: 'Shop' },
];
interface Point {
  x: number;
  y: number;
  datum: { x: string; y: number; series: string; from: number; to: number };
}
const draw = (model: ChartModel, width = 600) =>
  createChartRuntime().render(model.definition, { width, height: 300 });
const points = (model: ChartModel) => draw(model).points as unknown as Point[];
const bars = (more: Partial<BarChartOptions> = {}) =>
  points(buildBarChart({ rows, x: 'month', series, ...more }));

describe('bar chart core', () => {
  it('stacks up from zero, and down from zero below it', () => {
    const [, janShop, , febShop] = bars({ layout: 'stacked' });
    expect([janShop.datum.from, janShop.datum.to]).toEqual([10, 40]);
    expect([febShop.datum.from, febShop.datum.to]).toEqual([0, -5]);
  });

  it('makes shares that add up to one', () => {
    const last = bars({ layout: 'percent' }).filter((p) => p.datum.x === 'Mar');
    expect(Math.max(...last.map((p) => p.datum.to))).toBeCloseTo(1);
  });

  it('sorts by the total of the row', () => {
    const { table } = buildBarChart({
      rows,
      x: 'month',
      series,
      sort: 'descending',
    });
    expect(table.rows.map((r) => r[0])).toEqual(['Jan', 'Mar', 'Feb']);
  });

  it('starts on the right in Arabic, the first bar of a group too', () => {
    const at = (more: Partial<BarChartOptions>, key: string) =>
      bars(more).find((p) => p.datum.x === 'Jan' && p.datum.series === key)
        ?.x as number;
    expect(at({}, 'web')).toBeLessThan(at({}, 'shop'));
    expect(at({ rtl: true }, 'web')).toBeGreaterThan(at({ rtl: true }, 'shop'));
    expect(at({ rtl: true }, 'web')).toBeGreaterThan(300);
  });

  it('gives every series a texture but the first, unless told not to', () => {
    const make = (patterns?: boolean) =>
      buildBarChart({ rows, x: 'month', series, patterns, id: 'a' });
    expect(make().legend.map((l) => l.fill)).toEqual([
      'var(--ui-chart-1)',
      'url(#a-fill-1)',
    ]);
    expect(make(false).patterns).toEqual([]);
  });
});

describe('area chart core', () => {
  it('stacks what is there and keeps each own value for the tooltip', () => {
    const all = points(
      buildAreaChart({
        rows: [{ month: 'Jan', web: 10, shop: 30 }, rows[2]],
        x: 'month',
        series,
        layout: 'stacked',
      }),
    );
    const shop = all.find((p) => p.datum.series === 'shop');
    expect(shop?.datum.y).toBe(30);
    expect([shop?.datum.from, shop?.datum.to]).toEqual([10, 40]);
  });
});

describe('pie chart core', () => {
  const cities = [5, 40, 10, 20, 15, 10].map((orders, i) => ({
    city: `c${i}`,
    orders,
  }));
  const base: PieChartOptions = {
    rows: cities,
    name: 'city',
    value: 'orders',
    otherLabel: 'Other',
  };

  it('puts the biggest first and joins the rest', () => {
    const slices = slicesOf(base);
    expect(slices.map((s) => s.name)).toEqual([
      'c1',
      'c3',
      'c4',
      'c2',
      'Other',
    ]);
    expect(slices[4].amount).toBe(15);
  });

  it('never joins a single slice, and keeps the order when asked', () => {
    expect(slicesOf({ ...base, maxSlices: 6 })).toHaveLength(6);
    expect(slicesOf({ ...base, sort: 'none' })[0].name).toBe('c0');
  });

  it('leaves out what is not a positive number', () => {
    const bad = [
      { city: 'a', orders: -1 },
      { city: 'b', orders: null },
      { city: 'c', orders: 3 },
    ];
    expect(slicesOf({ ...base, rows: bad }).map((s) => s.name)).toEqual(['c']);
    expect(buildPieChart({ ...base, rows: [] }).empty).toBe(true);
  });

  it('lists every row in the table, also the joined ones', () => {
    const { table, legend } = buildPieChart(base);
    expect(table.rows).toHaveLength(6);
    expect(table.rows[1]).toEqual(['c1', '40', '40%']);
    expect(legend[4].color).toBe('var(--ui-chart-muted)');
  });

  it('gives shares of what is left when a slice is off', () => {
    const { legend } = buildPieChart({
      ...base,
      rows: cities.slice(1, 4),
      hidden: ['c1'],
    });
    expect(legend.find((l) => l.key === 'c3')?.label).toBe('c3 67%');
  });

  it('runs the other way round in Arabic', () => {
    const first = (rtl: boolean) =>
      points(buildPieChart({ ...base, rtl })).find(
        (p) => (p.datum as unknown as { name: string }).name === 'c1',
      )?.x as number;
    expect(first(false)).toBeGreaterThan(300);
    expect(first(true)).toBeLessThan(300);
  });

  it('draws in every shape, at any width', () => {
    for (const more of [
      {},
      { donut: true, center: '1' },
      { half: true, centerText: 'x' },
      { labels: true },
    ])
      for (const width of [120, 640])
        expect(() =>
          draw(buildPieChart({ ...base, ...more }), width),
        ).not.toThrow();
  });
});
