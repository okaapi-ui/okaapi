'use client';

import { useMemo } from 'react';
import { ChartFrame, useChart, type ChartFrameProps } from './chart-frame.js';
import { buildAreaChart, type AreaChartOptions } from './area-chart-core.js';
import { buildBarChart, type BarChartOptions } from './bar-chart-core.js';
import { buildLineChart, type LineChartOptions } from './line-chart-core.js';
import { buildComboChart, type ComboChartOptions } from './combo-chart-core.js';
import {
  buildScatterChart,
  type ScatterChartOptions,
} from './scatter-chart-core.js';
import {
  buildHeatmapChart,
  type HeatmapChartOptions,
} from './heatmap-chart-core.js';
import { buildGaugeChart, type GaugeChartOptions } from './gauge-chart-core.js';
import { buildRadarChart, type RadarChartOptions } from './radar-chart-core.js';
import {
  buildFunnelChart,
  type FunnelChartOptions,
} from './funnel-chart-core.js';
import {
  buildTreemapChart,
  type TreemapChartOptions,
} from './treemap-chart-core.js';
import {
  buildWaterfallChart,
  type WaterfallChartOptions,
} from './waterfall-chart-core.js';
import {
  buildHistogramChart,
  type HistogramChartOptions,
} from './histogram-chart-core.js';
import { buildBoxChart, type BoxChartOptions } from './box-chart-core.js';
import {
  buildCandlestickChart,
  type CandlestickChartOptions,
} from './candlestick-chart-core.js';
import { buildPieChart, type PieChartOptions } from './pie-chart-core.js';

/** A chart drawn from rows. */
export interface RowsProps<T extends object> extends ChartFrameProps<T> {
  rows: readonly T[];
}

/** What the frame fills in itself. */
type Own = 'rows' | 'hidden' | 'rtl' | 'id' | 'locale';

export interface LineChartProps<T extends object>
  extends RowsProps<T>, Omit<LineChartOptions, Own> {}
export interface BarChartProps<T extends object>
  extends RowsProps<T>, Omit<BarChartOptions, Own> {}
export interface AreaChartProps<T extends object>
  extends RowsProps<T>, Omit<AreaChartOptions, Own> {}
export interface PieChartProps<T extends object>
  extends RowsProps<T>, Omit<PieChartOptions, Own | 'otherLabel'> {
  otherLabel?: string;
}

/**
 * How values change over time or along a scale.
 *
 * ```tsx
 * <LineChart label="Orders" rows={rows} x="month" series={series} />
 * ```
 */
export function LineChart<T extends object>(props: LineChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    series,
    curve,
    points,
    connectGaps,
    highlight,
    endLabels,
    extremes,
    references,
    bands,
    events,
    range,
    forecastFrom,
    xLabel,
    yLabel,
    yMin,
    yMax,
    formatX,
    formatY,
    sparkline,
  } = props;
  // A new definition is a redraw, so it is made again only when an option changes.
  const model = useMemo(
    () =>
      buildLineChart({
        ...own,
        rows,
        x,
        series,
        curve,
        points,
        connectGaps,
        highlight,
        endLabels,
        extremes,
        references,
        bands,
        events,
        range,
        forecastFrom,
        xLabel,
        yLabel,
        yMin,
        yMax,
        formatX,
        formatY,
        sparkline,
      }),
    [
      own,
      rows,
      x,
      series,
      curve,
      points,
      connectGaps,
      highlight,
      endLabels,
      extremes,
      references,
      bands,
      events,
      range,
      forecastFrom,
      xLabel,
      yLabel,
      yMin,
      yMax,
      formatX,
      formatY,
      sparkline,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

/**
 * Amounts to compare: side by side, stacked or as shares of a whole.
 *
 * ```tsx
 * <BarChart label="Orders" rows={rows} x="month" series={series} />
 * ```
 */
export function BarChart<T extends object>(props: BarChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    series,
    layout,
    horizontal,
    sort,
    valueLabels,
    references,
    highlight,
    xLabel,
    yLabel,
    yMin,
    yMax,
    formatX,
    formatY,
  } = props;
  const model = useMemo(
    () =>
      buildBarChart({
        ...own,
        rows,
        x,
        series,
        layout,
        horizontal,
        sort,
        valueLabels,
        references,
        highlight,
        xLabel,
        yLabel,
        yMin,
        yMax,
        formatX,
        formatY,
      }),
    [
      own,
      rows,
      x,
      series,
      layout,
      horizontal,
      sort,
      valueLabels,
      references,
      highlight,
      xLabel,
      yLabel,
      yMin,
      yMax,
      formatX,
      formatY,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

/**
 * How much, over time: one amount, or parts that add up to a whole.
 *
 * ```tsx
 * <AreaChart label="Orders" rows={rows} x="month" series={series} layout="stacked" />
 * ```
 */
export function AreaChart<T extends object>(props: AreaChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    series,
    layout,
    curve,
    references,
    highlight,
    xLabel,
    yLabel,
    yMin,
    yMax,
    formatX,
    formatY,
  } = props;
  const model = useMemo(
    () =>
      buildAreaChart({
        ...own,
        rows,
        x,
        series,
        layout,
        curve,
        references,
        highlight,
        xLabel,
        yLabel,
        yMin,
        yMax,
        formatX,
        formatY,
      }),
    [
      own,
      rows,
      x,
      series,
      layout,
      curve,
      references,
      highlight,
      xLabel,
      yLabel,
      yMin,
      yMax,
      formatX,
      formatY,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

/**
 * Parts of one whole, up to five: the rest join into one slice. A pie, a donut or half a ring.
 *
 * ```tsx
 * <PieChart label="Orders" rows={rows} name="channel" value="orders" />
 * ```
 */
export function PieChart<T extends object>(props: PieChartProps<T>) {
  const chart = useChart(props);
  const { own, words } = chart;
  const {
    rows,
    name,
    value,
    donut,
    half,
    labels,
    center,
    centerText,
    highlight,
    sort,
    maxSlices,
    formatValue,
    nameLabel,
  } = props;
  const otherLabel = props.otherLabel ?? words.chartOther;
  const valueLabel = props.valueLabel ?? words.chartValue;
  const shareLabel = props.shareLabel ?? words.chartShare;
  const model = useMemo(
    () =>
      buildPieChart({
        ...own,
        rows,
        name,
        value,
        donut,
        half,
        labels,
        center,
        centerText,
        highlight,
        sort,
        maxSlices,
        otherLabel,
        formatValue,
        nameLabel,
        valueLabel,
        shareLabel,
      }),
    [
      own,
      rows,
      name,
      value,
      donut,
      half,
      labels,
      center,
      centerText,
      highlight,
      sort,
      maxSlices,
      otherLabel,
      formatValue,
      nameLabel,
      valueLabel,
      shareLabel,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface ComboChartProps<T extends object>
  extends RowsProps<T>, Omit<ComboChartOptions, Own> {}

/**
 * Bars with a line over them, on one scale: what happened beside what it is measured against.
 *
 * ```tsx
 * <ComboChart label="Orders" rows={rows} x="month" series={series} />
 * ```
 */
export function ComboChart<T extends object>(props: ComboChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    series,
    stacked,
    curve,
    references,
    xLabel,
    yLabel,
    yMin,
    yMax,
    formatX,
    formatY,
  } = props;
  const model = useMemo(
    () =>
      buildComboChart({
        ...own,
        rows,
        x,
        series,
        stacked,
        curve,
        references,
        xLabel,
        yLabel,
        yMin,
        yMax,
        formatX,
        formatY,
      }),
    [
      own,
      rows,
      x,
      series,
      stacked,
      curve,
      references,
      xLabel,
      yLabel,
      yMin,
      yMax,
      formatX,
      formatY,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface ScatterChartProps<T extends object>
  extends RowsProps<T>, Omit<ScatterChartOptions, Own> {}

/**
 * Two numbers for each thing, to see whether they go together. A third number makes bubbles.
 *
 * ```tsx
 * <ScatterChart label="Orders" rows={rows} x="price" y="orders" />
 * ```
 */
export function ScatterChart<T extends object>(props: ScatterChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    y,
    size,
    group,
    name,
    nameLabels,
    trend,
    highlight,
    xReferences,
    yReferences,
    xLabel,
    yLabel,
    sizeLabel,
    nameLabel,
    groupLabel,
    xMin,
    xMax,
    yMin,
    yMax,
    formatX,
    formatY,
    formatSize,
  } = props;
  const model = useMemo(
    () =>
      buildScatterChart({
        ...own,
        rows,
        x,
        y,
        size,
        group,
        name,
        nameLabels,
        trend,
        highlight,
        xReferences,
        yReferences,
        xLabel,
        yLabel,
        sizeLabel,
        nameLabel,
        groupLabel,
        xMin,
        xMax,
        yMin,
        yMax,
        formatX,
        formatY,
        formatSize,
      }),
    [
      own,
      rows,
      x,
      y,
      size,
      group,
      name,
      nameLabels,
      trend,
      highlight,
      xReferences,
      yReferences,
      xLabel,
      yLabel,
      sizeLabel,
      nameLabel,
      groupLabel,
      xMin,
      xMax,
      yMin,
      yMax,
      formatX,
      formatY,
      formatSize,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface HeatmapChartProps<T extends object>
  extends RowsProps<T>, Omit<HeatmapChartOptions, Own> {}

/**
 * Where a number is high or low across two lists, such as days and hours.
 *
 * ```tsx
 * <HeatmapChart label="Orders" rows={rows} x="hour" y="day" value="orders" />
 * ```
 */
export function HeatmapChart<T extends object>(props: HeatmapChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    y,
    value,
    valueLabels,
    steps,
    xOrder,
    yOrder,
    xLabel,
    yLabel,
    formatX,
    formatY,
    formatValue,
  } = props;
  const model = useMemo(
    () =>
      buildHeatmapChart({
        ...own,
        rows,
        x,
        y,
        value,
        valueLabels,
        steps,
        xOrder,
        yOrder,
        xLabel,
        yLabel,
        formatX,
        formatY,
        formatValue,
      }),
    [
      own,
      rows,
      x,
      y,
      value,
      valueLabels,
      steps,
      xOrder,
      yOrder,
      xLabel,
      yLabel,
      formatX,
      formatY,
      formatValue,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface GaugeChartProps
  extends ChartFrameProps<object>, Omit<GaugeChartOptions, Own | 'label'> {}

/**
 * One level inside a known range, as a ring. Meter is the same as a bar.
 *
 * ```tsx
 * <GaugeChart label="Orders" value={72} />
 * ```
 */
export function GaugeChart(props: GaugeChartProps) {
  const chart = useChart(props);
  const { own, words } = chart;
  const {
    value,
    min,
    max,
    shape,
    valueText,
    tone,
    zones,
    target,
    ends,
    formatValue,
    label,
  } = props;
  const valueLabel = props.valueLabel ?? words.chartValue;
  const model = useMemo(
    () =>
      buildGaugeChart({
        ...own,
        value,
        min,
        max,
        shape,
        valueText,
        tone,
        zones,
        target,
        ends,
        formatValue,
        valueLabel,
        label,
      }),
    [
      own,
      value,
      min,
      max,
      shape,
      valueText,
      tone,
      zones,
      target,
      ends,
      formatValue,
      valueLabel,
      label,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface RadarChartProps<T extends object>
  extends RowsProps<T>, Omit<RadarChartOptions, Own> {}

/**
 * Several measures of one thing, or of two or three, around a circle.
 *
 * ```tsx
 * <RadarChart label="Orders" rows={rows} x="skill" series={series} />
 * ```
 */
export function RadarChart<T extends object>(props: RadarChartProps<T>) {
  const chart = useChart(props);
  const { own } = chart;
  const {
    rows,
    x,
    series,
    max,
    levels,
    filled,
    highlight,
    xLabel,
    formatX,
    formatY,
  } = props;
  const model = useMemo(
    () =>
      buildRadarChart({
        ...own,
        rows,
        x,
        series,
        max,
        levels,
        filled,
        highlight,
        xLabel,
        formatX,
        formatY,
      }),
    [
      own,
      rows,
      x,
      series,
      max,
      levels,
      filled,
      highlight,
      xLabel,
      formatX,
      formatY,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface FunnelChartProps<T extends object>
  extends RowsProps<T>, Omit<FunnelChartOptions, Own | 'words'> {}

/**
 * How many are left after each step.
 *
 * ```tsx
 * <FunnelChart label="Orders" rows={rows} name="step" value="people" />
 * ```
 */
export function FunnelChart<T extends object>(props: FunnelChartProps<T>) {
  const chart = useChart(props);
  const { own, words } = chart;
  const { rows, name, value, highlight, formatValue, nameLabel, valueLabel } =
    props;
  const model = useMemo(
    () =>
      buildFunnelChart({
        ...own,
        rows,
        name,
        value,
        highlight,
        formatValue,
        nameLabel,
        valueLabel,
        words,
      }),
    [
      own,
      rows,
      name,
      value,
      highlight,
      formatValue,
      nameLabel,
      valueLabel,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface TreemapChartProps<T extends object>
  extends RowsProps<T>, Omit<TreemapChartOptions, Own | 'words'> {}

/**
 * Parts of a whole as areas, in groups: for many parts.
 *
 * ```tsx
 * <TreemapChart label="Orders" rows={rows} name="city" value="orders" group="region" />
 * ```
 */
export function TreemapChart<T extends object>(props: TreemapChartProps<T>) {
  const chart = useChart(props);
  const { own, words } = chart;
  const {
    rows,
    name,
    value,
    group,
    highlight,
    formatValue,
    nameLabel,
    groupLabel,
    valueLabel,
  } = props;
  const model = useMemo(
    () =>
      buildTreemapChart({
        ...own,
        rows,
        name,
        value,
        group,
        highlight,
        formatValue,
        nameLabel,
        groupLabel,
        valueLabel,
        words,
      }),
    [
      own,
      rows,
      name,
      value,
      group,
      highlight,
      formatValue,
      nameLabel,
      groupLabel,
      valueLabel,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface WaterfallChartProps<T extends object>
  extends RowsProps<T>, Omit<WaterfallChartOptions, Own | 'words'> {}

/**
 * How a total is reached, step by step, up and down.
 *
 * ```tsx
 * <WaterfallChart label="Orders" rows={rows} name="step" value="amount" />
 * ```
 */
export function WaterfallChart<T extends object>(
  props: WaterfallChartProps<T>,
) {
  const chart = useChart(props);
  const { own, words } = chart;
  const { rows, name, value, total, valueLabels, xLabel, yLabel, formatValue } =
    props;
  const model = useMemo(
    () =>
      buildWaterfallChart({
        ...own,
        rows,
        name,
        value,
        total,
        valueLabels,
        xLabel,
        yLabel,
        formatValue,
        words,
      }),
    [
      own,
      rows,
      name,
      value,
      total,
      valueLabels,
      xLabel,
      yLabel,
      formatValue,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface HistogramChartProps<T extends object>
  extends RowsProps<T>, Omit<HistogramChartOptions, Own | 'words'> {}

/**
 * How many values fall in each range.
 *
 * ```tsx
 * <HistogramChart label="Orders" rows={rows} value="minutes" />
 * ```
 */
export function HistogramChart<T extends object>(
  props: HistogramChartProps<T>,
) {
  const chart = useChart(props);
  const { own, words } = chart;
  const { rows, value, bins, median, references, xLabel, yLabel, formatValue } =
    props;
  const model = useMemo(
    () =>
      buildHistogramChart({
        ...own,
        rows,
        value,
        bins,
        median,
        references,
        xLabel,
        yLabel,
        formatValue,
        words,
      }),
    [
      own,
      rows,
      value,
      bins,
      median,
      references,
      xLabel,
      yLabel,
      formatValue,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface BoxChartProps<T extends object>
  extends RowsProps<T>, Omit<BoxChartOptions, Own | 'words'> {}

/**
 * How values spread in each group: the middle, the middle half, and the ends.
 *
 * ```tsx
 * <BoxChart label="Orders" rows={rows} group="branch" value="minutes" />
 * ```
 */
export function BoxChart<T extends object>(props: BoxChartProps<T>) {
  const chart = useChart(props);
  const { own, words } = chart;
  const {
    rows,
    group,
    value,
    outliers,
    highlight,
    xLabel,
    yLabel,
    yMin,
    yMax,
    formatValue,
  } = props;
  const model = useMemo(
    () =>
      buildBoxChart({
        ...own,
        rows,
        group,
        value,
        outliers,
        highlight,
        xLabel,
        yLabel,
        yMin,
        yMax,
        formatValue,
        words,
      }),
    [
      own,
      rows,
      group,
      value,
      outliers,
      highlight,
      xLabel,
      yLabel,
      yMin,
      yMax,
      formatValue,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}

export interface CandlestickChartProps<T extends object>
  extends RowsProps<T>, Omit<CandlestickChartOptions, Own | 'words'> {}

/**
 * Where a price opened, closed, and how far it went, each day.
 *
 * ```tsx
 * <CandlestickChart label="Orders" rows={rows} x="date" />
 * ```
 */
export function CandlestickChart<T extends object>(
  props: CandlestickChartProps<T>,
) {
  const chart = useChart(props);
  const { own, words } = chart;
  const {
    rows,
    x,
    open,
    high,
    low,
    close,
    average,
    references,
    xLabel,
    yLabel,
    formatX,
    formatY,
  } = props;
  const model = useMemo(
    () =>
      buildCandlestickChart({
        ...own,
        rows,
        x,
        open,
        high,
        low,
        close,
        average,
        references,
        xLabel,
        yLabel,
        formatX,
        formatY,
        words,
      }),
    [
      own,
      rows,
      x,
      open,
      high,
      low,
      close,
      average,
      references,
      xLabel,
      yLabel,
      formatX,
      formatY,
      words,
    ],
  );
  return <ChartFrame chart={chart} model={model} />;
}
