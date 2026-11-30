import { Component, signal } from '@angular/core';
import { HistogramChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-histogram-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    HistogramChartComponent,
  ],
  template: `
    <app-page
      title="Histogram"
      lead="How many values fall in each range: delivery times, order sizes, ages. The ranges have round edges, and one button shows them as a table."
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
        title="Ranges"
        description="One row per value; the chart counts them. Press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-histogram-chart
          label="Delivery times"
          [rows]="times"
          value="minutes"
        />
      </app-example>

      <app-example
        title="The middle"
        description="Half of the values are on each side."
        [code]="code2"
      >
        <ui-histogram-chart
          label="Delivery times, with the median"
          [rows]="times"
          value="minutes"
          [median]="true"
        />
      </app-example>

      <app-example
        title="More bars"
        description="About how many; the edges stay round."
        [code]="code3"
      >
        <ui-histogram-chart
          label="Delivery times, in detail"
          [rows]="times"
          value="minutes"
          [bins]="20"
        />
      </app-example>

      <app-example title="Fewer bars" [code]="code4">
        <ui-histogram-chart
          label="Delivery times, in short"
          [rows]="times"
          value="minutes"
          [bins]="4"
        />
      </app-example>

      <app-example
        title="A limit"
        description="A named line across the ranges."
        [code]="code5"
      >
        <ui-histogram-chart
          label="Delivery times and the promise"
          [rows]="times"
          value="minutes"
          [references]="promise"
        />
      </app-example>

      <app-example title="Named axes and formats" [code]="code6">
        <ui-histogram-chart
          label="Delivery times, named"
          [rows]="times"
          value="minutes"
          xLabel="Minutes"
          yLabel="Deliveries"
          [formatValue]="minutes"
        />
      </app-example>

      <app-example
        title="Open a range"
        description="Click a bar, or press Enter on it. The row has from, to and count."
        [code]="code7"
      >
        <ui-histogram-chart
          label="Open a range"
          [rows]="times"
          value="minutes"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code8"
      >
        <ui-histogram-chart
          label="Loading"
          [rows]="none"
          value="minutes"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code9"
      >
        <ui-histogram-chart
          label="Nothing yet"
          [rows]="none"
          value="minutes"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Low numbers are on the right."
        [rtl]="true"
        [code]="code10"
      >
        <ui-histogram-chart
          dir="rtl"
          label="أوقات التوصيل"
          [rows]="timesArabic"
          value="minutes"
          locale="ar-EG"
          [median]="true"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class HistogramChartPageComponent {
  protected readonly usage = {
    angular: `import { HistogramChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { HistogramChart } from '@okaapi-ui/react/charts';`,
    vue: `import { HistogramChart } from '@okaapi-ui/vue/charts';`,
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
  protected readonly promise = [{ value: 45, label: 'Promised' }];
  protected readonly minutes = (v: number) => v + ' min';
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { count: number }).count + ' deliveries');
  }

  protected readonly code1 = {
    angular: `const times = [{ minutes: 24 }, { minutes: 31 }, { minutes: 26 }];

<ui-histogram-chart label="Delivery times" [rows]="times" value="minutes" />`,
    react: `const times = [{ minutes: 24 }, { minutes: 31 }, { minutes: 26 }];

<HistogramChart label="Delivery times" rows={times} value="minutes" />`,
    vue: `const times = [{ minutes: 24 }, { minutes: 31 }, { minutes: 26 }];

<HistogramChart label="Delivery times" :rows="times" value="minutes" />`,
  };

  protected readonly code2 = {
    angular: `<ui-histogram-chart
  label="Delivery times, with the median"
  [rows]="times"
  value="minutes"
  [median]="true"
/>`,
    react: `<HistogramChart
  label="Delivery times, with the median"
  rows={times}
  value="minutes"
  median={true}
/>`,
    vue: `<HistogramChart
  label="Delivery times, with the median"
  :rows="times"
  value="minutes"
  :median="true"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-histogram-chart
  label="Delivery times, in detail"
  [rows]="times"
  value="minutes"
  [bins]="20"
/>`,
    react: `<HistogramChart
  label="Delivery times, in detail"
  rows={times}
  value="minutes"
  bins={20}
/>`,
    vue: `<HistogramChart
  label="Delivery times, in detail"
  :rows="times"
  value="minutes"
  :bins="20"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-histogram-chart
  label="Delivery times, in short"
  [rows]="times"
  value="minutes"
  [bins]="4"
/>`,
    react: `<HistogramChart
  label="Delivery times, in short"
  rows={times}
  value="minutes"
  bins={4}
/>`,
    vue: `<HistogramChart
  label="Delivery times, in short"
  :rows="times"
  value="minutes"
  :bins="4"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-histogram-chart
  label="Delivery times and the promise"
  [rows]="times"
  value="minutes"
  [references]="promise"
/>`,
    react: `<HistogramChart
  label="Delivery times and the promise"
  rows={times}
  value="minutes"
  references={promise}
/>`,
    vue: `<HistogramChart
  label="Delivery times and the promise"
  :rows="times"
  value="minutes"
  :references="promise"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-histogram-chart
  label="Delivery times, named"
  [rows]="times"
  value="minutes"
  xLabel="Minutes"
  yLabel="Deliveries"
  [formatValue]="minutes"
/>`,
    react: `<HistogramChart
  label="Delivery times, named"
  rows={times}
  value="minutes"
  xLabel="Minutes"
  yLabel="Deliveries"
  formatValue={minutes}
/>`,
    vue: `<HistogramChart
  label="Delivery times, named"
  :rows="times"
  value="minutes"
  x-label="Minutes"
  y-label="Deliveries"
  :format-value="minutes"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-histogram-chart
  label="Open a range"
  [rows]="times"
  value="minutes"
  (rowSelect)="open($event)"
/>`,
    react: `<HistogramChart
  label="Open a range"
  rows={times}
  value="minutes"
  onRowSelect={open}
/>`,
    vue: `<HistogramChart
  label="Open a range"
  :rows="times"
  value="minutes"
  @row-select="open"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-histogram-chart
  label="Loading"
  [rows]="none"
  value="minutes"
  loading
  [height]="160"
/>`,
    react: `<HistogramChart
  label="Loading"
  rows={none}
  value="minutes"
  loading
  height={160}
/>`,
    vue: `<HistogramChart
  label="Loading"
  :rows="none"
  value="minutes"
  loading
  :height="160"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-histogram-chart
  label="Nothing yet"
  [rows]="none"
  value="minutes"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<HistogramChart
  label="Nothing yet"
  rows={none}
  value="minutes"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<HistogramChart
  label="Nothing yet"
  :rows="none"
  value="minutes"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-histogram-chart
  dir="rtl"
  label="أوقات التوصيل"
  [rows]="timesArabic"
  value="minutes"
  locale="ar-EG"
  [median]="true"
/>`,
    react: `<HistogramChart
  dir="rtl"
  label="أوقات التوصيل"
  rows={timesArabic}
  value="minutes"
  locale="ar-EG"
  median={true}
/>`,
    vue: `<HistogramChart
  dir="rtl"
  label="أوقات التوصيل"
  :rows="timesArabic"
  value="minutes"
  locale="ar-EG"
  :median="true"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'To compare groups',
      use: 'Box plot',
      path: '/components/box-chart',
    },
    {
      need: 'Amounts with names',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'Two numbers that go together',
      use: 'Scatter chart',
      path: '/components/scatter-chart',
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
      name: 'value',
      type: 'string',
      description: 'Required. The row field with the number to count.',
    },
    {
      name: 'bins',
      type: 'number',
      description:
        'About how many bars. Defaults to a number that suits the data.',
    },
    {
      name: 'median',
      type: 'boolean',
      default: 'false',
      description: 'Marks the middle value.',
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
      description: 'Names the axis of ranges, and the first table column.',
    },
    {
      name: 'yLabel',
      type: 'string',
      description: 'Names the axis of counts. Defaults to Count in the table.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a number on the axis of ranges.',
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
