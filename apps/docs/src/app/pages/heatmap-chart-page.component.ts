import { Component, signal } from '@angular/core';
import { HeatmapChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-heatmap-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    HeatmapChartComponent,
  ],
  template: `
    <app-page
      title="Heatmap"
      lead="Where a number is high or low across two lists, such as days and hours. Five steps of one colour, light to dark, with the number in each cell where there is room. One button shows it as a table."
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
        title="Days and hours"
        description="The number is in each cell, so the colour only repeats it. Press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-heatmap-chart
          label="Orders by day and hour"
          [rows]="week"
          x="hour"
          y="day"
          value="orders"
        />
      </app-example>

      <app-example
        title="Without numbers"
        description="Defaults to off above 60 cells. The legend gives the range of each step."
        [code]="code2"
      >
        <ui-heatmap-chart
          label="Orders by day and hour, colour only"
          [rows]="week"
          x="hour"
          y="day"
          value="orders"
          [valueLabels]="false"
        />
      </app-example>

      <app-example
        title="Half a year"
        description="One cell a day, one column a week."
        [code]="code3"
      >
        <ui-heatmap-chart
          label="Orders each day, half a year"
          [rows]="year"
          x="week"
          y="day"
          value="orders"
          [height]="240"
          [formatX]="everyFourth"
        />
      </app-example>

      <app-example
        title="Branches and months"
        description="Your own words for the number."
        [code]="code4"
      >
        <ui-heatmap-chart
          label="Share of target by branch"
          [rows]="branches"
          x="month"
          y="branch"
          value="share"
          [formatValue]="percent"
          [height]="240"
        />
      </app-example>

      <app-example
        title="Your own steps"
        description="Where each step starts, when the limits mean something."
        [code]="code5"
      >
        <ui-heatmap-chart
          label="Orders, by limits"
          [rows]="week"
          x="hour"
          y="day"
          value="orders"
          [steps]="steps"
        />
      </app-example>

      <app-example
        title="Missing cells"
        description="An empty cell is missing, never zero."
        [code]="code6"
      >
        <ui-heatmap-chart
          label="Orders, with missing hours"
          [rows]="gaps"
          x="hour"
          y="day"
          value="orders"
        />
      </app-example>

      <app-example title="Named axes" [code]="code7">
        <ui-heatmap-chart
          label="Orders, with named axes"
          [rows]="week"
          x="hour"
          y="day"
          value="orders"
          xLabel="Hour"
          yLabel="Day"
          [height]="340"
        />
      </app-example>

      <app-example
        title="Open a cell"
        description="Click a cell, or press Enter on it, to use its row."
        [code]="code8"
      >
        <ui-heatmap-chart
          label="Orders, open an hour"
          [rows]="week"
          x="hour"
          y="day"
          value="orders"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code9"
      >
        <ui-heatmap-chart
          label="Orders, loading"
          [rows]="none"
          x="hour"
          y="day"
          value="orders"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code10"
      >
        <ui-heatmap-chart
          label="Orders, none yet"
          [rows]="none"
          x="hour"
          y="day"
          value="orders"
          emptyMessage="No orders yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="The first hour is on the right."
        [rtl]="true"
        [code]="code11"
      >
        <ui-heatmap-chart
          dir="rtl"
          label="الطلبات حسب اليوم والساعة"
          [rows]="weekArabic"
          x="hour"
          y="day"
          value="orders"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class HeatmapChartPageComponent {
  protected readonly usage = {
    angular: `import { HeatmapChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { HeatmapChart } from '@okaapi-ui/react/charts';`,
    vue: `import { HeatmapChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  private readonly days = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  protected readonly week = this.days.flatMap((day, d) =>
    [9, 11, 13, 15, 17, 19, 21].map((hour, h) => ({
      day,
      hour: hour + ':00',
      orders: Math.round(
        8 +
          22 * Math.exp(-((h - 4) ** 2) / 5) +
          (d > 4 ? 9 : 0) +
          ((d * 5 + h * 3) % 6),
      ),
    })),
  );
  protected readonly gaps = this.week.filter((_, i) => i % 11 !== 4);
  protected readonly year = Array.from({ length: 26 * 7 }, (_, i) => ({
    week: String(Math.floor(i / 7) + 1),
    day: this.days[i % 7],
    orders: Math.max(
      0,
      Math.round(
        14 + 10 * Math.sin(i / 20) + ((i * 17) % 13) - (i % 7 === 6 ? 12 : 0),
      ),
    ),
  }));
  protected readonly branches = [
    'Cairo',
    'Giza',
    'Alexandria',
    'Tanta',
  ].flatMap((branch, b) =>
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, m) => ({
      branch,
      month,
      share: ((b * 7 + m * 11) % 19) / 20,
    })),
  );
  protected readonly weekArabic = [
    'السبت',
    'الأحد',
    'الاثنين',
    'الثلاثاء',
    'الأربعاء',
  ].flatMap((day, d) =>
    ['٩', '١٢', '٣', '٦', '٩ م'].map((hour, h) => ({
      day,
      hour,
      orders: this.week[d * 7 + h].orders,
    })),
  );
  protected readonly steps = [0, 10, 20, 30];
  protected readonly none: object[] = [];
  protected readonly percent = (v: number) =>
    new Intl.NumberFormat('en', { style: 'percent' }).format(v);
  protected readonly everyFourth = (week: string) =>
    Number(week) % 4 === 1 ? week : '';
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    const { day, hour, orders } = row as {
      day: string;
      hour: string;
      orders: number;
    };
    this.picked.set(day + ' ' + hour + ': ' + orders + ' orders');
  }

  protected readonly code1 = {
    angular: `const week = [
  { day: 'Sat', hour: '9:00', orders: 12 },
  { day: 'Sat', hour: '11:00', orders: 18 },
];

<ui-heatmap-chart
  label="Orders by day and hour"
  [rows]="week"
  x="hour"
  y="day"
  value="orders"
/>`,
    react: `const week = [
  { day: 'Sat', hour: '9:00', orders: 12 },
  { day: 'Sat', hour: '11:00', orders: 18 },
];

<HeatmapChart
  label="Orders by day and hour"
  rows={week}
  x="hour"
  y="day"
  value="orders"
/>`,
    vue: `const week = [
  { day: 'Sat', hour: '9:00', orders: 12 },
  { day: 'Sat', hour: '11:00', orders: 18 },
];

<HeatmapChart
  label="Orders by day and hour"
  :rows="week"
  x="hour"
  y="day"
  value="orders"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-heatmap-chart
  label="Orders by day and hour, colour only"
  [rows]="week"
  x="hour"
  y="day"
  value="orders"
  [valueLabels]="false"
/>`,
    react: `<HeatmapChart
  label="Orders by day and hour, colour only"
  rows={week}
  x="hour"
  y="day"
  value="orders"
  valueLabels={false}
/>`,
    vue: `<HeatmapChart
  label="Orders by day and hour, colour only"
  :rows="week"
  x="hour"
  y="day"
  value="orders"
  :value-labels="false"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-heatmap-chart
  label="Orders each day, half a year"
  [rows]="year"
  x="week"
  y="day"
  value="orders"
  [height]="240"
  [formatX]="everyFourth"
/>`,
    react: `<HeatmapChart
  label="Orders each day, half a year"
  rows={year}
  x="week"
  y="day"
  value="orders"
  height={240}
  formatX={everyFourth}
/>`,
    vue: `<HeatmapChart
  label="Orders each day, half a year"
  :rows="year"
  x="week"
  y="day"
  value="orders"
  :height="240"
  :format-x="everyFourth"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-heatmap-chart
  label="Share of target by branch"
  [rows]="branches"
  x="month"
  y="branch"
  value="share"
  [formatValue]="percent"
  [height]="240"
/>`,
    react: `<HeatmapChart
  label="Share of target by branch"
  rows={branches}
  x="month"
  y="branch"
  value="share"
  formatValue={percent}
  height={240}
/>`,
    vue: `<HeatmapChart
  label="Share of target by branch"
  :rows="branches"
  x="month"
  y="branch"
  value="share"
  :format-value="percent"
  :height="240"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-heatmap-chart
  label="Orders, by limits"
  [rows]="week"
  x="hour"
  y="day"
  value="orders"
  [steps]="steps"
/>`,
    react: `<HeatmapChart
  label="Orders, by limits"
  rows={week}
  x="hour"
  y="day"
  value="orders"
  steps={steps}
/>`,
    vue: `<HeatmapChart
  label="Orders, by limits"
  :rows="week"
  x="hour"
  y="day"
  value="orders"
  :steps="steps"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-heatmap-chart
  label="Orders, with missing hours"
  [rows]="gaps"
  x="hour"
  y="day"
  value="orders"
/>`,
    react: `<HeatmapChart
  label="Orders, with missing hours"
  rows={gaps}
  x="hour"
  y="day"
  value="orders"
/>`,
    vue: `<HeatmapChart
  label="Orders, with missing hours"
  :rows="gaps"
  x="hour"
  y="day"
  value="orders"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-heatmap-chart
  label="Orders, with named axes"
  [rows]="week"
  x="hour"
  y="day"
  value="orders"
  xLabel="Hour"
  yLabel="Day"
  [height]="340"
/>`,
    react: `<HeatmapChart
  label="Orders, with named axes"
  rows={week}
  x="hour"
  y="day"
  value="orders"
  xLabel="Hour"
  yLabel="Day"
  height={340}
/>`,
    vue: `<HeatmapChart
  label="Orders, with named axes"
  :rows="week"
  x="hour"
  y="day"
  value="orders"
  x-label="Hour"
  y-label="Day"
  :height="340"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-heatmap-chart
  label="Orders, open an hour"
  [rows]="week"
  x="hour"
  y="day"
  value="orders"
  (rowSelect)="open($event)"
/>`,
    react: `<HeatmapChart
  label="Orders, open an hour"
  rows={week}
  x="hour"
  y="day"
  value="orders"
  onRowSelect={open}
/>`,
    vue: `<HeatmapChart
  label="Orders, open an hour"
  :rows="week"
  x="hour"
  y="day"
  value="orders"
  @row-select="open"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-heatmap-chart
  label="Orders, loading"
  [rows]="none"
  x="hour"
  y="day"
  value="orders"
  loading
  [height]="160"
/>`,
    react: `<HeatmapChart
  label="Orders, loading"
  rows={none}
  x="hour"
  y="day"
  value="orders"
  loading
  height={160}
/>`,
    vue: `<HeatmapChart
  label="Orders, loading"
  :rows="none"
  x="hour"
  y="day"
  value="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-heatmap-chart
  label="Orders, none yet"
  [rows]="none"
  x="hour"
  y="day"
  value="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<HeatmapChart
  label="Orders, none yet"
  rows={none}
  x="hour"
  y="day"
  value="orders"
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<HeatmapChart
  label="Orders, none yet"
  :rows="none"
  x="hour"
  y="day"
  value="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-heatmap-chart
  dir="rtl"
  label="الطلبات حسب اليوم والساعة"
  [rows]="weekArabic"
  x="hour"
  y="day"
  value="orders"
  locale="ar-EG"
/>`,
    react: `<HeatmapChart
  dir="rtl"
  label="الطلبات حسب اليوم والساعة"
  rows={weekArabic}
  x="hour"
  y="day"
  value="orders"
  locale="ar-EG"
/>`,
    vue: `<HeatmapChart
  dir="rtl"
  label="الطلبات حسب اليوم والساعة"
  :rows="weekArabic"
  x="hour"
  y="day"
  value="orders"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Exact values to read and sort',
      use: 'Data table',
      path: '/components/data-table',
    },
    {
      need: 'One list of amounts',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    { need: 'A day to choose', use: 'Calendar', path: '/components/calendar' },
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
      description: 'Required. The row field with the column of a cell.',
    },
    {
      name: 'y',
      type: 'string',
      description: 'Required. The row field with its line.',
    },
    {
      name: 'value',
      type: 'string',
      description: 'Required. The row field with its number.',
    },
    {
      name: 'valueLabels',
      type: 'boolean',
      description:
        'Writes the number in each cell. Defaults to on for up to 60 cells.',
    },
    {
      name: 'steps',
      type: 'number[]',
      description:
        'Where each step starts, up to five. Defaults to five equal steps.',
    },
    {
      name: 'xOrder',
      type: 'string[]',
      description:
        'The order of the columns. Defaults to the order they come in.',
    },
    {
      name: 'yOrder',
      type: 'string[]',
      description: 'The order of the lines.',
    },
    { name: 'xLabel', type: 'string', description: 'Names the bottom axis.' },
    { name: 'yLabel', type: 'string', description: 'Names the side axis.' },
    {
      name: 'formatX',
      type: '(x: string) => string',
      description: 'Writes a column.',
    },
    {
      name: 'formatY',
      type: '(y: string) => string',
      description: 'Writes a line.',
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
