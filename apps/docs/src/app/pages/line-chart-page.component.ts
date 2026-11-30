import { Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  ButtonComponent,
  CardComponent,
  SegmentedControlComponent,
} from '@okaapi-ui/angular';
import { LineChartComponent, type LineSeries } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

/** A wave with small steps in it, the same on every visit and on the server. */
const wave = (n: number, size: number, base: number, slow = 9) =>
  Array.from({ length: n }, (_, i) =>
    Math.round(base + size * Math.sin(i / slow) + ((i * 37) % 23)),
  );

@Component({
  selector: 'app-line-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    LineChartComponent,
    ButtonComponent,
    CardComponent,
    SegmentedControlComponent,
    ReactiveFormsModule,
  ],
  template: `
    <app-page
      title="Line chart"
      lead="How values change over time or along a scale. Every line differs by dash as well as colour, the arrow keys walk the values, and one button shows the same numbers as a table. Time runs from right to left in Arabic."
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
        title="One line"
        description="Rows, the field along the bottom, and the lines. Point at it, or press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-line-chart
          label="Orders by month"
          [rows]="months"
          x="month"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="Several lines"
        description="Each line has its own colour and its own dash, so the colour is never the only difference."
        [code]="code2"
      >
        <ui-line-chart
          label="Orders by channel"
          [rows]="months"
          x="month"
          [series]="channels"
          yLabel="Orders"
        />
      </app-example>

      <app-example
        title="Names at the line ends"
        description="Nothing to look up in a legend. Names that would touch move apart."
        [code]="code3"
      >
        <ui-line-chart
          label="Orders by channel, named"
          [rows]="months"
          x="month"
          [series]="channels"
          endLabels
        />
      </app-example>

      <app-example
        title="Smooth"
        description="A soft curve that never rises above or dips below the real values."
        [code]="code4"
      >
        <ui-line-chart
          label="Orders, smooth"
          [rows]="months"
          x="month"
          [series]="orders"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Steps"
        description="For a value that holds until it changes, such as a price or a stock level."
        [code]="code5"
      >
        <ui-line-chart
          label="Price of one item"
          [rows]="prices"
          x="day"
          [series]="price"
          curve="step"
        />
      </app-example>

      <app-example
        title="Filled"
        description="A soft fill under one line, from zero up."
        [code]="code6"
      >
        <ui-line-chart
          label="Orders, filled"
          [rows]="months"
          x="month"
          [series]="filled"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Without dots"
        description="Up to 12 rows get a dot on each value. Turn it on or off yourself."
        [code]="code7"
      >
        <ui-line-chart
          label="Orders, no dots"
          [rows]="months"
          x="month"
          [series]="orders"
          [points]="false"
        />
      </app-example>

      <app-example
        title="Dates"
        description="Dates are spaced by real time and written in the reader's language. The bottom shows months or days, whichever fits."
        [code]="code8"
      >
        <ui-line-chart
          label="Visits by day"
          [rows]="days"
          x="date"
          [series]="visits"
        />
      </app-example>

      <app-example
        title="Numbers along the bottom"
        description="Any scale, not only time: here, distance."
        [code]="code9"
      >
        <ui-line-chart
          label="Height along the road"
          [rows]="climb"
          x="km"
          [series]="height"
          xLabel="Distance (km)"
          yLabel="Height (m)"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="Missing values"
        description="A missing value is a gap, never a zero."
        [code]="code10"
      >
        <ui-line-chart
          label="Orders with two months missing"
          [rows]="gaps"
          x="month"
          [series]="orders"
        />
      </app-example>

      <app-example
        title="Missing values, joined"
        description="When the gap means nothing, join across it."
        [code]="code11"
      >
        <ui-line-chart
          label="Orders, joined across the gap"
          [rows]="gaps"
          x="month"
          [series]="orders"
          connectGaps
        />
      </app-example>

      <app-example
        title="One line against the rest"
        description="Bring one line forward; the others turn grey behind it. The way to show more than four lines."
        [code]="code12"
      >
        <ui-line-chart
          label="Orders by branch"
          [rows]="branches"
          x="month"
          [series]="branchSeries"
          highlight="b3"
          endLabels
          [points]="false"
        />
      </app-example>

      <app-example
        title="Lines that switch on and off"
        description="The names become buttons. A switched-off name is crossed out, and screen readers hear whether it is pressed."
        [code]="code13"
      >
        <ui-line-chart
          label="Orders, pick the channels"
          [rows]="months"
          x="month"
          [series]="channels"
          toggle
        />
      </app-example>

      <app-example
        title="A target"
        description="A level to reach, named on the chart."
        [code]="code14"
      >
        <ui-line-chart
          label="Orders against the target"
          [rows]="months"
          x="month"
          [series]="orders"
          [references]="target"
        />
      </app-example>

      <app-example
        title="A normal range"
        description="Where values should stay. Readers see at once when the line leaves it."
        [code]="code15"
      >
        <ui-line-chart
          label="Orders inside the normal range"
          [rows]="months"
          x="month"
          [series]="orders"
          [bands]="normal"
        />
      </app-example>

      <app-example
        title="Events"
        description="Mark what happened, so a jump explains itself."
        [code]="code16"
      >
        <ui-line-chart
          label="Orders and what changed"
          [rows]="months"
          x="month"
          [series]="orders"
          [events]="changes"
        />
      </app-example>

      <app-example
        title="Highest and lowest"
        description="The two values people ask about first, written on the chart."
        [code]="code17"
      >
        <ui-line-chart
          label="Orders, highest and lowest"
          [rows]="months"
          x="month"
          [series]="orders"
          extremes
          [yMin]="0"
          [yMax]="120"
        />
      </app-example>

      <app-example
        title="A range around a line"
        description="How sure the number is: a low and a high field in each row. The table shows the range too."
        [code]="code18"
      >
        <ui-line-chart
          label="Orders, with the likely range"
          [rows]="months"
          x="month"
          [series]="orders"
          [range]="likely"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="A forecast"
        description="Dotted, with hollow dots, from the last real month on."
        [code]="code19"
      >
        <ui-line-chart
          label="Orders and the forecast"
          [rows]="forecast"
          x="month"
          [series]="orders"
          forecastFrom="Jun"
        />
      </app-example>

      <app-example
        title="Below zero"
        description="The zero line is a reference like any other."
        [code]="code20"
      >
        <ui-line-chart
          label="Profit by month"
          [rows]="profit"
          x="month"
          [series]="profitSeries"
          [references]="zero"
          [formatY]="thousands"
        />
      </app-example>

      <app-example
        title="Your own formats"
        description="Money, percent or units, the same in the axis, the tooltip and the table. Set where the axis starts and ends."
        [code]="code21"
      >
        <ui-line-chart
          label="Share of orders from the site"
          [rows]="share"
          x="month"
          [series]="shareSeries"
          [formatY]="percent"
          [yMin]="0"
          [yMax]="1"
        />
      </app-example>

      <app-example
        title="A different period"
        description="New rows redraw the chart in place."
        [code]="code22"
      >
        <ui-segmented-control
          label="Period"
          [options]="periods"
          [formControl]="periodControl"
        />
        <ui-line-chart
          label="Visits"
          [rows]="period()"
          x="date"
          [series]="visits"
          [points]="false"
        />
      </app-example>

      <app-example
        title="New values"
        description="Add to the rows and the line moves on. Replace the array, do not change it."
        [code]="code23"
      >
        <button
          ui-button
          variant="secondary"
          type="button"
          (click)="addReading()"
        >
          Add a reading
        </button>
        <ui-line-chart
          label="Temperature"
          [rows]="readings()"
          x="n"
          [series]="reading"
          [yMin]="15"
          [yMax]="30"
          [formatY]="degrees"
        />
      </app-example>

      <app-example
        title="Open a value"
        description="Click a value, or press Enter on it, to use its row."
        [code]="code24"
      >
        <ui-line-chart
          label="Orders, open a month"
          [rows]="months"
          x="month"
          [series]="orders"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Sparklines"
        description="A small line for a card or a table cell. No axes, so put the number beside it."
        [code]="code25"
      >
        <ui-card class="doc-field"
          ><p class="m-0">Orders</p>
          <div class="flex items-center justify-between gap-4">
            <b class="head-md">96</b
            ><ui-line-chart
              sparkline
              label="Orders, last six months"
              [rows]="months"
              x="month"
              [series]="orders"
              [height]="48"
              curve="smooth"
            /></div
        ></ui-card>
        <ui-card class="doc-field"
          ><p class="m-0">Branch</p>
          <div class="flex items-center justify-between gap-4">
            <b class="head-md">47</b
            ><ui-line-chart
              sparkline
              label="Branch orders, last six months"
              [rows]="months"
              x="month"
              [series]="branch"
              [height]="48"
              curve="smooth"
            /></div
        ></ui-card>
      </app-example>

      <app-example
        title="Small charts side by side"
        description="The same scale in each, so they compare. Better than many lines in one chart."
        [code]="code26"
      >
        <div class="grid w-full gap-6 sm:grid-cols-3">
          @for (s of multiples; track s.key) {
            <ui-line-chart
              [label]="s.label"
              [rows]="months"
              x="month"
              [series]="s.series"
              [yMin]="0"
              [yMax]="100"
              [height]="180"
              [points]="false"
            />
          }
        </div>
      </app-example>

      <app-example
        title="A thousand values"
        description="Long data stays one clear line; the arrow keys still reach every value."
        [code]="code27"
      >
        <ui-line-chart
          label="A thousand readings"
          [rows]="long"
          x="n"
          [series]="reading"
          [points]="false"
        />
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code28"
      >
        <ui-line-chart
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
        [code]="code29"
      >
        <ui-line-chart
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
        description="Time runs from right to left, the axis moves to the right, and numbers are in Arabic digits."
        [rtl]="true"
        [code]="code30"
      >
        <ui-line-chart
          dir="rtl"
          label="الطلبات كل شهر"
          [rows]="monthsArabic"
          x="month"
          [series]="channelsArabic"
          locale="ar-EG"
          [references]="targetArabic"
        />
      </app-example>

      <app-example
        title="In Arabic, names at the line ends"
        [rtl]="true"
        [code]="code31"
      >
        <ui-line-chart
          dir="rtl"
          label="الطلبات حسب القناة"
          [rows]="monthsArabic"
          x="month"
          [series]="channelsArabic"
          locale="ar-EG"
          endLabels
          curve="smooth"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class LineChartPageComponent {
  protected readonly usage = {
    angular: `import { LineChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { LineChart } from '@okaapi-ui/react/charts';`,
    vue: `import { LineChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly months = [
    {
      month: 'Jan',
      orders: 42,
      web: 42,
      branch: 61,
      phone: 30,
      low: 34,
      high: 50,
    },
    {
      month: 'Feb',
      orders: 58,
      web: 58,
      branch: 57,
      phone: 28,
      low: 49,
      high: 67,
    },
    {
      month: 'Mar',
      orders: 76,
      web: 76,
      branch: 52,
      phone: 33,
      low: 66,
      high: 86,
    },
    {
      month: 'Apr',
      orders: 64,
      web: 64,
      branch: 55,
      phone: 25,
      low: 54,
      high: 74,
    },
    {
      month: 'May',
      orders: 81,
      web: 81,
      branch: 49,
      phone: 22,
      low: 70,
      high: 92,
    },
    {
      month: 'Jun',
      orders: 96,
      web: 96,
      branch: 47,
      phone: 20,
      low: 83,
      high: 109,
    },
  ];
  protected readonly orders: LineSeries[] = [
    { key: 'orders', label: 'Orders' },
  ];
  protected readonly channels: LineSeries[] = [
    { key: 'web', label: 'Web' },
    { key: 'branch', label: 'Branch' },
    { key: 'phone', label: 'Phone' },
  ];
  protected readonly branch: LineSeries[] = [
    { key: 'branch', label: 'Branch', color: 2, dash: 'solid' },
  ];
  protected readonly filled: LineSeries[] = [
    { key: 'orders', label: 'Orders', area: true },
  ];
  protected readonly multiples = this.channels.map((s, i) => ({
    ...s,
    series: [{ ...s, color: (i + 1) as 1 | 2 | 3, dash: 'solid' as const }],
  }));
  protected readonly prices = [
    { day: 'Sat', price: 120 },
    { day: 'Sun', price: 120 },
    { day: 'Mon', price: 135 },
    { day: 'Tue', price: 135 },
    { day: 'Wed', price: 110 },
    { day: 'Thu', price: 110 },
    { day: 'Fri', price: 140 },
  ];
  protected readonly price: LineSeries[] = [{ key: 'price', label: 'Price' }];
  protected readonly days = wave(150, 60, 220).map((visits, i) => ({
    date: new Date(Date.UTC(2026, 5, 1 + i)),
    visits,
  }));
  protected readonly visits: LineSeries[] = [
    { key: 'visits', label: 'Visits' },
  ];
  protected readonly climb = [0, 1.2, 2.5, 4, 5.5, 8, 9.1, 12].map((km, i) => ({
    km,
    height: [120, 160, 180, 320, 410, 390, 520, 610][i],
  }));
  protected readonly height: LineSeries[] = [
    { key: 'height', label: 'Height', area: true },
  ];
  protected readonly gaps = this.months.map((m, i) => ({
    ...m,
    orders: i === 2 || i === 3 ? null : m.orders,
  }));
  protected readonly branchSeries: LineSeries[] = [1, 2, 3, 4, 5, 6, 7].map(
    (n) => ({
      key: 'b' + n,
      label: 'Branch ' + n,
      dash: 'solid',
    }),
  );
  protected readonly branches = this.months.map(({ month }, i) => ({
    month,
    b1: 30 + i * 2,
    b2: 44 - i,
    b3: 25 + i * i * 2,
    b4: 52 + ((i * 7) % 9),
    b5: 18 + ((i * 5) % 7),
    b6: 60 - i * 3,
    b7: 36 + ((i * 11) % 8),
  }));
  protected readonly target = [{ value: 80, label: 'Target 80' }];
  protected readonly normal = [{ from: 50, to: 80, label: 'Normal, 50 to 80' }];
  protected readonly changes = [{ x: 'Mar', label: 'New site' }];
  protected readonly likely = {
    low: 'low',
    high: 'high',
    label: 'Likely range',
  };
  protected readonly forecast = [
    ...this.months,
    { month: 'Jul', orders: 101 },
    { month: 'Aug', orders: 108 },
    { month: 'Sep', orders: 112 },
  ];
  protected readonly profit = this.months.map(({ month }, i) => ({
    month,
    profit: [-12000, -4000, 6000, -2000, 9000, 15000][i],
  }));
  protected readonly profitSeries: LineSeries[] = [
    { key: 'profit', label: 'Profit' },
  ];
  protected readonly zero = [{ value: 0, label: 'Zero' }];
  protected readonly thousands = (y: number) =>
    new Intl.NumberFormat('en', { notation: 'compact' }).format(y);
  protected readonly share = this.months.map(
    ({ month, web, branch, phone }) => ({
      month,
      share: web / (web + branch + phone),
    }),
  );
  protected readonly shareSeries: LineSeries[] = [
    { key: 'share', label: 'From the site' },
  ];
  protected readonly percent = (y: number) =>
    new Intl.NumberFormat('en', { style: 'percent' }).format(y);

  protected readonly periods = [
    { value: '7', label: 'Week' },
    { value: '30', label: 'Month' },
    { value: '150', label: 'All' },
  ];
  protected readonly periodControl = new FormControl('30', {
    nonNullable: true,
  });
  private readonly periodValue = toSignal(this.periodControl.valueChanges, {
    initialValue: '30',
  });
  protected readonly period = computed(() =>
    this.days.slice(-Number(this.periodValue())),
  );

  protected readonly reading: LineSeries[] = [
    { key: 'value', label: 'Reading' },
  ];
  protected readonly readings = signal(
    [21, 22, 22, 23, 21, 20].map((value, i) => ({ n: i + 1, value })),
  );
  protected addReading(): void {
    this.readings.update((all) => {
      const n = all[all.length - 1].n + 1;
      return [...all, { n, value: 20 + ((n * 7) % 6) }].slice(-12);
    });
  }
  protected readonly degrees = (y: number) => Math.round(y) + ' °C';

  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    const { month, orders } = row as { month: string; orders: number };
    this.picked.set(month + ': ' + orders + ' orders');
  }
  protected readonly web: LineSeries[] = [{ key: 'web', label: 'Web' }];
  protected readonly long = wave(1000, 80, 200, 90).map((value, i) => ({
    n: i + 1,
    value,
  }));
  protected readonly none: object[] = [];

  protected readonly monthsArabic = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
  ].map((month, i) => ({
    ...this.months[i],
    month,
  }));
  protected readonly channelsArabic: LineSeries[] = [
    { key: 'web', label: 'الموقع' },
    { key: 'branch', label: 'الفرع' },
    { key: 'phone', label: 'الهاتف' },
  ];
  protected readonly targetArabic = [{ value: 80, label: 'الهدف ٨٠' }];

  protected readonly code1 = {
    angular: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<ui-line-chart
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

<LineChart label="Orders by month" rows={months} x="month" series={orders} />`,
    vue: `const months = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 58 },
  { month: 'Mar', orders: 76 },
];
const orders = [{ key: 'orders', label: 'Orders' }];

<LineChart
  label="Orders by month"
  :rows="months"
  x="month"
  :series="orders"
/>`,
  };

  protected readonly code2 = {
    angular: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<ui-line-chart
  label="Orders by channel"
  [rows]="months"
  x="month"
  [series]="channels"
  yLabel="Orders"
/>`,
    react: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<LineChart
  label="Orders by channel"
  rows={months}
  x="month"
  series={channels}
  yLabel="Orders"
/>`,
    vue: `const channels = [
  { key: 'web', label: 'Web' },
  { key: 'branch', label: 'Branch' },
  { key: 'phone', label: 'Phone' },
];

<LineChart
  label="Orders by channel"
  :rows="months"
  x="month"
  :series="channels"
  y-label="Orders"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-line-chart
  label="Orders by channel, named"
  [rows]="months"
  x="month"
  [series]="channels"
  endLabels
/>`,
    react: `<LineChart
  label="Orders by channel, named"
  rows={months}
  x="month"
  series={channels}
  endLabels
/>`,
    vue: `<LineChart
  label="Orders by channel, named"
  :rows="months"
  x="month"
  :series="channels"
  end-labels
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-line-chart
  label="Orders, smooth"
  [rows]="months"
  x="month"
  [series]="orders"
  curve="smooth"
/>`,
    react: `<LineChart
  label="Orders, smooth"
  rows={months}
  x="month"
  series={orders}
  curve="smooth"
/>`,
    vue: `<LineChart
  label="Orders, smooth"
  :rows="months"
  x="month"
  :series="orders"
  curve="smooth"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-line-chart
  label="Price of one item"
  [rows]="prices"
  x="day"
  [series]="price"
  curve="step"
/>`,
    react: `<LineChart
  label="Price of one item"
  rows={prices}
  x="day"
  series={price}
  curve="step"
/>`,
    vue: `<LineChart
  label="Price of one item"
  :rows="prices"
  x="day"
  :series="price"
  curve="step"
/>`,
  };

  protected readonly code6 = {
    angular: `const filled = [{ key: 'orders', label: 'Orders', area: true }];

<ui-line-chart
  label="Orders, filled"
  [rows]="months"
  x="month"
  [series]="filled"
  curve="smooth"
/>`,
    react: `const filled = [{ key: 'orders', label: 'Orders', area: true }];

<LineChart
  label="Orders, filled"
  rows={months}
  x="month"
  series={filled}
  curve="smooth"
/>`,
    vue: `const filled = [{ key: 'orders', label: 'Orders', area: true }];

<LineChart
  label="Orders, filled"
  :rows="months"
  x="month"
  :series="filled"
  curve="smooth"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-line-chart
  label="Orders, no dots"
  [rows]="months"
  x="month"
  [series]="orders"
  [points]="false"
/>`,
    react: `<LineChart
  label="Orders, no dots"
  rows={months}
  x="month"
  series={orders}
  points={false}
/>`,
    vue: `<LineChart
  label="Orders, no dots"
  :rows="months"
  x="month"
  :series="orders"
  :points="false"
/>`,
  };

  protected readonly code8 = {
    angular: `const days = [{ date: new Date('2026-06-01'), visits: 210 }];
const visits = [{ key: 'visits', label: 'Visits' }];

<ui-line-chart
  label="Visits by day"
  [rows]="days"
  x="date"
  [series]="visits"
/>`,
    react: `const days = [{ date: new Date('2026-06-01'), visits: 210 }];
const visits = [{ key: 'visits', label: 'Visits' }];

<LineChart label="Visits by day" rows={days} x="date" series={visits} />`,
    vue: `const days = [{ date: new Date('2026-06-01'), visits: 210 }];
const visits = [{ key: 'visits', label: 'Visits' }];

<LineChart label="Visits by day" :rows="days" x="date" :series="visits" />`,
  };

  protected readonly code9 = {
    angular: `const climb = [{ km: 0, height: 120 }, { km: 2.5, height: 180 }];

<ui-line-chart
  label="Height along the road"
  [rows]="climb"
  x="km"
  [series]="height"
  xLabel="Distance (km)"
  yLabel="Height (m)"
  curve="smooth"
/>`,
    react: `const climb = [{ km: 0, height: 120 }, { km: 2.5, height: 180 }];

<LineChart
  label="Height along the road"
  rows={climb}
  x="km"
  series={height}
  xLabel="Distance (km)"
  yLabel="Height (m)"
  curve="smooth"
/>`,
    vue: `const climb = [{ km: 0, height: 120 }, { km: 2.5, height: 180 }];

<LineChart
  label="Height along the road"
  :rows="climb"
  x="km"
  :series="height"
  x-label="Distance (km)"
  y-label="Height (m)"
  curve="smooth"
/>`,
  };

  protected readonly code10 = {
    angular: `const gaps = [{ month: 'Jan', orders: 42 }, { month: 'Feb', orders: null }];

<ui-line-chart
  label="Orders with two months missing"
  [rows]="gaps"
  x="month"
  [series]="orders"
/>`,
    react: `const gaps = [{ month: 'Jan', orders: 42 }, { month: 'Feb', orders: null }];

<LineChart
  label="Orders with two months missing"
  rows={gaps}
  x="month"
  series={orders}
/>`,
    vue: `const gaps = [{ month: 'Jan', orders: 42 }, { month: 'Feb', orders: null }];

<LineChart
  label="Orders with two months missing"
  :rows="gaps"
  x="month"
  :series="orders"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-line-chart
  label="Orders, joined across the gap"
  [rows]="gaps"
  x="month"
  [series]="orders"
  connectGaps
/>`,
    react: `<LineChart
  label="Orders, joined across the gap"
  rows={gaps}
  x="month"
  series={orders}
  connectGaps
/>`,
    vue: `<LineChart
  label="Orders, joined across the gap"
  :rows="gaps"
  x="month"
  :series="orders"
  connect-gaps
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-line-chart
  label="Orders by branch"
  [rows]="branches"
  x="month"
  [series]="branchSeries"
  highlight="b3"
  endLabels
  [points]="false"
/>`,
    react: `<LineChart
  label="Orders by branch"
  rows={branches}
  x="month"
  series={branchSeries}
  highlight="b3"
  endLabels
  points={false}
/>`,
    vue: `<LineChart
  label="Orders by branch"
  :rows="branches"
  x="month"
  :series="branchSeries"
  highlight="b3"
  end-labels
  :points="false"
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-line-chart
  label="Orders, pick the channels"
  [rows]="months"
  x="month"
  [series]="channels"
  toggle
/>`,
    react: `<LineChart
  label="Orders, pick the channels"
  rows={months}
  x="month"
  series={channels}
  toggle
/>`,
    vue: `<LineChart
  label="Orders, pick the channels"
  :rows="months"
  x="month"
  :series="channels"
  toggle
/>`,
  };

  protected readonly code14 = {
    angular: `const target = [{ value: 80, label: 'Target 80' }];

<ui-line-chart
  label="Orders against the target"
  [rows]="months"
  x="month"
  [series]="orders"
  [references]="target"
/>`,
    react: `const target = [{ value: 80, label: 'Target 80' }];

<LineChart
  label="Orders against the target"
  rows={months}
  x="month"
  series={orders}
  references={target}
/>`,
    vue: `const target = [{ value: 80, label: 'Target 80' }];

<LineChart
  label="Orders against the target"
  :rows="months"
  x="month"
  :series="orders"
  :references="target"
/>`,
  };

  protected readonly code15 = {
    angular: `const normal = [{ from: 50, to: 80, label: 'Normal, 50 to 80' }];

<ui-line-chart
  label="Orders inside the normal range"
  [rows]="months"
  x="month"
  [series]="orders"
  [bands]="normal"
/>`,
    react: `const normal = [{ from: 50, to: 80, label: 'Normal, 50 to 80' }];

<LineChart
  label="Orders inside the normal range"
  rows={months}
  x="month"
  series={orders}
  bands={normal}
/>`,
    vue: `const normal = [{ from: 50, to: 80, label: 'Normal, 50 to 80' }];

<LineChart
  label="Orders inside the normal range"
  :rows="months"
  x="month"
  :series="orders"
  :bands="normal"
/>`,
  };

  protected readonly code16 = {
    angular: `const changes = [{ x: 'Mar', label: 'New site' }];

<ui-line-chart
  label="Orders and what changed"
  [rows]="months"
  x="month"
  [series]="orders"
  [events]="changes"
/>`,
    react: `const changes = [{ x: 'Mar', label: 'New site' }];

<LineChart
  label="Orders and what changed"
  rows={months}
  x="month"
  series={orders}
  events={changes}
/>`,
    vue: `const changes = [{ x: 'Mar', label: 'New site' }];

<LineChart
  label="Orders and what changed"
  :rows="months"
  x="month"
  :series="orders"
  :events="changes"
/>`,
  };

  protected readonly code17 = {
    angular: `<ui-line-chart
  label="Orders, highest and lowest"
  [rows]="months"
  x="month"
  [series]="orders"
  extremes
  [yMin]="0"
  [yMax]="120"
/>`,
    react: `<LineChart
  label="Orders, highest and lowest"
  rows={months}
  x="month"
  series={orders}
  extremes
  yMin={0}
  yMax={120}
/>`,
    vue: `<LineChart
  label="Orders, highest and lowest"
  :rows="months"
  x="month"
  :series="orders"
  extremes
  :y-min="0"
  :y-max="120"
/>`,
  };

  protected readonly code18 = {
    angular: `const likely = { low: 'low', high: 'high', label: 'Likely range' };

<ui-line-chart
  label="Orders, with the likely range"
  [rows]="months"
  x="month"
  [series]="orders"
  [range]="likely"
  curve="smooth"
/>`,
    react: `const likely = { low: 'low', high: 'high', label: 'Likely range' };

<LineChart
  label="Orders, with the likely range"
  rows={months}
  x="month"
  series={orders}
  range={likely}
  curve="smooth"
/>`,
    vue: `const likely = { low: 'low', high: 'high', label: 'Likely range' };

<LineChart
  label="Orders, with the likely range"
  :rows="months"
  x="month"
  :series="orders"
  :range="likely"
  curve="smooth"
/>`,
  };

  protected readonly code19 = {
    angular: `<ui-line-chart
  label="Orders and the forecast"
  [rows]="forecast"
  x="month"
  [series]="orders"
  forecastFrom="Jun"
/>`,
    react: `<LineChart
  label="Orders and the forecast"
  rows={forecast}
  x="month"
  series={orders}
  forecastFrom="Jun"
/>`,
    vue: `<LineChart
  label="Orders and the forecast"
  :rows="forecast"
  x="month"
  :series="orders"
  forecast-from="Jun"
/>`,
  };

  protected readonly code20 = {
    angular: `const zero = [{ value: 0, label: 'Zero' }];

<ui-line-chart
  label="Profit by month"
  [rows]="profit"
  x="month"
  [series]="profitSeries"
  [references]="zero"
  [formatY]="thousands"
/>`,
    react: `const zero = [{ value: 0, label: 'Zero' }];

<LineChart
  label="Profit by month"
  rows={profit}
  x="month"
  series={profitSeries}
  references={zero}
  formatY={thousands}
/>`,
    vue: `const zero = [{ value: 0, label: 'Zero' }];

<LineChart
  label="Profit by month"
  :rows="profit"
  x="month"
  :series="profitSeries"
  :references="zero"
  :format-y="thousands"
/>`,
  };

  protected readonly code21 = {
    angular: `const percent = (y) => new Intl.NumberFormat('en', { style: 'percent' }).format(y);

<ui-line-chart
  label="Share of orders from the site"
  [rows]="share"
  x="month"
  [series]="shareSeries"
  [formatY]="percent"
  [yMin]="0"
  [yMax]="1"
/>`,
    react: `const percent = (y) => new Intl.NumberFormat('en', { style: 'percent' }).format(y);

<LineChart
  label="Share of orders from the site"
  rows={share}
  x="month"
  series={shareSeries}
  formatY={percent}
  yMin={0}
  yMax={1}
/>`,
    vue: `const percent = (y) => new Intl.NumberFormat('en', { style: 'percent' }).format(y);

<LineChart
  label="Share of orders from the site"
  :rows="share"
  x="month"
  :series="shareSeries"
  :format-y="percent"
  :y-min="0"
  :y-max="1"
/>`,
  };

  protected readonly code22 = {
    angular: `<ui-line-chart
  label="Visits"
  [rows]="shown"
  x="date"
  [series]="visits"
  [points]="false"
/>`,
    react: `<LineChart
  label="Visits"
  rows={shown}
  x="date"
  series={visits}
  points={false}
/>`,
    vue: `<LineChart
  label="Visits"
  :rows="shown"
  x="date"
  :series="visits"
  :points="false"
/>`,
  };

  protected readonly code23 = {
    angular: `<ui-line-chart
  label="Temperature"
  [rows]="readings"
  x="n"
  [series]="reading"
  [yMin]="15"
  [yMax]="30"
  [formatY]="degrees"
/>`,
    react: `<LineChart
  label="Temperature"
  rows={readings}
  x="n"
  series={reading}
  yMin={15}
  yMax={30}
  formatY={degrees}
/>`,
    vue: `<LineChart
  label="Temperature"
  :rows="readings"
  x="n"
  :series="reading"
  :y-min="15"
  :y-max="30"
  :format-y="degrees"
/>`,
  };

  protected readonly code24 = {
    angular: `<ui-line-chart
  label="Orders, open a month"
  [rows]="months"
  x="month"
  [series]="orders"
  (rowSelect)="open($event)"
/>`,
    react: `<LineChart
  label="Orders, open a month"
  rows={months}
  x="month"
  series={orders}
  onRowSelect={open}
/>`,
    vue: `<LineChart
  label="Orders, open a month"
  :rows="months"
  x="month"
  :series="orders"
  @row-select="open"
/>`,
  };

  protected readonly code25 = {
    angular: `<ui-line-chart
  sparkline
  label="Orders, last six months"
  [rows]="months"
  x="month"
  [series]="orders"
  [height]="48"
  curve="smooth"
/>`,
    react: `<LineChart
  sparkline
  label="Orders, last six months"
  rows={months}
  x="month"
  series={orders}
  height={48}
  curve="smooth"
/>`,
    vue: `<LineChart
  sparkline
  label="Orders, last six months"
  :rows="months"
  x="month"
  :series="orders"
  :height="48"
  curve="smooth"
/>`,
  };

  protected readonly code26 = {
    angular: `<ui-line-chart
  label="Web"
  [rows]="months"
  x="month"
  [series]="web"
  [yMin]="0"
  [yMax]="100"
  [height]="180"
  [points]="false"
/>`,
    react: `<LineChart
  label="Web"
  rows={months}
  x="month"
  series={web}
  yMin={0}
  yMax={100}
  height={180}
  points={false}
/>`,
    vue: `<LineChart
  label="Web"
  :rows="months"
  x="month"
  :series="web"
  :y-min="0"
  :y-max="100"
  :height="180"
  :points="false"
/>`,
  };

  protected readonly code27 = {
    angular: `<ui-line-chart
  label="A thousand readings"
  [rows]="long"
  x="n"
  [series]="reading"
  [points]="false"
/>`,
    react: `<LineChart
  label="A thousand readings"
  rows={long}
  x="n"
  series={reading}
  points={false}
/>`,
    vue: `<LineChart
  label="A thousand readings"
  :rows="long"
  x="n"
  :series="reading"
  :points="false"
/>`,
  };

  protected readonly code28 = {
    angular: `<ui-line-chart
  label="Orders, loading"
  [rows]="none"
  x="month"
  [series]="orders"
  loading
  [height]="160"
/>`,
    react: `<LineChart
  label="Orders, loading"
  rows={none}
  x="month"
  series={orders}
  loading
  height={160}
/>`,
    vue: `<LineChart
  label="Orders, loading"
  :rows="none"
  x="month"
  :series="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code29 = {
    angular: `<ui-line-chart
  label="Orders, none yet"
  [rows]="none"
  x="month"
  [series]="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<LineChart
  label="Orders, none yet"
  rows={none}
  x="month"
  series={orders}
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<LineChart
  label="Orders, none yet"
  :rows="none"
  x="month"
  :series="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code30 = {
    angular: `<ui-line-chart dir="rtl"
  label="الطلبات كل شهر"
  [rows]="monthsArabic"
  x="month"
  [series]="channelsArabic"
  locale="ar-EG"
  [references]="targetArabic"
/>`,
    react: `<LineChart dir="rtl"
  label="الطلبات كل شهر"
  rows={monthsArabic}
  x="month"
  series={channelsArabic}
  locale="ar-EG"
  references={targetArabic}
/>`,
    vue: `<LineChart dir="rtl"
  label="الطلبات كل شهر"
  :rows="monthsArabic"
  x="month"
  :series="channelsArabic"
  locale="ar-EG"
  :references="targetArabic"
/>`,
  };

  protected readonly code31 = {
    angular: `<ui-line-chart dir="rtl"
  label="الطلبات حسب القناة"
  [rows]="monthsArabic"
  x="month"
  [series]="channelsArabic"
  locale="ar-EG"
  endLabels
  curve="smooth"
/>`,
    react: `<LineChart dir="rtl"
  label="الطلبات حسب القناة"
  rows={monthsArabic}
  x="month"
  series={channelsArabic}
  locale="ar-EG"
  endLabels
  curve="smooth"
/>`,
    vue: `<LineChart dir="rtl"
  label="الطلبات حسب القناة"
  :rows="monthsArabic"
  x="month"
  :series="channelsArabic"
  locale="ar-EG"
  end-labels
  curve="smooth"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'One number and how it changed',
      use: 'Stat',
      path: '/components/stat',
    },
    {
      need: 'Exact values to read and sort',
      use: 'Data table',
      path: '/components/data-table',
    },
    {
      need: 'A level inside a known range',
      use: 'Meter',
      path: '/components/meter',
    },
    {
      need: 'What happened, in order, in words',
      use: 'Timeline',
      path: '/components/timeline',
    },
  ];

  private readonly shared = [
    {
      name: 'label',
      type: 'string',
      description:
        'Required. Names the chart, above it and for screen readers.',
    },
    {
      name: 'rows',
      type: 'object[]',
      description: 'Required. One row per place along the bottom.',
    },
    {
      name: 'x',
      type: 'string',
      description:
        'Required. The row field along the bottom: text, a number or a Date (read in UTC).',
    },
    {
      name: 'series',
      type: 'LineSeries[]',
      description:
        'Required. The lines: key, label, and optionally color (1 to 4 or muted), dash and area.',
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
      name: 'curve',
      type: "'straight' | 'smooth' | 'step'",
      default: "'straight'",
      description: 'How values are joined.',
    },
    {
      name: 'points',
      type: 'boolean',
      description: 'A dot on every value. Defaults to on for up to 12 rows.',
    },
    {
      name: 'connectGaps',
      type: 'boolean',
      default: 'false',
      description: 'Joins across missing values.',
    },
    {
      name: 'highlight',
      type: 'string',
      description:
        'The key of the line to bring forward; the others turn grey.',
    },
    {
      name: 'toggle',
      type: 'boolean',
      default: 'false',
      description: 'The names become buttons that switch lines on and off.',
    },
    {
      name: 'legend',
      type: 'boolean',
      description:
        'Defaults to on for two lines or more, unless the names are at the line ends.',
    },
    {
      name: 'endLabels',
      type: 'boolean',
      default: 'false',
      description: 'Writes each name at the end of its line.',
    },
    {
      name: 'extremes',
      type: 'boolean',
      default: 'false',
      description: 'Marks the highest and the lowest value.',
    },
    {
      name: 'references',
      type: 'ChartReference[]',
      default: '[]',
      description: 'Levels to compare with: value and label.',
    },
    {
      name: 'bands',
      type: 'ChartBand[]',
      default: '[]',
      description: 'Normal ranges: from, to and label.',
    },
    {
      name: 'events',
      type: 'ChartEvent[]',
      default: '[]',
      description: 'What happened and where: x and label.',
    },
    {
      name: 'range',
      type: 'ChartRange',
      description:
        'The range around the first line: low and high fields, and a label.',
    },
    {
      name: 'forecastFrom',
      type: 'string | number | Date',
      description: 'The last real place; after it the lines are dotted.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the bottom axis, and the first table column.',
    },
    { name: 'yLabel', type: 'string', description: 'Names the side axis.' },
    {
      name: 'yMin',
      type: 'number',
      description: 'Where the side axis starts. Defaults to fit the values.',
    },
    { name: 'yMax', type: 'number', description: 'Where the side axis ends.' },
    {
      name: 'formatX',
      type: '(x) => string',
      description: 'Writes a place along the bottom.',
    },
    {
      name: 'formatY',
      type: '(y: number) => string',
      description: 'Writes a value, in the axis, the tooltip and the table.',
    },
    {
      name: 'sparkline',
      type: 'boolean',
      default: 'false',
      description: 'A small line with no axes.',
    },
    {
      name: 'table',
      type: 'boolean',
      default: 'true',
      description: 'The button that shows the numbers as a table.',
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
        description: 'Keys of the lines that are off.',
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
        description: 'Keys of the lines that are off.',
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
        description: 'Keys of the lines that are off.',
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
        description: 'The four line colours, light and dark.',
      },
      {
        name: '--ui-chart-muted',
        type: 'CSS token',
        description: 'The grey for lines in the background.',
      },
      {
        name: '--ui-chart-band',
        type: 'CSS token',
        description: 'The strip of a normal range.',
      },
    ],
  };
}
