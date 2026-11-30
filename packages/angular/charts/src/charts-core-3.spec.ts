import { createChartRuntime } from '@tanstack/charts';
import { englishLabels as words } from '../../src/lib/ui-labels';
import { boxOf, buildBoxChart } from './box-chart-core';
import { buildCandlestickChart, movingAverage } from './candlestick-chart-core';
import type { ChartModel } from './chart-shared';
import { buildFunnelChart, stepsOf } from './funnel-chart-core';
import { binsOf, buildHistogramChart, quantile } from './histogram-chart-core';
import { buildRadarChart, roundUp } from './radar-chart-core';
import { buildTreemapChart } from './treemap-chart-core';
import { buildWaterfallChart, runningSteps } from './waterfall-chart-core';

interface Point {
  x: number;
  y: number;
  datum: Record<string, unknown>;
}
const points = (model: ChartModel, width = 600) =>
  createChartRuntime().render(model.definition, { width, height: 300 })
    .points as unknown as Point[];

describe('radar core', () => {
  const rows = [
    { skill: 'a', one: 80 },
    { skill: 'b', one: 40 },
    { skill: 'c', one: null },
    { skill: 'd', one: 60 },
  ];
  const options = { rows, x: 'skill', series: [{ key: 'one', label: 'One' }] };

  it('rounds the rim up', () => {
    expect([0, 0.03, 81, 100, 180].map(roundUp)).toEqual([
      1, 0.05, 100, 100, 200,
    ]);
  });

  it('runs clockwise, and the other way in Arabic', () => {
    const b = (rtl: boolean) =>
      points(buildRadarChart({ ...options, rtl })).find(
        (p) => p.datum['x'] === 'b',
      )?.x as number;
    expect(b(false)).toBeGreaterThan(300);
    expect(b(true)).toBeLessThan(300);
  });

  it('leaves out a missing value, and writes it as a dash', () => {
    const model = buildRadarChart(options);
    expect(points(model)).toHaveLength(3);
    expect(model.table.rows[2]).toEqual(['c', '–']);
  });
});

describe('funnel core', () => {
  const rows = [
    { step: 'a', n: 200 },
    { step: 'b', n: 50 },
    { step: 'c', n: 0 },
    { step: 'd', n: 5 },
  ];
  it('gives the share of the first step and of the one before', () => {
    const steps = stepsOf(rows, 'step', 'n');
    expect(steps.map((s) => s.share)).toEqual([1, 0.25, 0, 0.025]);
    expect(steps.map((s) => s.kept)).toEqual([1, 0.25, 0, 0]);
  });

  it('is empty when nobody starts', () => {
    const make = (data: object[]) =>
      buildFunnelChart({ rows: data, name: 'step', value: 'n', words });
    expect(make([]).empty).toBe(true);
    expect(make(rows).empty).toBe(false);
    expect(points(make(rows))).toHaveLength(4);
  });
});

describe('treemap core', () => {
  const rows = [
    { city: 'a', region: 'r1', n: 10 },
    { city: 'a', region: 'r2', n: 30 },
    { city: 'c', region: 'r2', n: 0 },
  ];
  it('keeps two parts with one name apart, and finds their rows', () => {
    const model = buildTreemapChart({
      rows,
      name: 'city',
      value: 'n',
      group: 'region',
      words,
    });
    const tiles = points(model);
    expect(tiles).toHaveLength(2);
    expect(tiles.map((t) => model.rowOf?.(t.datum))).toEqual(
      expect.arrayContaining([rows[0], rows[1]]),
    );
    expect(model.table.rows[0]).toEqual(['a', 'r2', '30', '75%']);
  });

  it('draws nothing when every group is off', () => {
    expect(() =>
      points(
        buildTreemapChart({
          rows,
          name: 'city',
          value: 'n',
          group: 'region',
          hidden: ['r1', 'r2'],
          words,
        }),
      ),
    ).not.toThrow();
  });
});

describe('waterfall core', () => {
  const rows = [
    { step: 'a', n: 100 },
    { step: 'b', n: -130 },
    { step: 'c', total: true },
    { step: 'd', n: 10 },
  ];
  it('starts each step where the one before ended', () => {
    expect(
      runningSteps(rows, 'step', 'n', 'total').map((s) => [
        s.kind,
        s.from,
        s.to,
      ]),
    ).toEqual([
      ['increase', 0, 100],
      ['decrease', 100, -30],
      ['total', 0, -30],
      ['increase', -30, -20],
    ]);
  });

  it('writes a sign, and only names the kinds it has', () => {
    const model = buildWaterfallChart({
      rows: rows.slice(0, 2),
      name: 'step',
      value: 'n',
      words,
    });
    expect(model.table.rows.map((r) => r[1])).toEqual(['+100', '−130']);
    expect(model.legend.map((l) => l.label)).toEqual(['Increase', 'Decrease']);
    expect(points(model)).toHaveLength(2);
  });
});

describe('histogram core', () => {
  it('counts every value once, with round edges', () => {
    const values = [0.1, 0.2, 0.3, 0.3, 0.9, 1];
    const bins = binsOf(values, 5);
    expect(bins.reduce((sum, b) => sum + b.count, 0)).toBe(values.length);
    expect(bins.map((b) => b.from)).toContain(0.2);
    for (const b of bins) expect(String(b.from).length).toBeLessThan(6);
  });

  it('works for one value, equal values and none', () => {
    expect(binsOf([])).toEqual([]);
    expect(binsOf([7])[0].count).toBe(1);
    expect(binsOf([5, 5, 5])[0].count).toBe(3);
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    const make = (rows: object[]) =>
      buildHistogramChart({ rows, value: 'v', median: true, words });
    expect(make([]).empty).toBe(true);
    expect(() => points(make([{ v: 3 }, { v: 9 }]))).not.toThrow();
  });
});

describe('box plot core', () => {
  it('finds the five numbers and what is far from them', () => {
    const box = boxOf('a', [1, 2, 3, 4, 100]);
    expect([box.low, box.q1, box.median, box.q3, box.high]).toEqual([
      1, 2, 3, 4, 4,
    ]);
    expect(box.outliers).toEqual([100]);
  });

  it('draws one box for each group', () => {
    const model = buildBoxChart({
      rows: [
        { g: 'a', v: 1 },
        { g: 'a', v: 5 },
        { g: 'b', v: 3 },
        { g: 'b', v: null },
      ],
      group: 'g',
      value: 'v',
      words,
    });
    expect(points(model)).toHaveLength(2);
    expect(model.table.rows[1][0]).toBe('b');
  });
});

describe('candlestick core', () => {
  it('averages the last values, once there are enough', () => {
    expect(movingAverage([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5]);
  });

  it('leaves out a day with a missing price, and draws a flat one', () => {
    const model = buildCandlestickChart({
      rows: [
        { d: 'a', open: 1, high: 4, low: 0, close: 3 },
        { d: 'b', open: 2, high: 2, low: 2, close: 2 },
        { d: 'c', open: 2, high: null, low: 2, close: 2 },
      ],
      x: 'd',
      average: 2,
      references: [{ value: 2, label: 'x' }],
      words,
    });
    expect(points(model)).toHaveLength(2);
    expect(model.legend.map((l) => l.mark?.fill)).toEqual([
      'none',
      'var(--ui-chart-2)',
    ]);
  });
});
