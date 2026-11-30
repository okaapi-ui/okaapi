import { Component, signal } from '@angular/core';
import {
  RadarChartComponent,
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
  selector: 'app-radar-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    RadarChartComponent,
  ],
  template: `
    <app-page
      title="Radar chart"
      lead="Several measures of one thing, or of two or three, around a circle. For the shape, not for exact values: bars compare better. Lines differ by dash as well as colour, and one button shows the numbers as a table."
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
        title="One shape"
        description="Press Tab and use the arrow keys to read each measure."
        [code]="code1"
      >
        <ui-radar-chart
          label="Cairo branch"
          [rows]="skills"
          x="skill"
          [series]="one"
          [height]="320"
          [max]="100"
        />
      </app-example>

      <app-example
        title="Two shapes"
        description="The second is dashed."
        [code]="code2"
      >
        <ui-radar-chart
          label="Cairo and Giza"
          [rows]="skills"
          x="skill"
          [series]="two"
          [height]="320"
          [max]="100"
        />
      </app-example>

      <app-example
        title="Three shapes"
        description="Three at most: more hide each other."
        [code]="code3"
      >
        <ui-radar-chart
          label="Three branches"
          [rows]="skills"
          x="skill"
          [series]="three"
          [height]="320"
          [max]="100"
          [filled]="false"
        />
      </app-example>

      <app-example title="Lines only" [code]="code4">
        <ui-radar-chart
          label="Cairo and Giza, lines only"
          [rows]="skills"
          x="skill"
          [series]="two"
          [height]="320"
          [max]="100"
          [filled]="false"
        />
      </app-example>

      <app-example
        title="One against the rest"
        description="highlight takes the key of the series."
        [code]="code5"
      >
        <ui-radar-chart
          label="Giza among the rest"
          [rows]="skills"
          x="skill"
          [series]="three"
          [height]="320"
          [max]="100"
          highlight="giza"
        />
      </app-example>

      <app-example
        title="Shapes that switch on and off"
        description="The names become buttons."
        [code]="code6"
      >
        <ui-radar-chart
          label="Pick the branches"
          [rows]="skills"
          x="skill"
          [series]="three"
          [height]="320"
          [max]="100"
          toggle
        />
      </app-example>

      <app-example
        title="Your own rings"
        description="How many rings, and where the rim is."
        [code]="code7"
      >
        <ui-radar-chart
          label="Cairo branch, two rings"
          [rows]="skills"
          x="skill"
          [series]="one"
          [height]="320"
          [max]="100"
          [levels]="2"
        />
      </app-example>

      <app-example
        title="Open a value"
        description="Click a point, or press Enter on it, to use its row."
        [code]="code8"
      >
        <ui-radar-chart
          label="Cairo branch, open a measure"
          [rows]="skills"
          x="skill"
          [series]="one"
          [height]="320"
          [max]="100"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code9"
      >
        <ui-radar-chart
          label="Loading"
          [rows]="none"
          x="skill"
          [series]="one"
          [height]="160"
          loading
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code10"
      >
        <ui-radar-chart
          label="Nothing yet"
          [rows]="none"
          x="skill"
          [series]="one"
          [height]="160"
          emptyMessage="Nothing to show yet"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Runs the other way round, with Arabic digits."
        [rtl]="true"
        [code]="code11"
      >
        <ui-radar-chart
          dir="rtl"
          label="القاهرة والجيزة"
          [rows]="skillsArabic"
          x="skill"
          [series]="twoArabic"
          [height]="320"
          [max]="100"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class RadarChartPageComponent {
  protected readonly usage = {
    angular: `import { RadarChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { RadarChart } from '@okaapi-ui/react/charts';`,
    vue: `import { RadarChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly skills = [
    { skill: 'Speed', cairo: 82, giza: 64, tanta: 48 },
    { skill: 'Price', cairo: 60, giza: 78, tanta: 85 },
    { skill: 'Choice', cairo: 74, giza: 58, tanta: 52 },
    { skill: 'Service', cairo: 88, giza: 70, tanta: 66 },
    { skill: 'Packing', cairo: 69, giza: 73, tanta: 60 },
    { skill: 'Return', cairo: 55, giza: 62, tanta: 71 },
  ];
  protected readonly skillsArabic = [
    'السرعة',
    'السعر',
    'التنوع',
    'الخدمة',
    'التغليف',
    'الإرجاع',
  ].map((skill, i) => ({ ...this.skills[i], skill }));
  protected readonly one: ChartSeries[] = [{ key: 'cairo', label: 'Cairo' }];
  protected readonly two: ChartSeries[] = [
    ...this.one,
    { key: 'giza', label: 'Giza' },
  ];
  protected readonly three: ChartSeries[] = [
    ...this.two,
    { key: 'tanta', label: 'Tanta' },
  ];
  protected readonly twoArabic: ChartSeries[] = [
    { key: 'cairo', label: 'القاهرة' },
    { key: 'giza', label: 'الجيزة' },
  ];
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { skill: string }).skill);
  }

  protected readonly code1 = {
    angular: `const skills = [
  { skill: 'Speed', cairo: 82 },
  { skill: 'Price', cairo: 60 },
  { skill: 'Choice', cairo: 74 },
];
const one = [{ key: 'cairo', label: 'Cairo' }];

<ui-radar-chart
  label="Cairo branch"
  [rows]="skills"
  x="skill"
  [series]="one"
  [height]="320"
  [max]="100"
/>`,
    react: `const skills = [
  { skill: 'Speed', cairo: 82 },
  { skill: 'Price', cairo: 60 },
  { skill: 'Choice', cairo: 74 },
];
const one = [{ key: 'cairo', label: 'Cairo' }];

<RadarChart
  label="Cairo branch"
  rows={skills}
  x="skill"
  series={one}
  height={320}
  max={100}
/>`,
    vue: `const skills = [
  { skill: 'Speed', cairo: 82 },
  { skill: 'Price', cairo: 60 },
  { skill: 'Choice', cairo: 74 },
];
const one = [{ key: 'cairo', label: 'Cairo' }];

<RadarChart
  label="Cairo branch"
  :rows="skills"
  x="skill"
  :series="one"
  :height="320"
  :max="100"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-radar-chart
  label="Cairo and Giza"
  [rows]="skills"
  x="skill"
  [series]="two"
  [height]="320"
  [max]="100"
/>`,
    react: `<RadarChart
  label="Cairo and Giza"
  rows={skills}
  x="skill"
  series={two}
  height={320}
  max={100}
/>`,
    vue: `<RadarChart
  label="Cairo and Giza"
  :rows="skills"
  x="skill"
  :series="two"
  :height="320"
  :max="100"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-radar-chart
  label="Three branches"
  [rows]="skills"
  x="skill"
  [series]="three"
  [height]="320"
  [max]="100"
  [filled]="false"
/>`,
    react: `<RadarChart
  label="Three branches"
  rows={skills}
  x="skill"
  series={three}
  height={320}
  max={100}
  filled={false}
/>`,
    vue: `<RadarChart
  label="Three branches"
  :rows="skills"
  x="skill"
  :series="three"
  :height="320"
  :max="100"
  :filled="false"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-radar-chart
  label="Cairo and Giza, lines only"
  [rows]="skills"
  x="skill"
  [series]="two"
  [height]="320"
  [max]="100"
  [filled]="false"
/>`,
    react: `<RadarChart
  label="Cairo and Giza, lines only"
  rows={skills}
  x="skill"
  series={two}
  height={320}
  max={100}
  filled={false}
/>`,
    vue: `<RadarChart
  label="Cairo and Giza, lines only"
  :rows="skills"
  x="skill"
  :series="two"
  :height="320"
  :max="100"
  :filled="false"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-radar-chart
  label="Giza among the rest"
  [rows]="skills"
  x="skill"
  [series]="three"
  [height]="320"
  [max]="100"
  highlight="giza"
/>`,
    react: `<RadarChart
  label="Giza among the rest"
  rows={skills}
  x="skill"
  series={three}
  height={320}
  max={100}
  highlight="giza"
/>`,
    vue: `<RadarChart
  label="Giza among the rest"
  :rows="skills"
  x="skill"
  :series="three"
  :height="320"
  :max="100"
  highlight="giza"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-radar-chart
  label="Pick the branches"
  [rows]="skills"
  x="skill"
  [series]="three"
  [height]="320"
  [max]="100"
  toggle
/>`,
    react: `<RadarChart
  label="Pick the branches"
  rows={skills}
  x="skill"
  series={three}
  height={320}
  max={100}
  toggle
/>`,
    vue: `<RadarChart
  label="Pick the branches"
  :rows="skills"
  x="skill"
  :series="three"
  :height="320"
  :max="100"
  toggle
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-radar-chart
  label="Cairo branch, two rings"
  [rows]="skills"
  x="skill"
  [series]="one"
  [height]="320"
  [max]="100"
  [levels]="2"
/>`,
    react: `<RadarChart
  label="Cairo branch, two rings"
  rows={skills}
  x="skill"
  series={one}
  height={320}
  max={100}
  levels={2}
/>`,
    vue: `<RadarChart
  label="Cairo branch, two rings"
  :rows="skills"
  x="skill"
  :series="one"
  :height="320"
  :max="100"
  :levels="2"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-radar-chart
  label="Cairo branch, open a measure"
  [rows]="skills"
  x="skill"
  [series]="one"
  [height]="320"
  [max]="100"
  (rowSelect)="open($event)"
/>`,
    react: `<RadarChart
  label="Cairo branch, open a measure"
  rows={skills}
  x="skill"
  series={one}
  height={320}
  max={100}
  onRowSelect={open}
/>`,
    vue: `<RadarChart
  label="Cairo branch, open a measure"
  :rows="skills"
  x="skill"
  :series="one"
  :height="320"
  :max="100"
  @row-select="open"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-radar-chart
  label="Loading"
  [rows]="none"
  x="skill"
  [series]="one"
  [height]="160"
  loading
/>`,
    react: `<RadarChart
  label="Loading"
  rows={none}
  x="skill"
  series={one}
  height={160}
  loading
/>`,
    vue: `<RadarChart
  label="Loading"
  :rows="none"
  x="skill"
  :series="one"
  :height="160"
  loading
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-radar-chart
  label="Nothing yet"
  [rows]="none"
  x="skill"
  [series]="one"
  [height]="160"
  emptyMessage="Nothing to show yet"
/>`,
    react: `<RadarChart
  label="Nothing yet"
  rows={none}
  x="skill"
  series={one}
  height={160}
  emptyMessage="Nothing to show yet"
/>`,
    vue: `<RadarChart
  label="Nothing yet"
  :rows="none"
  x="skill"
  :series="one"
  :height="160"
  empty-message="Nothing to show yet"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-radar-chart
  dir="rtl"
  label="القاهرة والجيزة"
  [rows]="skillsArabic"
  x="skill"
  [series]="twoArabic"
  [height]="320"
  [max]="100"
  locale="ar-EG"
/>`,
    react: `<RadarChart
  dir="rtl"
  label="القاهرة والجيزة"
  rows={skillsArabic}
  x="skill"
  series={twoArabic}
  height={320}
  max={100}
  locale="ar-EG"
/>`,
    vue: `<RadarChart
  dir="rtl"
  label="القاهرة والجيزة"
  :rows="skillsArabic"
  x="skill"
  :series="twoArabic"
  :height="320"
  :max="100"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'To compare the values exactly',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'How two numbers go together',
      use: 'Scatter chart',
      path: '/components/scatter-chart',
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
      description: 'Required. The row field with the measure.',
    },
    {
      name: 'series',
      type: 'ChartSeries[]',
      description: 'Required. The shapes: key, label, and optionally color.',
    },
    {
      name: 'max',
      type: 'number',
      description: 'The value at the rim. Defaults to the highest, rounded up.',
    },
    {
      name: 'levels',
      type: 'number',
      default: '4',
      description: 'How many rings.',
    },
    {
      name: 'filled',
      type: 'boolean',
      default: 'true',
      description: 'A soft fill inside each shape.',
    },
    {
      name: 'highlight',
      type: 'string',
      description:
        'The key of the shape to bring forward; the others turn grey.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the first column of the table.',
    },
    {
      name: 'formatX',
      type: '(x) => string',
      description: 'Writes a measure.',
    },
    {
      name: 'formatY',
      type: '(y: number) => string',
      description: 'Writes a value.',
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
