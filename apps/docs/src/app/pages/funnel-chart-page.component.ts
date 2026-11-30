import { Component, signal } from '@angular/core';
import { FunnelChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-funnel-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    FunnelChartComponent,
  ],
  template: `
    <app-page
      title="Funnel chart"
      lead="How many are left after each step: visits, baskets, orders. Every step says its number and its share of the first, so the width only repeats it. One button shows it as a table."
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
        title="Steps"
        description="In the order they happen. Press Tab and use the arrow keys to read each one."
        [code]="code1"
      >
        <ui-funnel-chart
          label="From visit to order"
          [rows]="visits"
          name="step"
          value="people"
        />
      </app-example>

      <app-example
        title="One step against the rest"
        description="highlight takes its name."
        [code]="code2"
      >
        <ui-funnel-chart
          label="Where people stop"
          [rows]="visits"
          name="step"
          value="people"
          highlight="Baskets"
        />
      </app-example>

      <app-example
        title="Few steps"
        description="A steep drop stays readable: the numbers are beside it."
        [code]="code3"
      >
        <ui-funnel-chart
          label="Hiring"
          [rows]="hiring"
          name="step"
          value="people"
          [height]="200"
        />
      </app-example>

      <app-example title="Your own formats" [code]="code4">
        <ui-funnel-chart
          label="From visit to order, short"
          [rows]="visits"
          name="step"
          value="people"
          [formatValue]="compact"
          nameLabel="Step"
          valueLabel="People"
        />
      </app-example>

      <app-example
        title="Open a step"
        description="Click a step, or press Enter on it, to use its row."
        [code]="code5"
      >
        <ui-funnel-chart
          label="Open a step"
          [rows]="visits"
          name="step"
          value="people"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code6"
      >
        <ui-funnel-chart
          label="Loading"
          [rows]="none"
          name="step"
          value="people"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code7"
      >
        <ui-funnel-chart
          label="Nothing yet"
          [rows]="none"
          name="step"
          value="people"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="The names are on the right, the numbers on the left."
        [rtl]="true"
        [code]="code8"
      >
        <ui-funnel-chart
          dir="rtl"
          label="من الزيارة إلى الطلب"
          [rows]="visitsArabic"
          name="step"
          value="people"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class FunnelChartPageComponent {
  protected readonly usage = {
    angular: `import { FunnelChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { FunnelChart } from '@okaapi-ui/react/charts';`,
    vue: `import { FunnelChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly visits = [
    { step: 'Visits', people: 4200 },
    { step: 'Product pages', people: 2650 },
    { step: 'Baskets', people: 980 },
    { step: 'Checkouts', people: 610 },
    { step: 'Orders', people: 420 },
  ];
  protected readonly visitsArabic = [
    'الزيارات',
    'صفحات المنتجات',
    'السلات',
    'الدفع',
    'الطلبات',
  ].map((step, i) => ({ ...this.visits[i], step }));
  protected readonly hiring = [
    { step: 'Applied', people: 160 },
    { step: 'Interview', people: 40 },
    { step: 'Offer', people: 6 },
  ];
  protected readonly compact = (v: number) =>
    new Intl.NumberFormat('en', { notation: 'compact' }).format(v);
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { step: string }).step);
  }

  protected readonly code1 = {
    angular: `const visits = [
  { step: 'Visits', people: 4200 },
  { step: 'Baskets', people: 980 },
  { step: 'Orders', people: 420 },
];

<ui-funnel-chart
  label="From visit to order"
  [rows]="visits"
  name="step"
  value="people"
/>`,
    react: `const visits = [
  { step: 'Visits', people: 4200 },
  { step: 'Baskets', people: 980 },
  { step: 'Orders', people: 420 },
];

<FunnelChart
  label="From visit to order"
  rows={visits}
  name="step"
  value="people"
/>`,
    vue: `const visits = [
  { step: 'Visits', people: 4200 },
  { step: 'Baskets', people: 980 },
  { step: 'Orders', people: 420 },
];

<FunnelChart
  label="From visit to order"
  :rows="visits"
  name="step"
  value="people"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-funnel-chart
  label="Where people stop"
  [rows]="visits"
  name="step"
  value="people"
  highlight="Baskets"
/>`,
    react: `<FunnelChart
  label="Where people stop"
  rows={visits}
  name="step"
  value="people"
  highlight="Baskets"
/>`,
    vue: `<FunnelChart
  label="Where people stop"
  :rows="visits"
  name="step"
  value="people"
  highlight="Baskets"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-funnel-chart
  label="Hiring"
  [rows]="hiring"
  name="step"
  value="people"
  [height]="200"
/>`,
    react: `<FunnelChart
  label="Hiring"
  rows={hiring}
  name="step"
  value="people"
  height={200}
/>`,
    vue: `<FunnelChart
  label="Hiring"
  :rows="hiring"
  name="step"
  value="people"
  :height="200"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-funnel-chart
  label="From visit to order, short"
  [rows]="visits"
  name="step"
  value="people"
  [formatValue]="compact"
  nameLabel="Step"
  valueLabel="People"
/>`,
    react: `<FunnelChart
  label="From visit to order, short"
  rows={visits}
  name="step"
  value="people"
  formatValue={compact}
  nameLabel="Step"
  valueLabel="People"
/>`,
    vue: `<FunnelChart
  label="From visit to order, short"
  :rows="visits"
  name="step"
  value="people"
  :format-value="compact"
  name-label="Step"
  value-label="People"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-funnel-chart
  label="Open a step"
  [rows]="visits"
  name="step"
  value="people"
  (rowSelect)="open($event)"
/>`,
    react: `<FunnelChart
  label="Open a step"
  rows={visits}
  name="step"
  value="people"
  onRowSelect={open}
/>`,
    vue: `<FunnelChart
  label="Open a step"
  :rows="visits"
  name="step"
  value="people"
  @row-select="open"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-funnel-chart
  label="Loading"
  [rows]="none"
  name="step"
  value="people"
  loading
  [height]="160"
/>`,
    react: `<FunnelChart
  label="Loading"
  rows={none}
  name="step"
  value="people"
  loading
  height={160}
/>`,
    vue: `<FunnelChart
  label="Loading"
  :rows="none"
  name="step"
  value="people"
  loading
  :height="160"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-funnel-chart
  label="Nothing yet"
  [rows]="none"
  name="step"
  value="people"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<FunnelChart
  label="Nothing yet"
  rows={none}
  name="step"
  value="people"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<FunnelChart
  label="Nothing yet"
  :rows="none"
  name="step"
  value="people"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-funnel-chart
  dir="rtl"
  label="من الزيارة إلى الطلب"
  [rows]="visitsArabic"
  name="step"
  value="people"
  locale="ar-EG"
/>`,
    react: `<FunnelChart
  dir="rtl"
  label="من الزيارة إلى الطلب"
  rows={visitsArabic}
  name="step"
  value="people"
  locale="ar-EG"
/>`,
    vue: `<FunnelChart
  dir="rtl"
  label="من الزيارة إلى الطلب"
  :rows="visitsArabic"
  name="step"
  value="people"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Amounts that are not steps',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'Steps the reader goes through',
      use: 'Stepper',
      path: '/components/stepper',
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
      description: 'Required. The row field with its number.',
    },
    {
      name: 'highlight',
      type: 'string',
      description:
        'The name of the step to bring forward; the others turn grey.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a number.',
    },
    {
      name: 'nameLabel',
      type: 'string',
      description: 'Names the first column of the table.',
    },
    {
      name: 'valueLabel',
      type: 'string',
      description: 'Names the second. Defaults to Value.',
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
