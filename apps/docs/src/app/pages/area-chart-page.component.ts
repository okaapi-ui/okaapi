import { Component } from '@angular/core';
import {
  AreaChartComponent,
  type ChartSeries,
} from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-area-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    AreaChartComponent,
  ],
  template: `
    <app-page
      title="Area chart"
      lead="How much, over time: one amount, or parts that add up to a whole. Stacked parts have a texture as well as a colour, and one button shows the same numbers as a table."
      [usage]="usage"
    >
      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Add charts to your app</h2>
        <p>
          Charts have their own import, so apps without charts download nothing.
          They draw with TanStack Charts, installed next to the kit.
        </p>
        <app-code-block
          caption="Terminal"
          text="pnpm add @tanstack/charts@1.5.0"
        />
      </section>

      <app-example
        title="One area"
        description="From zero up, so the height is the amount."
        [code]="code1"
      >
        <ui-area-chart
          label="Orders by month"
          [rows]="months"
          x="month"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="Smooth"
        description="A soft curve that never rises above or dips below the real values."
        [code]="code2"
      >
        <ui-area-chart
          label="Orders, smooth"
          [rows]="months"
          x="month"
          [series]="orders"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Steps"
        description="For an amount that holds until it changes, such as stock."
        [code]="code3"
      >
        <ui-area-chart
          label="Items in stock"
          [rows]="stock"
          x="month"
          [series]="items"
          curve="step"
        />
      </app-example>

      <app-example
        title="Two that overlap"
        description="Edges differ by dash. Two at most: more hide each other."
        [code]="code4"
      >
        <ui-area-chart
          label="Web and branch"
          [rows]="months"
          x="month"
          [series]="two"
        />
      </app-example>

      <app-example
        title="Stacked"
        description="Parts that add up to a total."
        [code]="code5"
      >
        <ui-area-chart
          label="Orders by channel, stacked"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
        />
      </app-example>

      <app-example title="Stacked and smooth" [code]="code6">
        <ui-area-chart
          label="Orders by channel, smooth"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Shares of a whole"
        description="How the mix changes. The tooltip gives the number and the share."
        [code]="code7"
      >
        <ui-area-chart
          label="Share of orders by channel"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="percent"
        />
      </app-example>

      <app-example
        title="Dates"
        description="Spaced by real time."
        [code]="code8"
      >
        <ui-area-chart
          label="Visits by day"
          [rows]="days"
          x="date"
          [series]="visits"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Missing values"
        description="A missing value is a gap, never a zero."
        [code]="code9"
      >
        <ui-area-chart
          label="Orders, one month missing"
          [rows]="gaps"
          x="month"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="A target"
        description="A level to reach, named on the chart."
        [code]="code10"
      >
        <ui-area-chart
          label="Orders against the target"
          [rows]="months"
          x="month"
          [series]="orders"
          [references]="target"
        />
      </app-example>

      <app-example
        title="One area against the rest"
        description="highlight takes the key of the series."
        [code]="code11"
      >
        <ui-area-chart
          label="Orders by channel, web"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          highlight="web"
        />
      </app-example>

      <app-example
        title="Parts that switch on and off"
        description="The names become buttons."
        [code]="code12"
      >
        <ui-area-chart
          label="Orders, pick the channels"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          toggle
        />
      </app-example>

      <app-example title="Named axes" [code]="code13">
        <ui-area-chart
          label="Orders, with named axes"
          [rows]="months"
          x="month"
          [series]="orders"
          xLabel="Month"
          yLabel="Orders"
          [yMax]="120"
        />
      </app-example>

      <app-example
        title="Without textures"
        description="Only where something else tells the parts apart."
        [code]="code14"
      >
        <ui-area-chart
          label="Orders by channel, plain"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          [patterns]="false"
        />
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code15"
      >
        <ui-area-chart
          label="Orders, loading"
          [rows]="none"
          x="month"
          [series]="orders"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code16"
      >
        <ui-area-chart
          label="Orders, none yet"
          [rows]="none"
          x="month"
          [series]="orders"
          emptyMessage="No orders yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Time runs from right to left."
        [rtl]="true"
        [code]="code17"
      >
        <ui-area-chart
          dir="rtl"
          label="الطلبات حسب القناة"
          [rows]="monthsArabic"
          x="month"
          [series]="channelsArabic"
          locale="ar-EG"
          layout="stacked"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class AreaChartPageComponent {
  protected readonly usage = {
    angular: `import { AreaChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { AreaChart } from '@okaapi-ui/react/charts';`,
    vue: `import { AreaChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly months = [
    { month: 'Jan', orders: 42, web: 42, branch: 61, phone: 30, target: 60 },
    { month: 'Feb', orders: 58, web: 58, branch: 57, phone: 28, target: 60 },
    { month: 'Mar', orders: 76, web: 76, branch: 52, phone: 33, target: 70 },
    { month: 'Apr', orders: 64, web: 64, branch: 55, phone: 25, target: 70 },
    { month: 'May', orders: 81, web: 81, branch: 49, phone: 22, target: 80 },
    { month: 'Jun', orders: 96, web: 96, branch: 47, phone: 20, target: 80 },
  ];
  protected readonly monthsArabic = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
  ].map((month, i) => ({ ...this.months[i], month }));
  protected readonly orders: ChartSeries[] = [
    { key: 'orders', label: 'Orders' },
  ];
  protected readonly two: ChartSeries[] = [
    { key: 'web', label: 'Web' },
    { key: 'branch', label: 'Branch' },
  ];
  protected readonly channels: ChartSeries[] = [
    ...this.two,
    { key: 'phone', label: 'Phone' },
  ];
  protected readonly channelsArabic: ChartSeries[] = [
    { key: 'web', label: 'الموقع' },
    { key: 'branch', label: 'الفرع' },
    { key: 'phone', label: 'الهاتف' },
  ];
  protected readonly ordersArabic: ChartSeries[] = [
    { key: 'orders', label: 'الطلبات' },
  ];
  protected readonly target = [{ value: 80, label: 'Target 80' }];
  protected readonly none: object[] = [];
  protected readonly compact = (y: number) =>
    new Intl.NumberFormat('en', { notation: 'compact' }).format(y);
  protected readonly days = Array.from({ length: 90 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 8, 1 + i)),
    visits: Math.round(220 + 60 * Math.sin(i / 9) + ((i * 37) % 23)),
  }));
  protected readonly visits: ChartSeries[] = [
    { key: 'visits', label: 'Visits' },
  ];
  protected readonly gaps = this.months.map((m, i) => ({
    ...m,
    orders: i === 2 ? null : m.orders,
  }));
  protected readonly stock = [40, 40, 25, 25, 60, 60].map((items, i) => ({
    month: this.months[i].month,
    items,
  }));
  protected readonly items: ChartSeries[] = [{ key: 'items', label: 'Items' }];

  protected readonly code1 = {
    angular: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<ui-area-chart
  label="Orders by month"
  [rows]="months"
  x="month"
  [series]="orders"
/>`,
    react: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<AreaChart label="Orders by month" rows={months} x="month" series={orders} />`,
    vue: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<AreaChart
  label="Orders by month"
  :rows="months"
  x="month"
  :series="orders"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-area-chart
  label="Orders, smooth"
  [rows]="months"
  x="month"
  [series]="orders"
  curve="smooth"
/>`,
    react: `<AreaChart
  label="Orders, smooth"
  rows={months}
  x="month"
  series={orders}
  curve="smooth"
/>`,
    vue: `<AreaChart
  label="Orders, smooth"
  :rows="months"
  x="month"
  :series="orders"
  curve="smooth"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-area-chart
  label="Items in stock"
  [rows]="stock"
  x="month"
  [series]="items"
  curve="step"
/>`,
    react: `<AreaChart
  label="Items in stock"
  rows={stock}
  x="month"
  series={items}
  curve="step"
/>`,
    vue: `<AreaChart
  label="Items in stock"
  :rows="stock"
  x="month"
  :series="items"
  curve="step"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-area-chart
  label="Web and branch"
  [rows]="months"
  x="month"
  [series]="two"
/>`,
    react: `<AreaChart label="Web and branch" rows={months} x="month" series={two} />`,
    vue: `<AreaChart label="Web and branch" :rows="months" x="month" :series="two" />`,
  };

  protected readonly code5 = {
    angular: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<ui-area-chart
  label="Orders by channel, stacked"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
/>`,
    react: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<AreaChart
  label="Orders by channel, stacked"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
/>`,
    vue: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<AreaChart
  label="Orders by channel, stacked"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-area-chart
  label="Orders by channel, smooth"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  curve="smooth"
/>`,
    react: `<AreaChart
  label="Orders by channel, smooth"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  curve="smooth"
/>`,
    vue: `<AreaChart
  label="Orders by channel, smooth"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  curve="smooth"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-area-chart
  label="Share of orders by channel"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="percent"
/>`,
    react: `<AreaChart
  label="Share of orders by channel"
  rows={months}
  x="month"
  series={channels}
  layout="percent"
/>`,
    vue: `<AreaChart
  label="Share of orders by channel"
  :rows="months"
  x="month"
  :series="channels"
  layout="percent"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-area-chart
  label="Visits by day"
  [rows]="days"
  x="date"
  [series]="visits"
  curve="smooth"
/>`,
    react: `<AreaChart
  label="Visits by day"
  rows={days}
  x="date"
  series={visits}
  curve="smooth"
/>`,
    vue: `<AreaChart
  label="Visits by day"
  :rows="days"
  x="date"
  :series="visits"
  curve="smooth"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-area-chart
  label="Orders, one month missing"
  [rows]="gaps"
  x="month"
  [series]="orders"
/>`,
    react: `<AreaChart
  label="Orders, one month missing"
  rows={gaps}
  x="month"
  series={orders}
/>`,
    vue: `<AreaChart
  label="Orders, one month missing"
  :rows="gaps"
  x="month"
  :series="orders"
/>`,
  };

  protected readonly code10 = {
    angular: `const target = [{ value: 80, label: 'Target 80' }];

<ui-area-chart
  label="Orders against the target"
  [rows]="months"
  x="month"
  [series]="orders"
  [references]="target"
/>`,
    react: `const target = [{ value: 80, label: 'Target 80' }];

<AreaChart
  label="Orders against the target"
  rows={months}
  x="month"
  series={orders}
  references={target}
/>`,
    vue: `const target = [{ value: 80, label: 'Target 80' }];

<AreaChart
  label="Orders against the target"
  :rows="months"
  x="month"
  :series="orders"
  :references="target"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-area-chart
  label="Orders by channel, web"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  highlight="web"
/>`,
    react: `<AreaChart
  label="Orders by channel, web"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  highlight="web"
/>`,
    vue: `<AreaChart
  label="Orders by channel, web"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  highlight="web"
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-area-chart
  label="Orders, pick the channels"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  toggle
/>`,
    react: `<AreaChart
  label="Orders, pick the channels"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  toggle
/>`,
    vue: `<AreaChart
  label="Orders, pick the channels"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  toggle
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-area-chart
  label="Orders, with named axes"
  [rows]="months"
  x="month"
  [series]="orders"
  xLabel="Month"
  yLabel="Orders"
  [yMax]="120"
/>`,
    react: `<AreaChart
  label="Orders, with named axes"
  rows={months}
  x="month"
  series={orders}
  xLabel="Month"
  yLabel="Orders"
  yMax={120}
/>`,
    vue: `<AreaChart
  label="Orders, with named axes"
  :rows="months"
  x="month"
  :series="orders"
  x-label="Month"
  y-label="Orders"
  :y-max="120"
/>`,
  };

  protected readonly code14 = {
    angular: `<ui-area-chart
  label="Orders by channel, plain"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  [patterns]="false"
/>`,
    react: `<AreaChart
  label="Orders by channel, plain"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  patterns={false}
/>`,
    vue: `<AreaChart
  label="Orders by channel, plain"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  :patterns="false"
/>`,
  };

  protected readonly code15 = {
    angular: `<ui-area-chart
  label="Orders, loading"
  [rows]="none"
  x="month"
  [series]="orders"
  loading
  [height]="160"
/>`,
    react: `<AreaChart
  label="Orders, loading"
  rows={none}
  x="month"
  series={orders}
  loading
  height={160}
/>`,
    vue: `<AreaChart
  label="Orders, loading"
  :rows="none"
  x="month"
  :series="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code16 = {
    angular: `<ui-area-chart
  label="Orders, none yet"
  [rows]="none"
  x="month"
  [series]="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<AreaChart
  label="Orders, none yet"
  rows={none}
  x="month"
  series={orders}
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<AreaChart
  label="Orders, none yet"
  :rows="none"
  x="month"
  :series="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code17 = {
    angular: `<ui-area-chart
  dir="rtl"
  label="الطلبات حسب القناة"
  [rows]="monthsArabic"
  x="month"
  [series]="channelsArabic"
  locale="ar-EG"
  layout="stacked"
/>`,
    react: `<AreaChart
  dir="rtl"
  label="الطلبات حسب القناة"
  rows={monthsArabic}
  x="month"
  series={channelsArabic}
  locale="ar-EG"
  layout="stacked"
/>`,
    vue: `<AreaChart
  dir="rtl"
  label="الطلبات حسب القناة"
  :rows="monthsArabic"
  x="month"
  :series="channelsArabic"
  locale="ar-EG"
  layout="stacked"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Several values to compare over time',
      use: 'Line chart',
      path: '/components/line-chart',
    },
    {
      need: 'Amounts of separate things',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'Parts of one whole, at one moment',
      use: 'Pie chart',
      path: '/components/pie-chart',
    },
    {
      need: 'Exact values to read and sort',
      use: 'Data table',
      path: '/components/data-table',
    },
  ];

  private readonly shared = [
    {
      name: 'label',
      type: 'string',
      description:
        'Required. Names the chart, above it and for screen readers.',
    },
    { name: 'rows', type: 'object[]', description: 'Required. The data.' },
    {
      name: 'x',
      type: 'string',
      description:
        'Required. The row field with the place: text, a number or a Date (read in UTC).',
    },
    {
      name: 'series',
      type: 'ChartSeries[]',
      description:
        'Required. The values: key, label, and optionally color (1 to 4 or muted).',
    },
    {
      name: 'layout',
      type: "'overlap' | 'stacked' | 'percent'",
      default: "'overlap'",
      description:
        'Over each other, on top of each other, or as shares of a whole.',
    },
    {
      name: 'curve',
      type: "'straight' | 'smooth' | 'step'",
      default: "'straight'",
      description: 'How values are joined.',
    },
    {
      name: 'highlight',
      type: 'string',
      description: 'What to bring forward; the rest turns grey.',
    },
    {
      name: 'references',
      type: 'ChartReference[]',
      default: '[]',
      description: 'Levels to compare with: value and label.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the axis of places, and the first table column.',
    },
    {
      name: 'yLabel',
      type: 'string',
      description: 'Names the axis of values.',
    },
    {
      name: 'yMin',
      type: 'number',
      description: 'Where the values start. Defaults to zero or lower.',
    },
    { name: 'yMax', type: 'number', description: 'Where the values end.' },
    { name: 'formatX', type: '(x) => string', description: 'Writes a place.' },
    {
      name: 'formatY',
      type: '(y: number) => string',
      description: 'Writes a value, in the axis, the tooltip and the table.',
    },
    {
      name: 'description',
      type: 'string',
      description: 'A line of text under the name.',
    },
    {
      name: 'hideLabel',
      type: 'boolean',
      default: 'false',
      description: 'Keeps the name for screen readers only.',
    },
    {
      name: 'height',
      type: 'number',
      default: '280',
      description: 'In pixels. The width follows the box around it.',
    },
    {
      name: 'toggle',
      type: 'boolean',
      default: 'false',
      description: 'The names become buttons that switch parts on and off.',
    },
    {
      name: 'legend',
      type: 'boolean',
      description: 'Shows the names and their colours.',
    },
    {
      name: 'table',
      type: 'boolean',
      default: 'true',
      description: 'The button that shows the numbers as a table.',
    },
    {
      name: 'patterns',
      type: 'boolean',
      default: 'true',
      description:
        'Textures over the colours, so shapes differ without colour.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Shows that the rows are on their way.',
    },
    {
      name: 'emptyMessage',
      type: 'string',
      description: 'The words when there is nothing to draw.',
    },
    {
      name: 'locale',
      type: 'string',
      description:
        'For numbers and dates. Defaults to the language of the page.',
    },
    {
      name: 'dir',
      type: "'ltr' | 'rtl'",
      description: 'Defaults to the direction of the page around it.',
    },
  ];

  protected readonly api = {
    angular: [
      ...this.shared,
      {
        name: '[(hidden)]',
        type: 'string[]',
        default: '[]',
        description: 'Keys of the parts that are off.',
      },
      {
        name: '(rowSelect)',
        type: 'row',
        description: 'The row under a click, Enter or Space.',
      },
    ],
    react: [
      ...this.shared,
      {
        name: 'hidden / onHiddenChange',
        type: 'string[]',
        description: 'Keys of the parts that are off.',
      },
      {
        name: 'onRowSelect',
        type: '(row) => void',
        description: 'The row under a click, Enter or Space.',
      },
    ],
    vue: [
      ...this.shared,
      {
        name: 'v-model:hidden',
        type: 'string[]',
        description: 'Keys of the parts that are off.',
      },
      {
        name: '@rowSelect',
        type: 'row',
        description: 'The row under a click, Enter or Space.',
      },
    ],
    html: [
      {
        name: '--ui-chart-1 … --ui-chart-4',
        type: 'CSS token',
        description: 'The four colours, light and dark.',
      },
      {
        name: '--ui-chart-muted',
        type: 'CSS token',
        description: 'The grey for what is in the background.',
      },
    ],
  };
}
