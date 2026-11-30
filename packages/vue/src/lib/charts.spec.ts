import { createApp, h, nextTick } from 'vue';
import {
  AreaChart,
  BarChart,
  BoxChart,
  CandlestickChart,
  ComboChart,
  FunnelChart,
  GaugeChart,
  HeatmapChart,
  HistogramChart,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  TreemapChart,
  WaterfallChart,
} from '../charts.js';

const rows = [
  { month: 'Jan', web: 10, shop: 40 },
  { month: 'Feb', web: 20, shop: 30 },
];
const series = [
  { key: 'web', label: 'Web' },
  { key: 'shop', label: 'Shop' },
];

describe('LineChart', () => {
  it('is named, shows its numbers as a table, and switches lines off', async () => {
    const hidden = vi.fn();
    const root = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      render: () =>
        h(LineChart, {
          label: 'Orders',
          rows,
          x: 'month',
          series,
          toggle: true,
          'onUpdate:hidden': hidden,
        }),
    });
    app.mount(root);
    await nextTick();
    expect(root.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(
      'Orders',
    );
    const key = root.querySelector<HTMLElement>('.ui-chart__key');
    key?.click();
    await nextTick();
    expect(key?.getAttribute('aria-pressed')).toBe('false');
    expect(hidden).toHaveBeenCalledWith(['web']);
    root.querySelector<HTMLElement>('.ui-chart__switch input')?.click();
    await nextTick();
    expect(root.querySelector('table')?.textContent).toContain('40');
    app.unmount();
  });

  it('draws bars, areas and slices', async () => {
    const root = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      render: () => [
        h(BarChart, { label: 'Bars', rows, x: 'month', series }),
        h(AreaChart, { label: 'Areas', rows, x: 'month', series }),
        h(PieChart, { label: 'Slices', rows, name: 'month', value: 'shop' }),
      ],
    });
    app.mount(root);
    await nextTick();
    expect(
      [...root.querySelectorAll('[role="img"]')].map((e) =>
        e.getAttribute('aria-label'),
      ),
    ).toEqual(['Bars', 'Areas', 'Slices']);
    expect(root.textContent).toContain('Jan 57%');
    app.unmount();
  });

  it('draws combos, scatters, heatmaps and gauges', async () => {
    const root = document.body.appendChild(document.createElement('div'));
    const app = createApp({
      render: () => [
        h(ComboChart, {
          label: 'Combo',
          rows,
          x: 'month',
          series: [
            { key: 'web', label: 'Web', as: 'bar' },
            { key: 'shop', label: 'Shop', as: 'line' },
          ],
        }),
        h(ScatterChart, { label: 'Scatter', rows, x: 'web', y: 'shop' }),
        h(HeatmapChart, {
          label: 'Heat',
          rows,
          x: 'month',
          y: 'web',
          value: 'shop',
        }),
        h(GaugeChart, { label: 'Score', value: 64 }),
      ],
    });
    app.mount(root);
    await nextTick();
    expect(
      [...root.querySelectorAll('[role="img"]')].map((e) =>
        e.getAttribute('aria-label'),
      ),
    ).toEqual(['Combo', 'Scatter', 'Heat', 'Score: 64']);
    app.unmount();
  });

  it('draws radars, funnels, treemaps, waterfalls and spreads', async () => {
    const root = document.body.appendChild(document.createElement('div'));
    const base = { rows, name: 'month', value: 'shop' };
    const app = createApp({
      render: () => [
        h(RadarChart, { label: 'Radar', rows, x: 'month', series }),
        h(FunnelChart, { label: 'Funnel', ...base }),
        h(TreemapChart, { label: 'Tree', ...base }),
        h(WaterfallChart, { label: 'Water', ...base }),
        h(HistogramChart, { label: 'Histo', rows, value: 'shop' }),
        h(BoxChart, { label: 'Box', rows, group: 'month', value: 'shop' }),
        h(CandlestickChart, {
          label: 'Candle',
          rows: [{ d: 'a', open: 1, high: 4, low: 0, close: 3 }],
          x: 'd',
        }),
      ],
    });
    app.mount(root);
    await nextTick();
    expect(
      [...root.querySelectorAll('[role="img"]')].map((e) =>
        e.getAttribute('aria-label'),
      ),
    ).toEqual(['Radar', 'Funnel', 'Tree', 'Water', 'Histo', 'Box', 'Candle']);
    app.unmount();
  });
});
