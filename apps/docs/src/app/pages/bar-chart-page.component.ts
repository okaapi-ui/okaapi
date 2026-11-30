import { Component, signal } from '@angular/core';
import { BarChartComponent, type ChartSeries } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-bar-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    BarChartComponent,
  ],
  template: `
    <app-page
      title="Bar chart"
      lead="Amounts to compare, as lengths from zero. Side by side, stacked, or as shares of a whole, upright or sideways. Each series has a texture as well as a colour, and one button shows the same numbers as a table."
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
        title="One series"
        description="Bars start at zero, so their lengths compare. Press Tab and use the arrow keys to read each one."
        [code]="code1"
      >
        <ui-bar-chart
          label="Orders by month"
          [rows]="months"
          x="month"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="Side by side"
        description="Two or three series per place. More than that is hard to read: stack them."
        [code]="code2"
      >
        <ui-bar-chart
          label="Orders by channel"
          [rows]="months"
          x="month"
          [series]="two"
        />
      </app-example>

      <app-example
        title="Stacked"
        description="Parts that add up. The first part sits on the base line, so only it compares exactly."
        [code]="code3"
      >
        <ui-bar-chart
          label="Orders by channel, stacked"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
        />
      </app-example>

      <app-example
        title="Shares of a whole"
        description="Every bar is 100%. The tooltip gives the number and the share."
        [code]="code4"
      >
        <ui-bar-chart
          label="Share of orders by channel"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="percent"
        />
      </app-example>

      <app-example
        title="Sideways"
        description="For long names: they read in full."
        [code]="code5"
      >
        <ui-bar-chart
          label="Why people order again"
          [rows]="reasons"
          x="reason"
          [series]="count"
          horizontal
        />
      </app-example>

      <app-example
        title="Sorted"
        description="Biggest first, or smallest first."
        [code]="code6"
      >
        <ui-bar-chart
          label="Why people order again, smallest first"
          [rows]="reasons"
          x="reason"
          [series]="count"
          horizontal
          sort="ascending"
          valueLabels
        />
      </app-example>

      <app-example
        title="Values on the bars"
        description="When the exact number matters and there are few bars."
        [code]="code7"
      >
        <ui-bar-chart
          label="Orders, with values"
          [rows]="months"
          x="month"
          [series]="orders"
          valueLabels
        />
      </app-example>

      <app-example
        title="Totals on the stacks"
        description="The total of each stack, above it."
        [code]="code8"
      >
        <ui-bar-chart
          label="Orders, with totals"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          valueLabels
        />
      </app-example>

      <app-example title="Sideways and stacked" [code]="code9">
        <ui-bar-chart
          label="Orders by channel, sideways"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          horizontal
          valueLabels
          [height]="320"
        />
      </app-example>

      <app-example title="Sideways shares" [code]="code10">
        <ui-bar-chart
          label="Share by channel, sideways"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="percent"
          horizontal
          [height]="320"
        />
      </app-example>

      <app-example
        title="A target"
        description="A level to reach, named on the chart."
        [code]="code11"
      >
        <ui-bar-chart
          label="Orders against the target"
          [rows]="months"
          x="month"
          [series]="orders"
          [references]="target"
        />
      </app-example>

      <app-example
        title="One bar against the rest"
        description="highlight takes the place to bring forward."
        [code]="code12"
      >
        <ui-bar-chart
          label="Orders, May"
          [rows]="months"
          x="month"
          [series]="orders"
          highlight="May"
          valueLabels
        />
      </app-example>

      <app-example
        title="Below zero"
        description="Bars hang from the zero line."
        [code]="code13"
      >
        <ui-bar-chart
          label="Profit by month"
          [rows]="profit"
          x="month"
          [series]="profitSeries"
          [formatY]="compact"
          valueLabels
        />
      </app-example>

      <app-example
        title="Dates"
        description="Written in the language of the page."
        [code]="code14"
      >
        <ui-bar-chart
          label="Orders by day"
          [rows]="weeks"
          x="date"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="Parts that switch on and off"
        description="The names become buttons."
        [code]="code15"
      >
        <ui-bar-chart
          label="Orders, pick the channels"
          [rows]="months"
          x="month"
          [series]="channels"
          layout="stacked"
          toggle
        />
      </app-example>

      <app-example title="Named axes" [code]="code16">
        <ui-bar-chart
          label="Orders, with named axes"
          [rows]="months"
          x="month"
          [series]="orders"
          xLabel="Month"
          yLabel="Orders"
        />
      </app-example>

      <app-example
        title="Without textures"
        description="Only where something else tells the bars apart, such as a name on each."
        [code]="code17"
      >
        <ui-bar-chart
          label="Orders by channel, plain"
          [rows]="months"
          x="month"
          [series]="two"
          [patterns]="false"
        />
      </app-example>

      <app-example
        title="Open a value"
        description="Click a bar, or press Enter on it, to use its row."
        [code]="code18"
      >
        <ui-bar-chart
          label="Orders, open a month"
          [rows]="months"
          x="month"
          [series]="orders"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code19"
      >
        <ui-bar-chart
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
        [code]="code20"
      >
        <ui-bar-chart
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
        description="The first month is on the right, and so is the first bar of each group."
        [rtl]="true"
        [code]="code21"
      >
        <ui-bar-chart
          dir="rtl"
          label="الطلبات حسب القناة"
          [rows]="monthsArabic"
          x="month"
          [series]="channelsArabic"
          locale="ar-EG"
        />
      </app-example>

      <app-example
        title="In Arabic, sideways"
        description="Bars grow from the right."
        [rtl]="true"
        [code]="code22"
      >
        <ui-bar-chart
          dir="rtl"
          label="الطلبات كل شهر"
          [rows]="monthsArabic"
          x="month"
          [series]="ordersArabic"
          locale="ar-EG"
          horizontal
          valueLabels
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class BarChartPageComponent {
  protected readonly usage = {
    angular: `import { BarChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { BarChart } from '@okaapi-ui/react/charts';`,
    vue: `import { BarChart } from '@okaapi-ui/vue/charts';`,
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
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    const { month, orders } = row as { month: string; orders: number };
    this.picked.set(month + ': ' + orders + ' orders');
  }
  protected readonly reasons = [
    { reason: 'Arrived on the day promised', count: 184 },
    { reason: 'Easy to order in Arabic', count: 141 },
    { reason: 'Clear price', count: 97 },
    { reason: 'Help on the phone', count: 63 },
    { reason: 'Other', count: 22 },
  ];
  protected readonly count: ChartSeries[] = [
    { key: 'count', label: 'Answers' },
  ];
  protected readonly profit = this.months.map(({ month }, i) => ({
    month,
    profit: [-12000, -4000, 6000, -2000, 9000, 15000][i],
  }));
  protected readonly profitSeries: ChartSeries[] = [
    { key: 'profit', label: 'Profit' },
  ];
  protected readonly weeks = [12, 19, 15, 22, 27, 24, 30].map((orders, i) => ({
    date: new Date(Date.UTC(2026, 10, 1 + i)),
    orders,
  }));

  protected readonly code1 = {
    angular: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<ui-bar-chart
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

<BarChart label="Orders by month" rows={months} x="month" series={orders} />`,
    vue: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<BarChart label="Orders by month" :rows="months" x="month" :series="orders" />`,
  };

  protected readonly code2 = {
    angular: `const two = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
];

<ui-bar-chart
  label="Orders by channel"
  [rows]="months"
  x="month"
  [series]="two"
/>`,
    react: `const two = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
];

<BarChart label="Orders by channel" rows={months} x="month" series={two} />`,
    vue: `const two = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
];

<BarChart label="Orders by channel" :rows="months" x="month" :series="two" />`,
  };

  protected readonly code3 = {
    angular: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<ui-bar-chart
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

<BarChart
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

<BarChart
  label="Orders by channel, stacked"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-bar-chart
  label="Share of orders by channel"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="percent"
/>`,
    react: `<BarChart
  label="Share of orders by channel"
  rows={months}
  x="month"
  series={channels}
  layout="percent"
/>`,
    vue: `<BarChart
  label="Share of orders by channel"
  :rows="months"
  x="month"
  :series="channels"
  layout="percent"
/>`,
  };

  protected readonly code5 = {
    angular: `const reasons = [{ reason: 'Clear price', count: 97 }];
const count = [{ key: 'count', label: 'Answers' }];

<ui-bar-chart
  label="Why people order again"
  [rows]="reasons"
  x="reason"
  [series]="count"
  horizontal
/>`,
    react: `const reasons = [{ reason: 'Clear price', count: 97 }];
const count = [{ key: 'count', label: 'Answers' }];

<BarChart
  label="Why people order again"
  rows={reasons}
  x="reason"
  series={count}
  horizontal
/>`,
    vue: `const reasons = [{ reason: 'Clear price', count: 97 }];
const count = [{ key: 'count', label: 'Answers' }];

<BarChart
  label="Why people order again"
  :rows="reasons"
  x="reason"
  :series="count"
  horizontal
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-bar-chart
  label="Why people order again, smallest first"
  [rows]="reasons"
  x="reason"
  [series]="count"
  horizontal
  sort="ascending"
  valueLabels
/>`,
    react: `<BarChart
  label="Why people order again, smallest first"
  rows={reasons}
  x="reason"
  series={count}
  horizontal
  sort="ascending"
  valueLabels
/>`,
    vue: `<BarChart
  label="Why people order again, smallest first"
  :rows="reasons"
  x="reason"
  :series="count"
  horizontal
  sort="ascending"
  value-labels
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-bar-chart
  label="Orders, with values"
  [rows]="months"
  x="month"
  [series]="orders"
  valueLabels
/>`,
    react: `<BarChart
  label="Orders, with values"
  rows={months}
  x="month"
  series={orders}
  valueLabels
/>`,
    vue: `<BarChart
  label="Orders, with values"
  :rows="months"
  x="month"
  :series="orders"
  value-labels
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-bar-chart
  label="Orders, with totals"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  valueLabels
/>`,
    react: `<BarChart
  label="Orders, with totals"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  valueLabels
/>`,
    vue: `<BarChart
  label="Orders, with totals"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  value-labels
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-bar-chart
  label="Orders by channel, sideways"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  horizontal
  valueLabels
  [height]="320"
/>`,
    react: `<BarChart
  label="Orders by channel, sideways"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  horizontal
  valueLabels
  height={320}
/>`,
    vue: `<BarChart
  label="Orders by channel, sideways"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  horizontal
  value-labels
  :height="320"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-bar-chart
  label="Share by channel, sideways"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="percent"
  horizontal
  [height]="320"
/>`,
    react: `<BarChart
  label="Share by channel, sideways"
  rows={months}
  x="month"
  series={channels}
  layout="percent"
  horizontal
  height={320}
/>`,
    vue: `<BarChart
  label="Share by channel, sideways"
  :rows="months"
  x="month"
  :series="channels"
  layout="percent"
  horizontal
  :height="320"
/>`,
  };

  protected readonly code11 = {
    angular: `const target = [{ value: 80, label: 'Target 80' }];

<ui-bar-chart
  label="Orders against the target"
  [rows]="months"
  x="month"
  [series]="orders"
  [references]="target"
/>`,
    react: `const target = [{ value: 80, label: 'Target 80' }];

<BarChart
  label="Orders against the target"
  rows={months}
  x="month"
  series={orders}
  references={target}
/>`,
    vue: `const target = [{ value: 80, label: 'Target 80' }];

<BarChart
  label="Orders against the target"
  :rows="months"
  x="month"
  :series="orders"
  :references="target"
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-bar-chart
  label="Orders, May"
  [rows]="months"
  x="month"
  [series]="orders"
  highlight="May"
  valueLabels
/>`,
    react: `<BarChart
  label="Orders, May"
  rows={months}
  x="month"
  series={orders}
  highlight="May"
  valueLabels
/>`,
    vue: `<BarChart
  label="Orders, May"
  :rows="months"
  x="month"
  :series="orders"
  highlight="May"
  value-labels
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-bar-chart
  label="Profit by month"
  [rows]="profit"
  x="month"
  [series]="profitSeries"
  [formatY]="compact"
  valueLabels
/>`,
    react: `<BarChart
  label="Profit by month"
  rows={profit}
  x="month"
  series={profitSeries}
  formatY={compact}
  valueLabels
/>`,
    vue: `<BarChart
  label="Profit by month"
  :rows="profit"
  x="month"
  :series="profitSeries"
  :format-y="compact"
  value-labels
/>`,
  };

  protected readonly code14 = {
    angular: `<ui-bar-chart
  label="Orders by day"
  [rows]="weeks"
  x="date"
  [series]="orders"
/>`,
    react: `<BarChart label="Orders by day" rows={weeks} x="date" series={orders} />`,
    vue: `<BarChart label="Orders by day" :rows="weeks" x="date" :series="orders" />`,
  };

  protected readonly code15 = {
    angular: `<ui-bar-chart
  label="Orders, pick the channels"
  [rows]="months"
  x="month"
  [series]="channels"
  layout="stacked"
  toggle
/>`,
    react: `<BarChart
  label="Orders, pick the channels"
  rows={months}
  x="month"
  series={channels}
  layout="stacked"
  toggle
/>`,
    vue: `<BarChart
  label="Orders, pick the channels"
  :rows="months"
  x="month"
  :series="channels"
  layout="stacked"
  toggle
/>`,
  };

  protected readonly code16 = {
    angular: `<ui-bar-chart
  label="Orders, with named axes"
  [rows]="months"
  x="month"
  [series]="orders"
  xLabel="Month"
  yLabel="Orders"
/>`,
    react: `<BarChart
  label="Orders, with named axes"
  rows={months}
  x="month"
  series={orders}
  xLabel="Month"
  yLabel="Orders"
/>`,
    vue: `<BarChart
  label="Orders, with named axes"
  :rows="months"
  x="month"
  :series="orders"
  x-label="Month"
  y-label="Orders"
/>`,
  };

  protected readonly code17 = {
    angular: `<ui-bar-chart
  label="Orders by channel, plain"
  [rows]="months"
  x="month"
  [series]="two"
  [patterns]="false"
/>`,
    react: `<BarChart
  label="Orders by channel, plain"
  rows={months}
  x="month"
  series={two}
  patterns={false}
/>`,
    vue: `<BarChart
  label="Orders by channel, plain"
  :rows="months"
  x="month"
  :series="two"
  :patterns="false"
/>`,
  };

  protected readonly code18 = {
    angular: `<ui-bar-chart
  label="Orders, open a month"
  [rows]="months"
  x="month"
  [series]="orders"
  (rowSelect)="open($event)"
/>`,
    react: `<BarChart
  label="Orders, open a month"
  rows={months}
  x="month"
  series={orders}
  onRowSelect={open}
/>`,
    vue: `<BarChart
  label="Orders, open a month"
  :rows="months"
  x="month"
  :series="orders"
  @row-select="open"
/>`,
  };

  protected readonly code19 = {
    angular: `<ui-bar-chart
  label="Orders, loading"
  [rows]="none"
  x="month"
  [series]="orders"
  loading
  [height]="160"
/>`,
    react: `<BarChart
  label="Orders, loading"
  rows={none}
  x="month"
  series={orders}
  loading
  height={160}
/>`,
    vue: `<BarChart
  label="Orders, loading"
  :rows="none"
  x="month"
  :series="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code20 = {
    angular: `<ui-bar-chart
  label="Orders, none yet"
  [rows]="none"
  x="month"
  [series]="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<BarChart
  label="Orders, none yet"
  rows={none}
  x="month"
  series={orders}
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<BarChart
  label="Orders, none yet"
  :rows="none"
  x="month"
  :series="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code21 = {
    angular: `<ui-bar-chart
  dir="rtl"
  label="الطلبات حسب القناة"
  [rows]="monthsArabic"
  x="month"
  [series]="channelsArabic"
  locale="ar-EG"
/>`,
    react: `<BarChart
  dir="rtl"
  label="الطلبات حسب القناة"
  rows={monthsArabic}
  x="month"
  series={channelsArabic}
  locale="ar-EG"
/>`,
    vue: `<BarChart
  dir="rtl"
  label="الطلبات حسب القناة"
  :rows="monthsArabic"
  x="month"
  :series="channelsArabic"
  locale="ar-EG"
/>`,
  };

  protected readonly code22 = {
    angular: `<ui-bar-chart
  dir="rtl"
  label="الطلبات كل شهر"
  [rows]="monthsArabic"
  x="month"
  [series]="ordersArabic"
  locale="ar-EG"
  horizontal
  valueLabels
/>`,
    react: `<BarChart
  dir="rtl"
  label="الطلبات كل شهر"
  rows={monthsArabic}
  x="month"
  series={ordersArabic}
  locale="ar-EG"
  horizontal
  valueLabels
/>`,
    vue: `<BarChart
  dir="rtl"
  label="الطلبات كل شهر"
  :rows="monthsArabic"
  x="month"
  :series="ordersArabic"
  locale="ar-EG"
  horizontal
  value-labels
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'How a value changes over time',
      use: 'Line chart',
      path: '/components/line-chart',
    },
    {
      need: 'Parts of one whole, up to five',
      use: 'Pie chart',
      path: '/components/pie-chart',
    },
    {
      need: 'Exact values to read and sort',
      use: 'Data table',
      path: '/components/data-table',
    },
    {
      need: 'One level inside a known range',
      use: 'Meter',
      path: '/components/meter',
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
      type: "'grouped' | 'stacked' | 'percent'",
      default: "'grouped'",
      description:
        'Side by side, on top of each other, or as shares of a whole.',
    },
    {
      name: 'horizontal',
      type: 'boolean',
      default: 'false',
      description: 'Bars run along the reading direction.',
    },
    {
      name: 'sort',
      type: "'ascending' | 'descending'",
      description: 'By the total of each row.',
    },
    {
      name: 'valueLabels',
      type: 'boolean',
      default: 'false',
      description:
        'Writes each value, or the total of each stack. Not for bars side by side.',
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
