import { Component, signal } from '@angular/core';
import { BoxChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-box-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    BoxChartComponent,
  ],
  template: `
    <app-page
      title="Box plot"
      lead="How values spread in each group. The box is the middle half, the thick line the median, the thin lines the rest, and a ring each value far from it. One button shows every number as a table."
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
        title="Groups"
        description="One row per value; the chart finds the boxes. Press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-box-chart
          label="Delivery times by branch"
          [rows]="times"
          group="branch"
          value="minutes"
        />
      </app-example>

      <app-example
        title="One group against the rest"
        description="highlight takes its name."
        [code]="code2"
      >
        <ui-box-chart
          label="Delivery times, Giza"
          [rows]="times"
          group="branch"
          value="minutes"
          highlight="Giza"
        />
      </app-example>

      <app-example
        title="Without far values"
        description="They stay in the table."
        [code]="code3"
      >
        <ui-box-chart
          label="Delivery times, without far values"
          [rows]="times"
          group="branch"
          value="minutes"
          [outliers]="false"
        />
      </app-example>

      <app-example title="Your own range" [code]="code4">
        <ui-box-chart
          label="Delivery times, from zero"
          [rows]="times"
          group="branch"
          value="minutes"
          [yMin]="0"
          [yMax]="90"
        />
      </app-example>

      <app-example title="Named axes and formats" [code]="code5">
        <ui-box-chart
          label="Delivery times, named"
          [rows]="times"
          group="branch"
          value="minutes"
          xLabel="Branch"
          yLabel="Minutes"
          [formatValue]="minutes"
        />
      </app-example>

      <app-example
        title="Open a group"
        description="Click a box, or press Enter on it. The row has the group and its values."
        [code]="code6"
      >
        <ui-box-chart
          label="Open a branch"
          [rows]="times"
          group="branch"
          value="minutes"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code7"
      >
        <ui-box-chart
          label="Loading"
          [rows]="none"
          group="branch"
          value="minutes"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code8"
      >
        <ui-box-chart
          label="Nothing yet"
          [rows]="none"
          group="branch"
          value="minutes"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="The first group is on the right."
        [rtl]="true"
        [code]="code9"
      >
        <ui-box-chart
          dir="rtl"
          label="أوقات التوصيل حسب الفرع"
          [rows]="timesArabic"
          group="branch"
          value="minutes"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class BoxChartPageComponent {
  protected readonly usage = {
    angular: `import { BoxChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { BoxChart } from '@okaapi-ui/react/charts';`,
    vue: `import { BoxChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly times = ['Cairo', 'Giza', 'Alexandria', 'Tanta'].flatMap(
    (branch, b) =>
      Array.from({ length: 30 }, (_, i) => ({
        branch,
        minutes:
          18 +
          b * 4 +
          ((i * 7) % 17) +
          (i % 13 === 5 ? 24 + b * 3 : 0) -
          (i % 6),
      })),
  );
  protected readonly timesArabic = this.times.map((t) => ({
    ...t,
    branch:
      {
        Cairo: 'القاهرة',
        Giza: 'الجيزة',
        Alexandria: 'الإسكندرية',
        Tanta: 'طنطا',
      }[t.branch] ?? t.branch,
  }));
  protected readonly minutes = (v: number) => Math.round(v) + ' min';
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { group: string }).group);
  }

  protected readonly code1 = {
    angular: `const times = [
  { branch: 'Cairo', minutes: 24 },
  { branch: 'Giza', minutes: 31 },
];

<ui-box-chart
  label="Delivery times by branch"
  [rows]="times"
  group="branch"
  value="minutes"
/>`,
    react: `const times = [
  { branch: 'Cairo', minutes: 24 },
  { branch: 'Giza', minutes: 31 },
];

<BoxChart
  label="Delivery times by branch"
  rows={times}
  group="branch"
  value="minutes"
/>`,
    vue: `const times = [
  { branch: 'Cairo', minutes: 24 },
  { branch: 'Giza', minutes: 31 },
];

<BoxChart
  label="Delivery times by branch"
  :rows="times"
  group="branch"
  value="minutes"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-box-chart
  label="Delivery times, Giza"
  [rows]="times"
  group="branch"
  value="minutes"
  highlight="Giza"
/>`,
    react: `<BoxChart
  label="Delivery times, Giza"
  rows={times}
  group="branch"
  value="minutes"
  highlight="Giza"
/>`,
    vue: `<BoxChart
  label="Delivery times, Giza"
  :rows="times"
  group="branch"
  value="minutes"
  highlight="Giza"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-box-chart
  label="Delivery times, without far values"
  [rows]="times"
  group="branch"
  value="minutes"
  [outliers]="false"
/>`,
    react: `<BoxChart
  label="Delivery times, without far values"
  rows={times}
  group="branch"
  value="minutes"
  outliers={false}
/>`,
    vue: `<BoxChart
  label="Delivery times, without far values"
  :rows="times"
  group="branch"
  value="minutes"
  :outliers="false"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-box-chart
  label="Delivery times, from zero"
  [rows]="times"
  group="branch"
  value="minutes"
  [yMin]="0"
  [yMax]="90"
/>`,
    react: `<BoxChart
  label="Delivery times, from zero"
  rows={times}
  group="branch"
  value="minutes"
  yMin={0}
  yMax={90}
/>`,
    vue: `<BoxChart
  label="Delivery times, from zero"
  :rows="times"
  group="branch"
  value="minutes"
  :y-min="0"
  :y-max="90"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-box-chart
  label="Delivery times, named"
  [rows]="times"
  group="branch"
  value="minutes"
  xLabel="Branch"
  yLabel="Minutes"
  [formatValue]="minutes"
/>`,
    react: `<BoxChart
  label="Delivery times, named"
  rows={times}
  group="branch"
  value="minutes"
  xLabel="Branch"
  yLabel="Minutes"
  formatValue={minutes}
/>`,
    vue: `<BoxChart
  label="Delivery times, named"
  :rows="times"
  group="branch"
  value="minutes"
  x-label="Branch"
  y-label="Minutes"
  :format-value="minutes"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-box-chart
  label="Open a branch"
  [rows]="times"
  group="branch"
  value="minutes"
  (rowSelect)="open($event)"
/>`,
    react: `<BoxChart
  label="Open a branch"
  rows={times}
  group="branch"
  value="minutes"
  onRowSelect={open}
/>`,
    vue: `<BoxChart
  label="Open a branch"
  :rows="times"
  group="branch"
  value="minutes"
  @row-select="open"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-box-chart
  label="Loading"
  [rows]="none"
  group="branch"
  value="minutes"
  loading
  [height]="160"
/>`,
    react: `<BoxChart
  label="Loading"
  rows={none}
  group="branch"
  value="minutes"
  loading
  height={160}
/>`,
    vue: `<BoxChart
  label="Loading"
  :rows="none"
  group="branch"
  value="minutes"
  loading
  :height="160"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-box-chart
  label="Nothing yet"
  [rows]="none"
  group="branch"
  value="minutes"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<BoxChart
  label="Nothing yet"
  rows={none}
  group="branch"
  value="minutes"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<BoxChart
  label="Nothing yet"
  :rows="none"
  group="branch"
  value="minutes"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-box-chart
  dir="rtl"
  label="أوقات التوصيل حسب الفرع"
  [rows]="timesArabic"
  group="branch"
  value="minutes"
  locale="ar-EG"
/>`,
    react: `<BoxChart
  dir="rtl"
  label="أوقات التوصيل حسب الفرع"
  rows={timesArabic}
  group="branch"
  value="minutes"
  locale="ar-EG"
/>`,
    vue: `<BoxChart
  dir="rtl"
  label="أوقات التوصيل حسب الفرع"
  :rows="timesArabic"
  group="branch"
  value="minutes"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'One list of values',
      use: 'Histogram',
      path: '/components/histogram-chart',
    },
    {
      need: 'One amount for each group',
      use: 'Bar chart',
      path: '/components/bar-chart',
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
      name: 'group',
      type: 'string',
      description: 'Required. The row field with the group.',
    },
    {
      name: 'value',
      type: 'string',
      description: 'Required. The row field with the number.',
    },
    {
      name: 'outliers',
      type: 'boolean',
      default: 'true',
      description: 'A ring for each value far from the rest.',
    },
    {
      name: 'highlight',
      type: 'string',
      description: 'The group to bring forward; the others turn grey.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the axis of groups, and the first table column.',
    },
    {
      name: 'yLabel',
      type: 'string',
      description: 'Names the axis of values.',
    },
    { name: 'yMin', type: 'number', description: 'Where the values start.' },
    { name: 'yMax', type: 'number', description: 'Where the values end.' },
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
