import { createChartScene } from '@tanstack/charts';
import { smoothPath, stepPath } from './chart-shared';
import { buildLineChart, type LineChartOptions } from './line-chart-core';

const rows = [
  { month: 'Jan', web: 10, shop: 40 },
  { month: 'Feb', web: null, shop: 30 },
  { month: 'Mar', web: 30, shop: 20 },
];
const series = [
  { key: 'web', label: 'Web' },
  { key: 'shop', label: 'Shop' },
];
const build = (more: Partial<LineChartOptions> = {}) =>
  buildLineChart({ rows, x: 'month', series, ...more });
const scene = (more: Partial<LineChartOptions> = {}) =>
  createChartScene(
    build(more).definition as never,
    {
      width: 600,
      height: 300,
    } as never,
  );
/** The x pixel of each row, from the points a reader can reach. */
const places = (more: Partial<LineChartOptions> = {}) =>
  new Map(
    scene(more).points.map((p) => {
      const point = p as unknown as { xValue: string; x: number };
      return [point.xValue, point.x];
    }),
  );
const at = (map: Map<string, number>, key: string) => map.get(key) as number;

describe('line chart core', () => {
  it('keeps the rows in order whatever else is drawn', () => {
    for (const more of [
      {},
      { events: [{ x: 'Mar', label: 'New site' }] },
      { bands: [{ from: 10, to: 20, label: 'Normal' }] },
    ]) {
      const x = places(more);
      expect(at(x, 'Jan')).toBeLessThan(at(x, 'Feb'));
      expect(at(x, 'Feb')).toBeLessThan(at(x, 'Mar'));
    }
  });

  it('runs from right to left in Arabic', () => {
    const x = places({ rtl: true });
    expect(at(x, 'Jan')).toBeGreaterThan(at(x, 'Mar'));
  });

  it('keeps the place of a missing month when the gap is joined', () => {
    const only = { series: [series[0]], connectGaps: true };
    const x = places(only);
    const all = places();
    expect(at(x, 'Mar')).toBeCloseTo(at(all, 'Mar'), 0);
  });

  it('starts and ends the side axis where it is told to', () => {
    const y = (max: number) =>
      (scene({ yMin: 0, yMax: max }).points[0] as unknown as { y: number }).y;
    expect(y(1000)).toBeGreaterThan(y(50));
  });

  it('gives each line a colour and its own dash, and greys the fifth', () => {
    const five = Array.from({ length: 5 }, (_, i) => ({
      key: `k${i}`,
      label: `${i}`,
    }));
    const { legend } = build({ series: five });
    expect(new Set(legend.slice(0, 4).map((l) => l.color)).size).toBe(4);
    expect(new Set(legend.slice(0, 4).map((l) => l.dash)).size).toBe(4);
    expect(legend[4].color).toBe('var(--ui-chart-muted)');
    expect(build({ highlight: 'shop' }).legend[0].color).toBe(
      'var(--ui-chart-muted)',
    );
  });

  it('writes every row in the table, with a dash for a missing value', () => {
    const { table } = build({ hidden: ['web'] });
    expect(table.head).toEqual(['', 'Web', 'Shop']);
    expect(table.rows[1]).toEqual(['Feb', '–', '30']);
  });

  it('writes dates in UTC, in the language asked for', () => {
    const dates = [
      { d: new Date('2026-01-01T00:30:00Z'), v: 1 },
      { d: new Date('2026-06-01T00:30:00Z'), v: 2 },
    ];
    const { table } = buildLineChart({
      rows: dates,
      x: 'd',
      series: [{ key: 'v', label: 'Value' }],
      locale: 'ar-EG',
    });
    expect(table.rows[0][0]).toContain('١');
  });

  it('knows when there is nothing to draw', () => {
    expect(build({ rows: [] }).empty).toBe(true);
    expect(build({ rows: [{ month: 'Jan', web: null }] }).empty).toBe(true);
    expect(build().empty).toBe(false);
    expect(() => scene({ rows: [] })).not.toThrow();
  });

  it('never draws a smooth curve past a peak', () => {
    const ys = [
      ...smoothPath([
        [0, 100],
        [10, 0],
        [20, 100],
      ]).matchAll(/,(-?[\d.]+)/g),
    ].map((m) => Number(m[1]));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(100);
  });

  it('holds a step until the next value', () => {
    expect(
      stepPath([
        [0, 5],
        [10, 8],
      ]),
    ).toBe('M0,5H10V8');
  });
});
