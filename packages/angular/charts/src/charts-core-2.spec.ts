import { createChartRuntime } from '@tanstack/charts';
import type { ChartModel } from './chart-shared';
import { buildComboChart } from './combo-chart-core';
import {
  buildGaugeChart,
  gaugeRatio,
  zoneOf,
  type GaugeZone,
} from './gauge-chart-core';
import { buildHeatmapChart, stepOf, stepStarts } from './heatmap-chart-core';
import { buildScatterChart, fitLine } from './scatter-chart-core';

interface Point {
  x: number;
  y: number;
  datum: Record<string, unknown>;
}
const points = (model: ChartModel, width = 600) =>
  createChartRuntime().render(model.definition, { width, height: 300 })
    .points as unknown as Point[];

describe('combo chart core', () => {
  const rows = [
    { month: 'Jan', orders: 10, target: 20, phone: 3 },
    { month: 'Feb', orders: 30, target: 20, phone: 4 },
  ];
  const series = [
    { key: 'orders', label: 'Orders', as: 'bar' as const },
    { key: 'target', label: 'Target', as: 'line' as const },
    { key: 'phone', label: 'Phone', as: 'line' as const },
  ];

  it('puts the line over the middle of its bar, on the same scale', () => {
    const all = points(buildComboChart({ rows, x: 'month', series }));
    const of = (key: string) =>
      all.filter((p) => p.datum['series'] === key) as Point[];
    expect(of('target')[0].x).toBeCloseTo(of('orders')[0].x);
    expect(of('target')[0].y).toBeLessThan(of('orders')[0].y);
    expect(of('target')[1].y).toBeGreaterThan(of('orders')[1].y);
  });

  it('dashes the second line, in the legend too', () => {
    const { legend } = buildComboChart({ rows, x: 'month', series });
    expect(legend.map((l) => l.shape)).toEqual(['block', 'line', 'line']);
    expect(legend[1].dash).toBe('');
    expect(legend[2].dash).not.toBe('');
  });
});

describe('scatter chart core', () => {
  const rows = [
    { item: 'a', kind: 'k1', price: 0, orders: 1, profit: 100 },
    { item: 'b', kind: 'k2', price: 10, orders: 21, profit: 400 },
    { item: 'c', kind: 'k2', price: 20, orders: null, profit: 1 },
  ];

  it('fits a straight line, and gives up on a vertical one', () => {
    expect(
      fitLine([
        { x: 0, y: 1 },
        { x: 10, y: 21 },
        { x: 5, y: 11 },
      ]),
    ).toEqual({ slope: 2, start: 1 });
    expect(
      fitLine([
        { x: 3, y: 1 },
        { x: 3, y: 9 },
      ]),
    ).toBeNull();
  });

  it('leaves out a point with a missing number, and gives groups shapes', () => {
    const model = buildScatterChart({
      rows,
      x: 'price',
      y: 'orders',
      group: 'kind',
      name: 'item',
    });
    expect(points(model)).toHaveLength(2);
    expect(model.table.rows).toHaveLength(2);
    expect(model.legend[0].mark?.fill).not.toBe('none');
    expect(model.legend[1].mark?.fill).toBe('none');
  });

  it('puts low numbers on the right in Arabic', () => {
    const x = (rtl: boolean) =>
      points(buildScatterChart({ rows, x: 'price', y: 'orders', rtl })).find(
        (p) => p.datum['x'] === 0,
      )?.x as number;
    expect(x(true)).toBeGreaterThan(x(false));
  });

  it('draws bubbles, names and a trend', () => {
    expect(() =>
      points(
        buildScatterChart({
          rows,
          x: 'price',
          y: 'orders',
          size: 'profit',
          name: 'item',
          nameLabels: true,
          trend: true,
          yReferences: [{ value: 5, label: 'x' }],
          xReferences: [{ value: 5, label: 'x' }],
        }),
      ),
    ).not.toThrow();
  });
});

describe('heatmap core', () => {
  it('cuts five equal steps, or the given ones', () => {
    expect(stepStarts([0, 100])).toEqual([0, 20, 40, 60, 80]);
    expect(stepStarts([1, 2], [30, 0, 10])).toEqual([0, 10, 30]);
    expect(stepStarts([7, 7])).toEqual([7]);
    expect(stepOf(100, [0, 20, 40, 60, 80])).toBe(4);
    expect(stepOf(19.9, [0, 20])).toBe(0);
  });

  const rows = [
    { day: 'Sat', hour: '9', orders: 0 },
    { day: 'Sat', hour: '11', orders: 100 },
    { day: 'Sun', hour: '9', orders: 50 },
  ];
  it('draws each cell once and leaves a missing one empty', () => {
    const model = buildHeatmapChart({
      rows,
      x: 'hour',
      y: 'day',
      value: 'orders',
    });
    expect(points(model)).toHaveLength(3);
    expect(model.table).toEqual({
      head: ['', '9', '11'],
      rows: [
        ['Sat', '0', '100'],
        ['Sun', '50', '–'],
      ],
    });
    expect(model.legend).toHaveLength(5);
  });
});

describe('gauge core', () => {
  const zones: GaugeZone[] = [
    { from: 0, to: 50, label: 'Low', tone: 'danger' },
    { from: 50, to: 100, label: 'Good', tone: 'success' },
  ];

  it('keeps the level inside its range', () => {
    expect(gaugeRatio(150, 0, 100)).toBe(1);
    expect(gaugeRatio(-5, 0, 100)).toBe(0);
    expect(gaugeRatio(5, 5, 5)).toBe(0);
  });

  it('gives the border to the higher zone, and the end to the last', () => {
    expect(zoneOf(50, zones)?.label).toBe('Good');
    expect(zoneOf(100, zones)?.label).toBe('Good');
    expect(zoneOf(120, zones)).toBeUndefined();
  });

  it('says the value and its zone in the name', () => {
    expect(buildGaugeChart({ label: 'Score', value: 64, zones }).summary).toBe(
      '64, Good',
    );
  });

  it('draws in every shape, at any size, in both directions', () => {
    for (const shape of ['arc', 'half', 'ring'] as const)
      for (const width of [80, 640])
        for (const rtl of [true, false])
          expect(() =>
            points(
              buildGaugeChart({
                label: 'Score',
                value: 64,
                shape,
                rtl,
                zones,
                target: { value: 80, label: 'Target' },
              }),
              width,
            ),
          ).not.toThrow();
  });
});
