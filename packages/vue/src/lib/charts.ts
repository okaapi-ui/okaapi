import type { ChartPoint } from '@tanstack/charts';
import { Chart } from '@tanstack/charts/vue';
import {
  computed,
  defineComponent,
  h,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  type ComputedRef,
  type PropType,
} from 'vue';
import {
  buildAreaChart,
  type AreaChartOptions,
  type AreaLayout,
} from './area-chart-core.js';
import {
  buildBarChart,
  type BarChartOptions,
  type BarLayout,
} from './bar-chart-core.js';
import type {
  ChartBand,
  ChartEvent,
  ChartModel,
  ChartPattern,
  ChartReference,
  ChartSeries,
  ChartX,
  LegendItem,
  LineCurve,
} from './chart-shared.js';
import { rtlArrows } from './chart-shared.js';
import { useUiLabels } from './labels.js';
import {
  buildLineChart,
  type ChartRange,
  type LineChartOptions,
  type LineSeries,
} from './line-chart-core.js';
import { usePage } from './page.js';
import {
  buildComboChart,
  type ComboChartOptions,
  type ComboSeries,
} from './combo-chart-core.js';
import {
  buildScatterChart,
  type ScatterChartOptions,
} from './scatter-chart-core.js';
import {
  buildHeatmapChart,
  type HeatmapChartOptions,
} from './heatmap-chart-core.js';
import {
  buildGaugeChart,
  type GaugeChartOptions,
  type GaugeTone,
  type GaugeZone,
} from './gauge-chart-core.js';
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

/** What every chart takes around its drawing. */
export interface ChartFrameProps {
  /** Names the chart. Shown above it unless hideLabel. */
  label: string;
  description?: string;
  hideLabel?: boolean;
  height?: number;
  /** Keys of the series that are switched off. */
  hidden?: readonly string[];
  /** The legend's names become buttons that switch series on and off. */
  toggle?: boolean;
  legend?: boolean;
  /** The button that shows the numbers as a table. */
  table?: boolean;
  /** Textures over the colours of bars, areas and slices. */
  patterns?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  /** For numbers and dates. Defaults to the language of the page. */
  locale?: string;
  /** Defaults to the direction of the page around it. */
  dir?: 'ltr' | 'rtl';
}
/** A chart drawn from rows. */
export interface RowsProps extends ChartFrameProps {
  rows: readonly object[];
}
type Own = 'rows' | 'hidden' | 'rtl' | 'id' | 'locale';
export interface LineChartProps
  extends RowsProps, Omit<LineChartOptions, Own> {}
export interface BarChartProps extends RowsProps, Omit<BarChartOptions, Own> {}
export interface AreaChartProps
  extends RowsProps, Omit<AreaChartOptions, Own> {}
export interface PieChartProps
  extends RowsProps, Omit<PieChartOptions, Own | 'otherLabel'> {
  otherLabel?: string;
}

const frameProps = {
  label: { type: String, required: true },
  description: String,
  hideLabel: Boolean,
  height: { type: Number, default: 280 },
  hidden: Array as PropType<readonly string[]>,
  toggle: Boolean,
  legend: { type: Boolean, default: undefined },
  table: { type: Boolean, default: true },
  patterns: { type: Boolean, default: true },
  loading: Boolean,
  emptyMessage: String,
  locale: String,
  dir: String as PropType<'ltr' | 'rtl'>,
} as const;

const rowsProps = {
  rows: { type: Array as PropType<readonly object[]>, required: true },
} as const;

const axisProps = {
  ...rowsProps,
  x: { type: String, required: true },
  highlight: String,
  xLabel: String,
  yLabel: String,
  yMin: Number,
  yMax: Number,
  formatX: Function as PropType<(x: ChartX) => string>,
  formatY: Function as PropType<(y: number) => string>,
} as const;

const SHAPES: Record<ChartPattern['kind'], () => ReturnType<typeof h>> = {
  stripes: () => h('path', { d: 'M-2 2L2 -2M0 8L8 0M6 10L10 6' }),
  dots: () => h('circle', { cx: 4, cy: 4, r: 1.6 }),
  grid: () => h('path', { d: 'M0 4H8M4 0V8' }),
};

/** The state every chart keeps, and the options that come from it. */
function useChart(props: Readonly<ChartFrameProps>) {
  const id = useId();
  const page = usePage();
  const words = useUiLabels();
  const root = ref<HTMLElement>();
  const pageRtl = ref(false);
  const hidden = ref<readonly string[]>(props.hidden ?? []);
  watch(
    () => props.hidden,
    (keys) => {
      if (keys) hidden.value = keys;
    },
  );
  const readDirection = () => {
    if (root.value)
      pageRtl.value = getComputedStyle(root.value).direction === 'rtl';
  };
  onMounted(readDirection);
  onUpdated(readDirection);
  const own = computed(() => ({
    hidden: hidden.value,
    patterns: props.patterns,
    locale: props.locale ?? page.locale.value,
    rtl: props.dir ? props.dir === 'rtl' : pageRtl.value,
    id,
  }));
  return { id, words, root, hidden, own };
}

/** The frame every chart has: its name, the legend, the drawing, and the same numbers as a table. */
function renderFrame(
  props: Readonly<ChartFrameProps & { height: number }>,
  chart: ReturnType<typeof useChart>,
  model: ComputedRef<ChartModel>,
  emit: {
    hidden: (keys: string[]) => void;
    row: (row: object) => void;
  },
) {
  const { id, words, root, hidden } = chart;
  const asTable = ref(false);
  const toggleSeries = (key: string) => {
    const next = hidden.value.includes(key)
      ? hidden.value.filter((k) => k !== key)
      : [...hidden.value, key];
    hidden.value = next;
    emit.hidden(next);
  };
  const onSelect = (point: ChartPoint | null) => {
    if (!point) return;
    const row = model.value.rowOf
      ? model.value.rowOf(point.datum)
      : (point.datum as { row?: object }).row;
    if (row) emit.row(row);
  };

  const keyContent = (item: LegendItem) => [
    h(
      'svg',
      {
        class: 'ui-chart__swatch',
        viewBox: '0 0 28 12',
        'aria-hidden': 'true',
      },
      [
        item.mark
          ? h('path', {
              d: item.mark.d,
              fill: item.mark.fill,
              stroke: item.mark.stroke,
              class: 'ui-chart__mark',
            })
          : item.shape === 'line'
            ? h('path', {
                d: 'M2 6H26',
                stroke: item.color,
                'stroke-dasharray': item.dash || undefined,
              })
            : h('rect', {
                x: 2,
                width: 24,
                height: 12,
                rx: 2,
                fill: item.fill,
              }),
      ],
    ),
    item.label,
  ];
  const legend = () =>
    h(
      'ul',
      { class: 'ui-chart__legend' },
      model.value.legend.map((item) =>
        h('li', { key: item.key }, [
          props.toggle
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'ui-chart__key',
                  'aria-pressed': item.hidden ? 'false' : 'true',
                  onClick: () => toggleSeries(item.key),
                },
                keyContent(item),
              )
            : h('span', { class: 'ui-chart__key' }, keyContent(item)),
        ]),
      ),
    );
  const head = () =>
    h('div', { class: 'ui-chart__head' }, [
      h('div', { class: props.hideLabel ? 'ui-visually-hidden' : undefined }, [
        h('div', { class: 'ui-chart__label', id }, props.label),
        props.description
          ? h('p', { class: 'ui-chart__text' }, props.description)
          : null,
      ]),
      props.table && !props.loading && !model.value.empty
        ? h('label', { class: 'ui-switch ui-chart__switch' }, [
            words.value.chartTable,
            h('input', {
              type: 'checkbox',
              role: 'switch',
              class: 'ui-switch__input',
              'aria-describedby': id,
              checked: asTable.value,
              onChange: () => {
                asTable.value = !asTable.value;
              },
            }),
          ])
        : null,
    ]);
  const table = () =>
    h(
      'div',
      {
        class: 'ui-table-wrap ui-chart__table',
        tabindex: 0,
        role: 'region',
        'aria-label': props.label,
        style: { maxBlockSize: `${Math.max(props.height, 240)}px` },
      },
      [
        h('table', { class: 'ui-table' }, [
          h('caption', { class: 'ui-visually-hidden' }, props.label),
          h('thead', [
            h(
              'tr',
              model.value.table.head.map((name, i) =>
                i === 0 && !name
                  ? h('td')
                  : h(
                      'th',
                      {
                        scope: 'col',
                        class: i ? 'ui-table__cell--end' : undefined,
                      },
                      name,
                    ),
              ),
            ),
          ]),
          h(
            'tbody',
            model.value.table.rows.map((row) =>
              h(
                'tr',
                row.map((cell, i) =>
                  i
                    ? h('td', { class: 'ui-table__cell--end' }, cell)
                    : h('th', { scope: 'row' }, cell),
                ),
              ),
            ),
          ),
        ]),
      ],
    );
  const body = () => {
    const size = { blockSize: `${props.height}px` };
    if (props.loading)
      return h(
        'p',
        {
          class: 'ui-chart__state ui-chart__state--loading',
          role: 'status',
          style: size,
        },
        words.value.loading,
      );
    if (model.value.empty)
      return h(
        'p',
        { class: 'ui-chart__state', style: size },
        props.emptyMessage ?? words.value.noResults,
      );
    if (asTable.value) return table();
    return h(
      'div',
      {
        class: 'ui-chart__plot',
        style: { minBlockSize: `${props.height}px` },
      },
      [
        h(Chart, {
          definition: model.value.definition,
          ariaLabel: model.value.summary
            ? `${props.label}: ${model.value.summary}`
            : props.label,
          ariaDescription: props.description,
          height: props.height,
          initialWidth: model.value.sparkline ? 160 : 640,
          onSelect,
        }),
      ],
    );
  };
  const patterns = () =>
    h(
      'svg',
      { class: 'ui-chart__patterns', 'aria-hidden': 'true' },
      model.value.patterns.map((pattern) =>
        h(
          'pattern',
          {
            id: pattern.id,
            width: 8,
            height: 8,
            patternUnits: 'userSpaceOnUse',
          },
          [
            h('rect', { width: 8, height: 8, fill: pattern.color }),
            SHAPES[pattern.kind](),
          ],
        ),
      ),
    );

  return () =>
    h(
      'div',
      {
        ref: root,
        class: ['ui-chart', model.value.sparkline && 'ui-chart--sparkline'],
        dir: props.dir,
        'aria-busy': props.loading ? 'true' : undefined,
        onKeydownCapture: (event: KeyboardEvent) =>
          rtlArrows(event, model.value.definition),
      },
      [
        model.value.patterns.length ? patterns() : null,
        model.value.sparkline ? null : head(),
        !model.value.sparkline &&
        !model.value.empty &&
        (props.legend ?? model.value.legendByDefault)
          ? legend()
          : null,
        body(),
      ],
    );
}

/**
 * How values change over time or along a scale.
 *
 * ```vue
 * <LineChart label="Orders" :rows="rows" x="month" :series="series" />
 * ```
 */
export const LineChart = defineComponent({
  name: 'UiLineChart',
  props: {
    ...frameProps,
    ...axisProps,
    series: { type: Array as PropType<readonly LineSeries[]>, required: true },
    curve: { type: String as PropType<LineCurve>, default: 'straight' },
    points: { type: Boolean, default: undefined },
    connectGaps: Boolean,
    endLabels: Boolean,
    extremes: Boolean,
    references: Array as PropType<readonly ChartReference[]>,
    bands: Array as PropType<readonly ChartBand[]>,
    events: Array as PropType<readonly ChartEvent[]>,
    range: Object as PropType<ChartRange>,
    forecastFrom: [String, Number, Date] as PropType<ChartX>,
    sparkline: Boolean,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildLineChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

/**
 * Amounts to compare: side by side, stacked or as shares of a whole.
 *
 * ```vue
 * <BarChart label="Orders" :rows="rows" x="month" :series="series" />
 * ```
 */
export const BarChart = defineComponent({
  name: 'UiBarChart',
  props: {
    ...frameProps,
    ...axisProps,
    series: { type: Array as PropType<readonly ChartSeries[]>, required: true },
    layout: { type: String as PropType<BarLayout>, default: 'grouped' },
    horizontal: Boolean,
    sort: String as PropType<'ascending' | 'descending'>,
    valueLabels: Boolean,
    references: Array as PropType<readonly ChartReference[]>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildBarChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

/**
 * How much, over time: one amount, or parts that add up to a whole.
 *
 * ```vue
 * <AreaChart label="Orders" :rows="rows" x="month" :series="series" layout="stacked" />
 * ```
 */
export const AreaChart = defineComponent({
  name: 'UiAreaChart',
  props: {
    ...frameProps,
    ...axisProps,
    series: { type: Array as PropType<readonly ChartSeries[]>, required: true },
    layout: { type: String as PropType<AreaLayout>, default: 'overlap' },
    curve: { type: String as PropType<LineCurve>, default: 'straight' },
    references: Array as PropType<readonly ChartReference[]>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildAreaChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

/**
 * Parts of one whole, up to five: the rest join into one slice. A pie, a donut or half a ring.
 *
 * ```vue
 * <PieChart label="Orders" :rows="rows" name="channel" value="orders" />
 * ```
 */
export const PieChart = defineComponent({
  name: 'UiPieChart',
  props: {
    ...frameProps,
    ...rowsProps,
    name: { type: String, required: true },
    value: { type: String, required: true },
    donut: Boolean,
    half: Boolean,
    labels: Boolean,
    center: String,
    centerText: String,
    highlight: String,
    sort: { type: String as PropType<'value' | 'none'>, default: 'value' },
    maxSlices: { type: Number, default: 5 },
    otherLabel: String,
    formatValue: Function as PropType<(value: number) => string>,
    nameLabel: String,
    valueLabel: String,
    shareLabel: String,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildPieChart({
        ...props,
        ...chart.own.value,
        otherLabel: props.otherLabel ?? chart.words.value.chartOther,
        valueLabel: props.valueLabel ?? chart.words.value.chartValue,
        shareLabel: props.shareLabel ?? chart.words.value.chartShare,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface ComboChartProps
  extends RowsProps, Omit<ComboChartOptions, Own> {}

/**
 * Bars with a line over them, on one scale: what happened beside what it is measured against.
 *
 * ```vue
 * <ComboChart label="Orders" :rows="rows" x="month" :series="series" />
 * ```
 */
export const ComboChart = defineComponent({
  name: 'UiComboChart',
  props: {
    ...frameProps,
    ...rowsProps,
    x: { type: String, required: true },
    series: { type: Array as PropType<readonly ComboSeries[]>, required: true },
    stacked: Boolean,
    curve: { type: String as PropType<LineCurve>, default: 'straight' },
    references: Array as PropType<readonly ChartReference[]>,
    xLabel: String,
    yLabel: String,
    yMin: Number,
    yMax: Number,
    formatX: Function as PropType<(x: ChartX) => string>,
    formatY: Function as PropType<(y: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildComboChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface ScatterChartProps
  extends RowsProps, Omit<ScatterChartOptions, Own> {}

/**
 * Two numbers for each thing, to see whether they go together. A third number makes bubbles.
 *
 * ```vue
 * <ScatterChart label="Orders" :rows="rows" x="price" y="orders" />
 * ```
 */
export const ScatterChart = defineComponent({
  name: 'UiScatterChart',
  props: {
    ...frameProps,
    ...rowsProps,
    x: { type: String, required: true },
    y: { type: String, required: true },
    size: String,
    group: String,
    name: String,
    nameLabels: Boolean,
    trend: Boolean,
    highlight: String,
    xReferences: Array as PropType<readonly ChartReference[]>,
    yReferences: Array as PropType<readonly ChartReference[]>,
    xLabel: String,
    yLabel: String,
    sizeLabel: String,
    nameLabel: String,
    groupLabel: String,
    xMin: Number,
    xMax: Number,
    yMin: Number,
    yMax: Number,
    formatX: Function as PropType<(x: number) => string>,
    formatY: Function as PropType<(y: number) => string>,
    formatSize: Function as PropType<(size: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildScatterChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface HeatmapChartProps
  extends RowsProps, Omit<HeatmapChartOptions, Own> {}

/**
 * Where a number is high or low across two lists, such as days and hours.
 *
 * ```vue
 * <HeatmapChart label="Orders" :rows="rows" x="hour" y="day" value="orders" />
 * ```
 */
export const HeatmapChart = defineComponent({
  name: 'UiHeatmapChart',
  props: {
    ...frameProps,
    ...rowsProps,
    x: { type: String, required: true },
    y: { type: String, required: true },
    value: { type: String, required: true },
    valueLabels: { type: Boolean, default: undefined },
    steps: Array as PropType<readonly number[]>,
    xOrder: Array as PropType<readonly string[]>,
    yOrder: Array as PropType<readonly string[]>,
    xLabel: String,
    yLabel: String,
    formatX: Function as PropType<(x: string) => string>,
    formatY: Function as PropType<(y: string) => string>,
    formatValue: Function as PropType<(value: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildHeatmapChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface GaugeChartProps
  extends ChartFrameProps, Omit<GaugeChartOptions, Own | 'label'> {}

/**
 * One level inside a known range, as a ring. Meter is the same as a bar.
 *
 * ```vue
 * <GaugeChart label="Orders" :value="72" />
 * ```
 */
export const GaugeChart = defineComponent({
  name: 'UiGaugeChart',
  props: {
    ...frameProps,
    value: { type: Number, required: true },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    shape: {
      type: String as PropType<'arc' | 'half' | 'ring'>,
      default: 'arc',
    },
    valueText: String,
    tone: { type: String as PropType<GaugeTone>, default: 'neutral' },
    zones: Array as PropType<readonly GaugeZone[]>,
    target: Object as PropType<{ value: number; label: string }>,
    ends: { type: Boolean, default: true },
    formatValue: Function as PropType<(value: number) => string>,
    valueLabel: String,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildGaugeChart({
        ...props,
        ...chart.own.value,
        valueLabel: props.valueLabel ?? chart.words.value.chartValue,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface RadarChartProps
  extends RowsProps, Omit<RadarChartOptions, Own> {}

/**
 * Several measures of one thing, or of two or three, around a circle.
 *
 * ```vue
 * <RadarChart label="Orders" :rows="rows" x="skill" :series="series" />
 * ```
 */
export const RadarChart = defineComponent({
  name: 'UiRadarChart',
  props: {
    ...frameProps,
    ...rowsProps,
    x: { type: String, required: true },
    series: { type: Array as PropType<readonly ChartSeries[]>, required: true },
    max: Number,
    levels: { type: Number, default: 4 },
    filled: { type: Boolean, default: true },
    highlight: String,
    xLabel: String,
    formatX: Function as PropType<(x: ChartX) => string>,
    formatY: Function as PropType<(y: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildRadarChart({ ...props, ...chart.own.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface FunnelChartProps
  extends RowsProps, Omit<FunnelChartOptions, Own | 'words'> {}

/**
 * How many are left after each step.
 *
 * ```vue
 * <FunnelChart label="Orders" :rows="rows" name="step" value="people" />
 * ```
 */
export const FunnelChart = defineComponent({
  name: 'UiFunnelChart',
  props: {
    ...frameProps,
    ...rowsProps,
    name: { type: String, required: true },
    value: { type: String, required: true },
    highlight: String,
    formatValue: Function as PropType<(value: number) => string>,
    nameLabel: String,
    valueLabel: String,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildFunnelChart({
        ...props,
        ...chart.own.value,
        words: chart.words.value,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface TreemapChartProps
  extends RowsProps, Omit<TreemapChartOptions, Own | 'words'> {}

/**
 * Parts of a whole as areas, in groups: for many parts.
 *
 * ```vue
 * <TreemapChart label="Orders" :rows="rows" name="city" value="orders" group="region" />
 * ```
 */
export const TreemapChart = defineComponent({
  name: 'UiTreemapChart',
  props: {
    ...frameProps,
    ...rowsProps,
    name: { type: String, required: true },
    value: { type: String, required: true },
    group: String,
    highlight: String,
    formatValue: Function as PropType<(value: number) => string>,
    nameLabel: String,
    groupLabel: String,
    valueLabel: String,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildTreemapChart({
        ...props,
        ...chart.own.value,
        words: chart.words.value,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface WaterfallChartProps
  extends RowsProps, Omit<WaterfallChartOptions, Own | 'words'> {}

/**
 * How a total is reached, step by step, up and down.
 *
 * ```vue
 * <WaterfallChart label="Orders" :rows="rows" name="step" value="amount" />
 * ```
 */
export const WaterfallChart = defineComponent({
  name: 'UiWaterfallChart',
  props: {
    ...frameProps,
    ...rowsProps,
    name: { type: String, required: true },
    value: { type: String, required: true },
    total: String,
    valueLabels: { type: Boolean, default: true },
    xLabel: String,
    yLabel: String,
    formatValue: Function as PropType<(value: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildWaterfallChart({
        ...props,
        ...chart.own.value,
        words: chart.words.value,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface HistogramChartProps
  extends RowsProps, Omit<HistogramChartOptions, Own | 'words'> {}

/**
 * How many values fall in each range.
 *
 * ```vue
 * <HistogramChart label="Orders" :rows="rows" value="minutes" />
 * ```
 */
export const HistogramChart = defineComponent({
  name: 'UiHistogramChart',
  props: {
    ...frameProps,
    ...rowsProps,
    value: { type: String, required: true },
    bins: Number,
    median: Boolean,
    references: Array as PropType<readonly ChartReference[]>,
    xLabel: String,
    yLabel: String,
    formatValue: Function as PropType<(value: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildHistogramChart({
        ...props,
        ...chart.own.value,
        words: chart.words.value,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface BoxChartProps
  extends RowsProps, Omit<BoxChartOptions, Own | 'words'> {}

/**
 * How values spread in each group: the middle, the middle half, and the ends.
 *
 * ```vue
 * <BoxChart label="Orders" :rows="rows" group="branch" value="minutes" />
 * ```
 */
export const BoxChart = defineComponent({
  name: 'UiBoxChart',
  props: {
    ...frameProps,
    ...rowsProps,
    group: { type: String, required: true },
    value: { type: String, required: true },
    outliers: { type: Boolean, default: true },
    highlight: String,
    xLabel: String,
    yLabel: String,
    yMin: Number,
    yMax: Number,
    formatValue: Function as PropType<(value: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildBoxChart({ ...props, ...chart.own.value, words: chart.words.value }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});

export interface CandlestickChartProps
  extends RowsProps, Omit<CandlestickChartOptions, Own | 'words'> {}

/**
 * Where a price opened, closed, and how far it went, each day.
 *
 * ```vue
 * <CandlestickChart label="Orders" :rows="rows" x="date" />
 * ```
 */
export const CandlestickChart = defineComponent({
  name: 'UiCandlestickChart',
  props: {
    ...frameProps,
    ...rowsProps,
    x: { type: String, required: true },
    open: { type: String, default: 'open' },
    high: { type: String, default: 'high' },
    low: { type: String, default: 'low' },
    close: { type: String, default: 'close' },
    average: Number,
    references: Array as PropType<readonly ChartReference[]>,
    xLabel: String,
    yLabel: String,
    formatX: Function as PropType<(x: ChartX) => string>,
    formatY: Function as PropType<(y: number) => string>,
  },
  emits: {
    'update:hidden': (_hidden: string[]) => true,
    rowSelect: (_row: object) => true,
  },
  setup(props, { emit }) {
    const chart = useChart(props);
    const model = computed(() =>
      buildCandlestickChart({
        ...props,
        ...chart.own.value,
        words: chart.words.value,
      }),
    );
    return renderFrame(props, chart, model, {
      hidden: (keys) => emit('update:hidden', keys),
      row: (row) => emit('rowSelect', row),
    });
  },
});
