import { Component, signal } from '@angular/core';
import { CandlestickChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-candlestick-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    CandlestickChartComponent,
  ],
  template: `
    <app-page
      title="Candlestick chart"
      lead="Where a price opened and closed, and how far it went, each day. A rising day is hollow and a falling one filled, so colour only repeats it. One button shows the four prices as a table."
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
        title="Days"
        description="Press Tab and use the arrow keys: all four prices are read."
        [code]="code1"
      >
        <ui-candlestick-chart label="Price of gold" [rows]="days" x="date" />
      </app-example>

      <app-example title="A week" [code]="code2">
        <ui-candlestick-chart
          label="Price of gold, one week"
          [rows]="week"
          x="date"
        />
      </app-example>

      <app-example
        title="An average"
        description="A line through the average of the last five closing prices."
        [code]="code3"
      >
        <ui-candlestick-chart
          label="Price of gold, with the average"
          [rows]="days"
          x="date"
          [average]="5"
        />
      </app-example>

      <app-example title="A limit" description="A named level." [code]="code4">
        <ui-candlestick-chart
          label="Price of gold and the limit"
          [rows]="days"
          x="date"
          [references]="limit"
        />
      </app-example>

      <app-example
        title="Your own fields"
        description="When the rows have other names for the prices."
        [code]="code5"
      >
        <ui-candlestick-chart
          label="Price of gold, other fields"
          [rows]="rates"
          x="date"
          open="o"
          high="h"
          low="l"
          close="c"
        />
      </app-example>

      <app-example title="Named axes and formats" [code]="code6">
        <ui-candlestick-chart
          label="Price of gold, named"
          [rows]="days"
          x="date"
          xLabel="Day"
          yLabel="Price"
          [formatY]="pounds"
        />
      </app-example>

      <app-example
        title="Open a day"
        description="Click a day, or press Enter on it, to use its row."
        [code]="code7"
      >
        <ui-candlestick-chart
          label="Open a day"
          [rows]="days"
          x="date"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code8"
      >
        <ui-candlestick-chart
          label="Loading"
          [rows]="none"
          x="date"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code9"
      >
        <ui-candlestick-chart
          label="Nothing yet"
          [rows]="none"
          x="date"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Time runs from right to left."
        [rtl]="true"
        [code]="code10"
      >
        <ui-candlestick-chart
          dir="rtl"
          label="سعر الذهب"
          [rows]="week"
          x="date"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class CandlestickChartPageComponent {
  protected readonly usage = {
    angular: `import { CandlestickChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { CandlestickChart } from '@okaapi-ui/react/charts';`,
    vue: `import { CandlestickChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly days = Array.from({ length: 24 }, (_, i) => {
    const open = 100 + Math.round(14 * Math.sin(i / 4) + ((i * 7) % 5));
    const close =
      100 + Math.round(14 * Math.sin((i + 1) / 4) + (((i + 1) * 5) % 7));
    return {
      date: new Date(Date.UTC(2026, 10, 1 + i)),
      open,
      close,
      high: Math.max(open, close) + 2 + ((i * 3) % 5),
      low: Math.min(open, close) - 2 - ((i * 5) % 4),
    };
  });
  protected readonly week = this.days.slice(0, 7);
  protected readonly rates = this.week.map((d) => ({
    date: d.date,
    o: d.open,
    h: d.high,
    l: d.low,
    c: d.close,
  }));
  protected readonly limit = [{ value: 110, label: 'Limit 110' }];
  protected readonly pounds = (y: number) => y + ' EGP';
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set('Closed at ' + (row as { close: number }).close);
  }

  protected readonly code1 = {
    angular: `const days = [
  { date: new Date('2026-11-01'), open: 100, high: 108, low: 96, close: 105 },
];

<ui-candlestick-chart label="Price of gold" [rows]="days" x="date" />`,
    react: `const days = [
  { date: new Date('2026-11-01'), open: 100, high: 108, low: 96, close: 105 },
];

<CandlestickChart label="Price of gold" rows={days} x="date" />`,
    vue: `const days = [
  { date: new Date('2026-11-01'), open: 100, high: 108, low: 96, close: 105 },
];

<CandlestickChart label="Price of gold" :rows="days" x="date" />`,
  };

  protected readonly code2 = {
    angular: `<ui-candlestick-chart
  label="Price of gold, one week"
  [rows]="week"
  x="date"
/>`,
    react: `<CandlestickChart label="Price of gold, one week" rows={week} x="date" />`,
    vue: `<CandlestickChart label="Price of gold, one week" :rows="week" x="date" />`,
  };

  protected readonly code3 = {
    angular: `<ui-candlestick-chart
  label="Price of gold, with the average"
  [rows]="days"
  x="date"
  [average]="5"
/>`,
    react: `<CandlestickChart
  label="Price of gold, with the average"
  rows={days}
  x="date"
  average={5}
/>`,
    vue: `<CandlestickChart
  label="Price of gold, with the average"
  :rows="days"
  x="date"
  :average="5"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-candlestick-chart
  label="Price of gold and the limit"
  [rows]="days"
  x="date"
  [references]="limit"
/>`,
    react: `<CandlestickChart
  label="Price of gold and the limit"
  rows={days}
  x="date"
  references={limit}
/>`,
    vue: `<CandlestickChart
  label="Price of gold and the limit"
  :rows="days"
  x="date"
  :references="limit"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-candlestick-chart
  label="Price of gold, other fields"
  [rows]="rates"
  x="date"
  open="o"
  high="h"
  low="l"
  close="c"
/>`,
    react: `<CandlestickChart
  label="Price of gold, other fields"
  rows={rates}
  x="date"
  open="o"
  high="h"
  low="l"
  close="c"
/>`,
    vue: `<CandlestickChart
  label="Price of gold, other fields"
  :rows="rates"
  x="date"
  open="o"
  high="h"
  low="l"
  close="c"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-candlestick-chart
  label="Price of gold, named"
  [rows]="days"
  x="date"
  xLabel="Day"
  yLabel="Price"
  [formatY]="pounds"
/>`,
    react: `<CandlestickChart
  label="Price of gold, named"
  rows={days}
  x="date"
  xLabel="Day"
  yLabel="Price"
  formatY={pounds}
/>`,
    vue: `<CandlestickChart
  label="Price of gold, named"
  :rows="days"
  x="date"
  x-label="Day"
  y-label="Price"
  :format-y="pounds"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-candlestick-chart
  label="Open a day"
  [rows]="days"
  x="date"
  (rowSelect)="open($event)"
/>`,
    react: `<CandlestickChart
  label="Open a day"
  rows={days}
  x="date"
  onRowSelect={open}
/>`,
    vue: `<CandlestickChart
  label="Open a day"
  :rows="days"
  x="date"
  @row-select="open"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-candlestick-chart
  label="Loading"
  [rows]="none"
  x="date"
  loading
  [height]="160"
/>`,
    react: `<CandlestickChart label="Loading" rows={none} x="date" loading height={160} />`,
    vue: `<CandlestickChart
  label="Loading"
  :rows="none"
  x="date"
  loading
  :height="160"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-candlestick-chart
  label="Nothing yet"
  [rows]="none"
  x="date"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<CandlestickChart
  label="Nothing yet"
  rows={none}
  x="date"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<CandlestickChart
  label="Nothing yet"
  :rows="none"
  x="date"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-candlestick-chart
  dir="rtl"
  label="سعر الذهب"
  [rows]="week"
  x="date"
  locale="ar-EG"
/>`,
    react: `<CandlestickChart
  dir="rtl"
  label="سعر الذهب"
  rows={week}
  x="date"
  locale="ar-EG"
/>`,
    vue: `<CandlestickChart
  dir="rtl"
  label="سعر الذهب"
  :rows="week"
  x="date"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Only the closing price',
      use: 'Line chart',
      path: '/components/line-chart',
    },
    {
      need: 'How values spread in groups',
      use: 'Box plot',
      path: '/components/box-chart',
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
      description: 'Required. The row field along the bottom: a Date or text.',
    },
    {
      name: 'open',
      type: 'string',
      default: "'open'",
      description: 'The row field with the price at the start.',
    },
    {
      name: 'high',
      type: 'string',
      default: "'high'",
      description: 'With the highest price.',
    },
    {
      name: 'low',
      type: 'string',
      default: "'low'",
      description: 'With the lowest price.',
    },
    {
      name: 'close',
      type: 'string',
      default: "'close'",
      description: 'With the price at the end.',
    },
    {
      name: 'average',
      type: 'number',
      description: 'A line through the average of this many closing prices.',
    },
    {
      name: 'references',
      type: 'ChartReference[]',
      default: '[]',
      description: 'Named levels: value and label.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the bottom axis, and the first table column.',
    },
    { name: 'yLabel', type: 'string', description: 'Names the side axis.' },
    { name: 'formatX', type: '(x) => string', description: 'Writes a day.' },
    {
      name: 'formatY',
      type: '(y: number) => string',
      description: 'Writes a price.',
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
