import { Component, signal } from '@angular/core';
import { WaterfallChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-waterfall-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    WaterfallChartComponent,
  ],
  template: `
    <app-page
      title="Waterfall chart"
      lead="How a total is reached, step by step, up and down. Every bar starts where the one before ended, and says its change with a sign. Decreases have a texture as well as a colour."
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
        title="Steps and totals"
        description="A row with total true shows the sum so far. Press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-waterfall-chart
          label="From sales to profit"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
        />
      </app-example>

      <app-example
        title="Below zero"
        description="Bars cross the zero line."
        [code]="code2"
      >
        <ui-waterfall-chart
          label="Cash in a month"
          [rows]="cash"
          name="step"
          value="amount"
          total="total"
        />
      </app-example>

      <app-example
        title="Your own formats"
        description="In the labels, the axis, the tooltip and the table."
        [code]="code3"
      >
        <ui-waterfall-chart
          label="From sales to profit, in thousands"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
          [formatValue]="thousands"
        />
      </app-example>

      <app-example
        title="Without values"
        description="The tooltip and the table still have them."
        [code]="code4"
      >
        <ui-waterfall-chart
          label="From sales to profit, plain"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
          [valueLabels]="false"
        />
      </app-example>

      <app-example title="Named axes" [code]="code5">
        <ui-waterfall-chart
          label="From sales to profit, named"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
          xLabel="Step"
          yLabel="Thousand pounds"
        />
      </app-example>

      <app-example
        title="Without textures"
        description="The signs on the bars still tell them apart."
        [code]="code6"
      >
        <ui-waterfall-chart
          label="From sales to profit, no textures"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
          [patterns]="false"
        />
      </app-example>

      <app-example
        title="Open a step"
        description="Click a bar, or press Enter on it, to use its row."
        [code]="code7"
      >
        <ui-waterfall-chart
          label="Open a step"
          [rows]="year"
          name="step"
          value="amount"
          total="total"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code8"
      >
        <ui-waterfall-chart
          label="Loading"
          [rows]="none"
          name="step"
          value="amount"
          total="total"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code9"
      >
        <ui-waterfall-chart
          label="Nothing yet"
          [rows]="none"
          name="step"
          value="amount"
          total="total"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="The first step is on the right."
        [rtl]="true"
        [code]="code10"
      >
        <ui-waterfall-chart
          dir="rtl"
          label="من المبيعات إلى الربح"
          [rows]="yearArabic"
          name="step"
          value="amount"
          total="total"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class WaterfallChartPageComponent {
  protected readonly usage = {
    angular: `import { WaterfallChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { WaterfallChart } from '@okaapi-ui/react/charts';`,
    vue: `import { WaterfallChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly year = [
    { step: 'Sales', amount: 820 },
    { step: 'Services', amount: 260 },
    { step: 'Costs', amount: -410 },
    { step: 'Salaries', amount: -290 },
    { step: 'Before tax', total: true },
    { step: 'Tax', amount: -85 },
    { step: 'Profit', total: true },
  ];
  protected readonly yearArabic = [
    'المبيعات',
    'الخدمات',
    'التكاليف',
    'الرواتب',
    'قبل الضريبة',
    'الضريبة',
    'الربح',
  ].map((step, i) => ({ ...this.year[i], step }));
  protected readonly cash = [
    { step: 'Start', amount: 40 },
    { step: 'Week 1', amount: -65 },
    { step: 'Week 2', amount: 30 },
    { step: 'Week 3', amount: 45 },
    { step: 'End', total: true },
  ];
  protected readonly thousands = (v: number) => v + 'K';
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { step: string }).step);
  }

  protected readonly code1 = {
    angular: `const year = [
  { step: 'Sales', amount: 820 },
  { step: 'Costs', amount: -410 },
  { step: 'Profit', total: true },
];

<ui-waterfall-chart
  label="From sales to profit"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
/>`,
    react: `const year = [
  { step: 'Sales', amount: 820 },
  { step: 'Costs', amount: -410 },
  { step: 'Profit', total: true },
];

<WaterfallChart
  label="From sales to profit"
  rows={year}
  name="step"
  value="amount"
  total="total"
/>`,
    vue: `const year = [
  { step: 'Sales', amount: 820 },
  { step: 'Costs', amount: -410 },
  { step: 'Profit', total: true },
];

<WaterfallChart
  label="From sales to profit"
  :rows="year"
  name="step"
  value="amount"
  total="total"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-waterfall-chart
  label="Cash in a month"
  [rows]="cash"
  name="step"
  value="amount"
  total="total"
/>`,
    react: `<WaterfallChart
  label="Cash in a month"
  rows={cash}
  name="step"
  value="amount"
  total="total"
/>`,
    vue: `<WaterfallChart
  label="Cash in a month"
  :rows="cash"
  name="step"
  value="amount"
  total="total"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-waterfall-chart
  label="From sales to profit, in thousands"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
  [formatValue]="thousands"
/>`,
    react: `<WaterfallChart
  label="From sales to profit, in thousands"
  rows={year}
  name="step"
  value="amount"
  total="total"
  formatValue={thousands}
/>`,
    vue: `<WaterfallChart
  label="From sales to profit, in thousands"
  :rows="year"
  name="step"
  value="amount"
  total="total"
  :format-value="thousands"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-waterfall-chart
  label="From sales to profit, plain"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
  [valueLabels]="false"
/>`,
    react: `<WaterfallChart
  label="From sales to profit, plain"
  rows={year}
  name="step"
  value="amount"
  total="total"
  valueLabels={false}
/>`,
    vue: `<WaterfallChart
  label="From sales to profit, plain"
  :rows="year"
  name="step"
  value="amount"
  total="total"
  :value-labels="false"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-waterfall-chart
  label="From sales to profit, named"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
  xLabel="Step"
  yLabel="Thousand pounds"
/>`,
    react: `<WaterfallChart
  label="From sales to profit, named"
  rows={year}
  name="step"
  value="amount"
  total="total"
  xLabel="Step"
  yLabel="Thousand pounds"
/>`,
    vue: `<WaterfallChart
  label="From sales to profit, named"
  :rows="year"
  name="step"
  value="amount"
  total="total"
  x-label="Step"
  y-label="Thousand pounds"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-waterfall-chart
  label="From sales to profit, no textures"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
  [patterns]="false"
/>`,
    react: `<WaterfallChart
  label="From sales to profit, no textures"
  rows={year}
  name="step"
  value="amount"
  total="total"
  patterns={false}
/>`,
    vue: `<WaterfallChart
  label="From sales to profit, no textures"
  :rows="year"
  name="step"
  value="amount"
  total="total"
  :patterns="false"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-waterfall-chart
  label="Open a step"
  [rows]="year"
  name="step"
  value="amount"
  total="total"
  (rowSelect)="open($event)"
/>`,
    react: `<WaterfallChart
  label="Open a step"
  rows={year}
  name="step"
  value="amount"
  total="total"
  onRowSelect={open}
/>`,
    vue: `<WaterfallChart
  label="Open a step"
  :rows="year"
  name="step"
  value="amount"
  total="total"
  @row-select="open"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-waterfall-chart
  label="Loading"
  [rows]="none"
  name="step"
  value="amount"
  total="total"
  loading
  [height]="160"
/>`,
    react: `<WaterfallChart
  label="Loading"
  rows={none}
  name="step"
  value="amount"
  total="total"
  loading
  height={160}
/>`,
    vue: `<WaterfallChart
  label="Loading"
  :rows="none"
  name="step"
  value="amount"
  total="total"
  loading
  :height="160"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-waterfall-chart
  label="Nothing yet"
  [rows]="none"
  name="step"
  value="amount"
  total="total"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<WaterfallChart
  label="Nothing yet"
  rows={none}
  name="step"
  value="amount"
  total="total"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<WaterfallChart
  label="Nothing yet"
  :rows="none"
  name="step"
  value="amount"
  total="total"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-waterfall-chart
  dir="rtl"
  label="من المبيعات إلى الربح"
  [rows]="yearArabic"
  name="step"
  value="amount"
  total="total"
  locale="ar-EG"
/>`,
    react: `<WaterfallChart
  dir="rtl"
  label="من المبيعات إلى الربح"
  rows={yearArabic}
  name="step"
  value="amount"
  total="total"
  locale="ar-EG"
/>`,
    vue: `<WaterfallChart
  dir="rtl"
  label="من المبيعات إلى الربح"
  :rows="yearArabic"
  name="step"
  value="amount"
  total="total"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Amounts that do not add up',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'How a total changes over time',
      use: 'Area chart',
      path: '/components/area-chart',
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
      name: 'name',
      type: 'string',
      description: "Required. The row field with the step's name.",
    },
    {
      name: 'value',
      type: 'string',
      description:
        'Required. The row field with how much it adds or takes away.',
    },
    {
      name: 'total',
      type: 'string',
      description:
        'The row field that is true where the bar is the total so far.',
    },
    {
      name: 'valueLabels',
      type: 'boolean',
      default: 'true',
      description: 'Writes each change on its bar.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the axis of steps, and the first table column.',
    },
    {
      name: 'yLabel',
      type: 'string',
      description: 'Names the axis of values.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a number.',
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
