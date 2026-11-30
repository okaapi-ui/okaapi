import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    const onHiddenChange = vi.fn();
    render(
      <LineChart
        label="Orders"
        rows={rows}
        x="month"
        series={series}
        toggle
        onHiddenChange={onHiddenChange}
      />,
    );
    expect(screen.getByRole('img', { name: 'Orders' })).toBeTruthy();
    const web = screen.getByRole('button', { name: 'Web' });
    await userEvent.click(web);
    expect(web.getAttribute('aria-pressed')).toBe('false');
    expect(onHiddenChange).toHaveBeenCalledWith(['web']);
    await userEvent.click(
      screen.getByRole('switch', { name: 'Show as table' }),
    );
    expect(screen.getByRole('table', { name: 'Orders' })).toBeTruthy();
    expect(screen.getByRole('cell', { name: '40' })).toBeTruthy();
  });

  it('says so when there is nothing to draw', () => {
    render(
      <LineChart
        label="Orders"
        rows={[]}
        x="month"
        series={series}
        emptyMessage="No orders yet"
      />,
    );
    expect(screen.getByText('No orders yet')).toBeTruthy();
  });

  it('draws bars, areas and slices, with their numbers as a table', async () => {
    render(
      <>
        <BarChart label="Bars" rows={rows} x="month" series={series} />
        <AreaChart
          label="Areas"
          rows={rows}
          x="month"
          series={series}
          layout="stacked"
        />
        <PieChart label="Slices" rows={rows} name="month" value="shop" />
      </>,
    );
    for (const name of ['Bars', 'Areas', 'Slices'])
      expect(screen.getByRole('img', { name })).toBeTruthy();
    expect(screen.getByText('Jan 57%')).toBeTruthy();
    await userEvent.click(
      screen.getAllByRole('switch', { name: 'Show as table' })[2],
    );
    expect(screen.getByRole('columnheader', { name: 'Share' })).toBeTruthy();
  });

  it('draws combos, scatters, heatmaps and gauges', async () => {
    const { rerender } = render(
      <>
        <ComboChart
          label="Combo"
          rows={rows}
          x="month"
          series={[
            { key: 'web', label: 'Web', as: 'bar' },
            { key: 'shop', label: 'Shop', as: 'line' },
          ]}
        />
        <ScatterChart label="Scatter" rows={rows} x="web" y="shop" />
        <HeatmapChart label="Heat" rows={rows} x="month" y="web" value="shop" />
        <GaugeChart label="Score" value={64} />
      </>,
    );
    for (const name of ['Combo', 'Scatter', 'Heat', 'Score: 64'])
      expect(screen.getByRole('img', { name })).toBeTruthy();
    rerender(<GaugeChart label="Score" value={70} valueText="70%" />);
    expect(screen.getByRole('img', { name: 'Score: 70%' })).toBeTruthy();
  });

  it('draws radars, funnels, treemaps, waterfalls and spreads', async () => {
    const onRowSelect = vi.fn();
    const price = [{ d: 'a', open: 1, high: 4, low: 0, close: 3 }];
    render(
      <>
        <RadarChart label="Radar" rows={rows} x="month" series={series} />
        <FunnelChart label="Funnel" rows={rows} name="month" value="shop" />
        <TreemapChart
          label="Tree"
          rows={rows}
          name="month"
          value="shop"
          onRowSelect={onRowSelect}
        />
        <WaterfallChart label="Water" rows={rows} name="month" value="shop" />
        <HistogramChart label="Histo" rows={rows} value="shop" />
        <BoxChart label="Box" rows={rows} group="month" value="shop" />
        <CandlestickChart label="Candle" rows={price} x="d" />
      </>,
    );
    for (const name of [
      'Radar',
      'Funnel',
      'Tree',
      'Water',
      'Histo',
      'Box',
      'Candle',
    ])
      expect(screen.getByRole('img', { name })).toBeTruthy();
    const table = screen.getAllByRole('switch', { name: 'Show as table' })[0];
    await userEvent.click(table);
    expect((table as HTMLInputElement).checked).toBe(true);
    await userEvent.click(table);
    expect(screen.getByRole('img', { name: 'Radar' })).toBeTruthy();
  });
});
