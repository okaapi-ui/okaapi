import { Component, signal } from '@angular/core';
import {
  ComboChartComponent,
  type ChartSeries,
  type ComboSeries,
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
  selector: 'app-combo-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    ComboChartComponent,
  ],
  template: `
    <app-page
      title="Combo chart"
      lead="Bars with a line over them, on one scale: what happened beside what it is measured against. One scale only: two would make any two lines look related. One button shows the same numbers as a table."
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
        title="Bars and a line"
        description="The line has a rim, so it reads where it crosses a bar."
        [code]="code1"
      >
        <ui-combo-chart
          label="Orders and the target"
          [rows]="months"
          x="month"
          [series]="plan"
        />
      </app-example>

      <app-example
        title="A moving average"
        description="The shape under the noise."
        [code]="code2"
      >
        <ui-combo-chart
          label="Orders and their average"
          [rows]="average"
          x="month"
          [series]="trend"
          curve="smooth"
        />
      </app-example>

      <app-example
        title="A target in steps"
        description="For a level that holds until it changes."
        [code]="code3"
      >
        <ui-combo-chart
          label="Orders and the target, in steps"
          [rows]="months"
          x="month"
          [series]="plan"
          curve="step"
        />
      </app-example>

      <app-example title="Bars side by side" [code]="code4">
        <ui-combo-chart
          label="Two channels and the target"
          [rows]="months"
          x="month"
          [series]="mix"
        />
      </app-example>

      <app-example
        title="Bars stacked"
        description="The line compares with the total."
        [code]="code5"
      >
        <ui-combo-chart
          label="Stacked channels and the target"
          [rows]="months"
          x="month"
          [series]="mix"
          stacked
        />
      </app-example>

      <app-example
        title="Two lines"
        description="The second is dashed."
        [code]="code6"
      >
        <ui-combo-chart
          label="Orders, target and phone"
          [rows]="months"
          x="month"
          [series]="lines"
        />
      </app-example>

      <app-example title="A level too" [code]="code7">
        <ui-combo-chart
          label="Orders, with a level"
          [rows]="months"
          x="month"
          [series]="plan"
          [references]="target"
        />
      </app-example>

      <app-example
        title="Parts that switch on and off"
        description="The names become buttons."
        [code]="code8"
      >
        <ui-combo-chart
          label="Orders, pick the parts"
          [rows]="months"
          x="month"
          [series]="mix"
          stacked
          toggle
        />
      </app-example>

      <app-example title="Named axes" [code]="code9">
        <ui-combo-chart
          label="Orders, with named axes"
          [rows]="months"
          x="month"
          [series]="plan"
          xLabel="Month"
          yLabel="Orders"
          [yMax]="120"
        />
      </app-example>

      <app-example
        title="Open a value"
        description="Click a bar or a point, or press Enter on it, to use its row."
        [code]="code10"
      >
        <ui-combo-chart
          label="Orders, open a month"
          [rows]="months"
          x="month"
          [series]="plan"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code11"
      >
        <ui-combo-chart
          label="Orders, loading"
          [rows]="none"
          x="month"
          [series]="plan"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code12"
      >
        <ui-combo-chart
          label="Orders, none yet"
          [rows]="none"
          x="month"
          [series]="plan"
          emptyMessage="No orders yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Time runs from right to left."
        [rtl]="true"
        [code]="code13"
      >
        <ui-combo-chart
          dir="rtl"
          label="الطلبات والهدف"
          [rows]="monthsArabic"
          x="month"
          [series]="planArabic"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class ComboChartPageComponent {
  protected readonly usage = {
    angular: `import { ComboChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { ComboChart } from '@okaapi-ui/react/charts';`,
    vue: `import { ComboChart } from '@okaapi-ui/vue/charts';`,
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
  protected readonly plan: ComboSeries[] = [
    { key: 'orders', label: 'Orders', as: 'bar' },
    { key: 'target', label: 'Target', as: 'line' },
  ];
  protected readonly mix: ComboSeries[] = [
    { key: 'web', label: 'Web', as: 'bar' },
    { key: 'branch', label: 'Branch', as: 'bar' },
    { key: 'target', label: 'Target', as: 'line' },
  ];
  protected readonly lines: ComboSeries[] = [
    { key: 'orders', label: 'Orders', as: 'bar' },
    { key: 'target', label: 'Target', as: 'line' },
    { key: 'phone', label: 'Phone', as: 'line' },
  ];
  protected readonly planArabic: ComboSeries[] = [
    { key: 'orders', label: 'الطلبات', as: 'bar' },
    { key: 'target', label: 'الهدف', as: 'line' },
  ];
  protected readonly average = this.months.map((m, i, all) => {
    const last = all.slice(Math.max(0, i - 2), i + 1);
    return {
      ...m,
      average: Math.round(
        last.reduce((sum, x) => sum + x.orders, 0) / last.length,
      ),
    };
  });
  protected readonly trend: ComboSeries[] = [
    { key: 'orders', label: 'Orders', as: 'bar' },
    { key: 'average', label: 'Average of three months', as: 'line' },
  ];

  protected readonly code1 = {
    angular: `const months = [
  { month: 'Jan', orders: 42, target: 60 },
  { month: 'Feb', orders: 58, target: 60 },
];
const plan = [
  { key: 'orders', label: 'Orders', as: 'bar' },
  { key: 'target', label: 'Target', as: 'line' },
];

<ui-combo-chart
  label="Orders and the target"
  [rows]="months"
  x="month"
  [series]="plan"
/>`,
    react: `const months = [
  { month: 'Jan', orders: 42, target: 60 },
  { month: 'Feb', orders: 58, target: 60 },
];
const plan = [
  { key: 'orders', label: 'Orders', as: 'bar' },
  { key: 'target', label: 'Target', as: 'line' },
];

<ComboChart
  label="Orders and the target"
  rows={months}
  x="month"
  series={plan}
/>`,
    vue: `const months = [
  { month: 'Jan', orders: 42, target: 60 },
  { month: 'Feb', orders: 58, target: 60 },
];
const plan = [
  { key: 'orders', label: 'Orders', as: 'bar' },
  { key: 'target', label: 'Target', as: 'line' },
];

<ComboChart
  label="Orders and the target"
  :rows="months"
  x="month"
  :series="plan"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-combo-chart
  label="Orders and their average"
  [rows]="average"
  x="month"
  [series]="trend"
  curve="smooth"
/>`,
    react: `<ComboChart
  label="Orders and their average"
  rows={average}
  x="month"
  series={trend}
  curve="smooth"
/>`,
    vue: `<ComboChart
  label="Orders and their average"
  :rows="average"
  x="month"
  :series="trend"
  curve="smooth"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-combo-chart
  label="Orders and the target, in steps"
  [rows]="months"
  x="month"
  [series]="plan"
  curve="step"
/>`,
    react: `<ComboChart
  label="Orders and the target, in steps"
  rows={months}
  x="month"
  series={plan}
  curve="step"
/>`,
    vue: `<ComboChart
  label="Orders and the target, in steps"
  :rows="months"
  x="month"
  :series="plan"
  curve="step"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-combo-chart
  label="Two channels and the target"
  [rows]="months"
  x="month"
  [series]="mix"
/>`,
    react: `<ComboChart
  label="Two channels and the target"
  rows={months}
  x="month"
  series={mix}
/>`,
    vue: `<ComboChart
  label="Two channels and the target"
  :rows="months"
  x="month"
  :series="mix"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-combo-chart
  label="Stacked channels and the target"
  [rows]="months"
  x="month"
  [series]="mix"
  stacked
/>`,
    react: `<ComboChart
  label="Stacked channels and the target"
  rows={months}
  x="month"
  series={mix}
  stacked
/>`,
    vue: `<ComboChart
  label="Stacked channels and the target"
  :rows="months"
  x="month"
  :series="mix"
  stacked
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-combo-chart
  label="Orders, target and phone"
  [rows]="months"
  x="month"
  [series]="lines"
/>`,
    react: `<ComboChart
  label="Orders, target and phone"
  rows={months}
  x="month"
  series={lines}
/>`,
    vue: `<ComboChart
  label="Orders, target and phone"
  :rows="months"
  x="month"
  :series="lines"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-combo-chart
  label="Orders, with a level"
  [rows]="months"
  x="month"
  [series]="plan"
  [references]="target"
/>`,
    react: `<ComboChart
  label="Orders, with a level"
  rows={months}
  x="month"
  series={plan}
  references={target}
/>`,
    vue: `<ComboChart
  label="Orders, with a level"
  :rows="months"
  x="month"
  :series="plan"
  :references="target"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-combo-chart
  label="Orders, pick the parts"
  [rows]="months"
  x="month"
  [series]="mix"
  stacked
  toggle
/>`,
    react: `<ComboChart
  label="Orders, pick the parts"
  rows={months}
  x="month"
  series={mix}
  stacked
  toggle
/>`,
    vue: `<ComboChart
  label="Orders, pick the parts"
  :rows="months"
  x="month"
  :series="mix"
  stacked
  toggle
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-combo-chart
  label="Orders, with named axes"
  [rows]="months"
  x="month"
  [series]="plan"
  xLabel="Month"
  yLabel="Orders"
  [yMax]="120"
/>`,
    react: `<ComboChart
  label="Orders, with named axes"
  rows={months}
  x="month"
  series={plan}
  xLabel="Month"
  yLabel="Orders"
  yMax={120}
/>`,
    vue: `<ComboChart
  label="Orders, with named axes"
  :rows="months"
  x="month"
  :series="plan"
  x-label="Month"
  y-label="Orders"
  :y-max="120"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-combo-chart
  label="Orders, open a month"
  [rows]="months"
  x="month"
  [series]="plan"
  (rowSelect)="open($event)"
/>`,
    react: `<ComboChart
  label="Orders, open a month"
  rows={months}
  x="month"
  series={plan}
  onRowSelect={open}
/>`,
    vue: `<ComboChart
  label="Orders, open a month"
  :rows="months"
  x="month"
  :series="plan"
  @row-select="open"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-combo-chart
  label="Orders, loading"
  [rows]="none"
  x="month"
  [series]="plan"
  loading
  [height]="160"
/>`,
    react: `<ComboChart
  label="Orders, loading"
  rows={none}
  x="month"
  series={plan}
  loading
  height={160}
/>`,
    vue: `<ComboChart
  label="Orders, loading"
  :rows="none"
  x="month"
  :series="plan"
  loading
  :height="160"
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-combo-chart
  label="Orders, none yet"
  [rows]="none"
  x="month"
  [series]="plan"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<ComboChart
  label="Orders, none yet"
  rows={none}
  x="month"
  series={plan}
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<ComboChart
  label="Orders, none yet"
  :rows="none"
  x="month"
  :series="plan"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-combo-chart
  dir="rtl"
  label="الطلبات والهدف"
  [rows]="monthsArabic"
  x="month"
  [series]="planArabic"
  locale="ar-EG"
/>`,
    react: `<ComboChart
  dir="rtl"
  label="الطلبات والهدف"
  rows={monthsArabic}
  x="month"
  series={planArabic}
  locale="ar-EG"
/>`,
    vue: `<ComboChart
  dir="rtl"
  label="الطلبات والهدف"
  :rows="monthsArabic"
  x="month"
  :series="planArabic"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Only amounts to compare',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'Only change over time',
      use: 'Line chart',
      path: '/components/line-chart',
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
      description: 'Required. The row field along the bottom.',
    },
    {
      name: 'series',
      type: 'ComboSeries[]',
      description:
        "Required. The values: key, label, as ('bar' or 'line'), and optionally color.",
    },
    {
      name: 'stacked',
      type: 'boolean',
      default: 'false',
      description: 'The bars on top of each other.',
    },
    {
      name: 'curve',
      type: "'straight' | 'smooth' | 'step'",
      default: "'straight'",
      description: 'How the line joins its values.',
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
