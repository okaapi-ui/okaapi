import { Component, signal } from '@angular/core';
import { TreemapChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-treemap-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    TreemapChartComponent,
  ],
  template: `
    <app-page
      title="Treemap"
      lead="Parts of a whole as areas, in groups: for many parts, where a pie has too few slices. The names are on the tiles where they fit; the tooltip and the table have them all."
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
        description="Up to four groups keep their own colour. Press Tab and use the arrow keys."
        [code]="code1"
      >
        <ui-treemap-chart
          label="Orders by city"
          [rows]="cities"
          name="city"
          value="orders"
          group="region"
          [height]="320"
        />
      </app-example>

      <app-example
        title="One group"
        description="Without groups, one colour."
        [code]="code2"
      >
        <ui-treemap-chart
          label="Orders by city, plain"
          [rows]="cities"
          name="city"
          value="orders"
          [height]="320"
        />
      </app-example>

      <app-example
        title="One group against the rest"
        description="highlight takes its name."
        [code]="code3"
      >
        <ui-treemap-chart
          label="Orders on the coast"
          [rows]="cities"
          name="city"
          value="orders"
          group="region"
          highlight="Coast"
          [height]="320"
        />
      </app-example>

      <app-example
        title="Groups that switch on and off"
        description="The names become buttons; the rest fills the room."
        [code]="code4"
      >
        <ui-treemap-chart
          label="Pick the regions"
          [rows]="cities"
          name="city"
          value="orders"
          group="region"
          toggle
          [height]="320"
        />
      </app-example>

      <app-example title="Your own formats" [code]="code5">
        <ui-treemap-chart
          label="Sales by city"
          [rows]="cities"
          name="city"
          value="orders"
          group="region"
          [formatValue]="money"
          nameLabel="City"
          groupLabel="Region"
          valueLabel="Sales"
          [height]="320"
        />
      </app-example>

      <app-example
        title="Open a tile"
        description="Click a tile, or press Enter on it, to use its row."
        [code]="code6"
      >
        <ui-treemap-chart
          label="Open a city"
          [rows]="cities"
          name="city"
          value="orders"
          group="region"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code7"
      >
        <ui-treemap-chart
          label="Loading"
          [rows]="none"
          name="city"
          value="orders"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code8"
      >
        <ui-treemap-chart
          label="Nothing yet"
          [rows]="none"
          name="city"
          value="orders"
          emptyMessage="Nothing to show yet"
          [height]="160"
        />
      </app-example>

      <app-example title="In Arabic" [rtl]="true" [code]="code9">
        <ui-treemap-chart
          dir="rtl"
          label="الطلبات حسب المدينة"
          [rows]="citiesArabic"
          name="city"
          value="orders"
          group="region"
          locale="ar-EG"
          [height]="320"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class TreemapChartPageComponent {
  protected readonly usage = {
    angular: `import { TreemapChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { TreemapChart } from '@okaapi-ui/react/charts';`,
    vue: `import { TreemapChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly cities = [
    { city: 'Cairo', region: 'Greater Cairo', orders: 412 },
    { city: 'Giza', region: 'Greater Cairo', orders: 188 },
    { city: 'Alexandria', region: 'Coast', orders: 236 },
    { city: 'Port Said', region: 'Coast', orders: 64 },
    { city: 'Damietta', region: 'Coast', orders: 48 },
    { city: 'Mansoura', region: 'Delta', orders: 124 },
    { city: 'Tanta', region: 'Delta', orders: 92 },
    { city: 'Zagazig', region: 'Delta', orders: 71 },
    { city: 'Aswan', region: 'Upper Egypt', orders: 51 },
    { city: 'Luxor', region: 'Upper Egypt', orders: 44 },
    { city: 'Minya', region: 'Upper Egypt', orders: 38 },
  ];
  protected readonly citiesArabic = [
    { city: 'القاهرة', region: 'القاهرة الكبرى', orders: 412 },
    { city: 'الجيزة', region: 'القاهرة الكبرى', orders: 188 },
    { city: 'الإسكندرية', region: 'الساحل', orders: 236 },
    { city: 'المنصورة', region: 'الدلتا', orders: 124 },
    { city: 'طنطا', region: 'الدلتا', orders: 92 },
    { city: 'أسوان', region: 'الصعيد', orders: 51 },
  ];
  protected readonly money = (v: number) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(v * 100);
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    this.picked.set((row as { city: string }).city);
  }

  protected readonly code1 = {
    angular: `const cities = [
  { city: 'Cairo', region: 'Greater Cairo', orders: 412 },
  { city: 'Alexandria', region: 'Coast', orders: 236 },
];

<ui-treemap-chart
  label="Orders by city"
  [rows]="cities"
  name="city"
  value="orders"
  group="region"
  [height]="320"
/>`,
    react: `const cities = [
  { city: 'Cairo', region: 'Greater Cairo', orders: 412 },
  { city: 'Alexandria', region: 'Coast', orders: 236 },
];

<TreemapChart
  label="Orders by city"
  rows={cities}
  name="city"
  value="orders"
  group="region"
  height={320}
/>`,
    vue: `const cities = [
  { city: 'Cairo', region: 'Greater Cairo', orders: 412 },
  { city: 'Alexandria', region: 'Coast', orders: 236 },
];

<TreemapChart
  label="Orders by city"
  :rows="cities"
  name="city"
  value="orders"
  group="region"
  :height="320"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-treemap-chart
  label="Orders by city, plain"
  [rows]="cities"
  name="city"
  value="orders"
  [height]="320"
/>`,
    react: `<TreemapChart
  label="Orders by city, plain"
  rows={cities}
  name="city"
  value="orders"
  height={320}
/>`,
    vue: `<TreemapChart
  label="Orders by city, plain"
  :rows="cities"
  name="city"
  value="orders"
  :height="320"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-treemap-chart
  label="Orders on the coast"
  [rows]="cities"
  name="city"
  value="orders"
  group="region"
  highlight="Coast"
  [height]="320"
/>`,
    react: `<TreemapChart
  label="Orders on the coast"
  rows={cities}
  name="city"
  value="orders"
  group="region"
  highlight="Coast"
  height={320}
/>`,
    vue: `<TreemapChart
  label="Orders on the coast"
  :rows="cities"
  name="city"
  value="orders"
  group="region"
  highlight="Coast"
  :height="320"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-treemap-chart
  label="Pick the regions"
  [rows]="cities"
  name="city"
  value="orders"
  group="region"
  toggle
  [height]="320"
/>`,
    react: `<TreemapChart
  label="Pick the regions"
  rows={cities}
  name="city"
  value="orders"
  group="region"
  toggle
  height={320}
/>`,
    vue: `<TreemapChart
  label="Pick the regions"
  :rows="cities"
  name="city"
  value="orders"
  group="region"
  toggle
  :height="320"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-treemap-chart
  label="Sales by city"
  [rows]="cities"
  name="city"
  value="orders"
  group="region"
  [formatValue]="money"
  nameLabel="City"
  groupLabel="Region"
  valueLabel="Sales"
  [height]="320"
/>`,
    react: `<TreemapChart
  label="Sales by city"
  rows={cities}
  name="city"
  value="orders"
  group="region"
  formatValue={money}
  nameLabel="City"
  groupLabel="Region"
  valueLabel="Sales"
  height={320}
/>`,
    vue: `<TreemapChart
  label="Sales by city"
  :rows="cities"
  name="city"
  value="orders"
  group="region"
  :format-value="money"
  name-label="City"
  group-label="Region"
  value-label="Sales"
  :height="320"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-treemap-chart
  label="Open a city"
  [rows]="cities"
  name="city"
  value="orders"
  group="region"
  (rowSelect)="open($event)"
/>`,
    react: `<TreemapChart
  label="Open a city"
  rows={cities}
  name="city"
  value="orders"
  group="region"
  onRowSelect={open}
/>`,
    vue: `<TreemapChart
  label="Open a city"
  :rows="cities"
  name="city"
  value="orders"
  group="region"
  @row-select="open"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-treemap-chart
  label="Loading"
  [rows]="none"
  name="city"
  value="orders"
  loading
  [height]="160"
/>`,
    react: `<TreemapChart
  label="Loading"
  rows={none}
  name="city"
  value="orders"
  loading
  height={160}
/>`,
    vue: `<TreemapChart
  label="Loading"
  :rows="none"
  name="city"
  value="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-treemap-chart
  label="Nothing yet"
  [rows]="none"
  name="city"
  value="orders"
  emptyMessage="Nothing to show yet"
  [height]="160"
/>`,
    react: `<TreemapChart
  label="Nothing yet"
  rows={none}
  name="city"
  value="orders"
  emptyMessage="Nothing to show yet"
  height={160}
/>`,
    vue: `<TreemapChart
  label="Nothing yet"
  :rows="none"
  name="city"
  value="orders"
  empty-message="Nothing to show yet"
  :height="160"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-treemap-chart
  dir="rtl"
  label="الطلبات حسب المدينة"
  [rows]="citiesArabic"
  name="city"
  value="orders"
  group="region"
  locale="ar-EG"
  [height]="320"
/>`,
    react: `<TreemapChart
  dir="rtl"
  label="الطلبات حسب المدينة"
  rows={citiesArabic}
  name="city"
  value="orders"
  group="region"
  locale="ar-EG"
  height={320}
/>`,
    vue: `<TreemapChart
  dir="rtl"
  label="الطلبات حسب المدينة"
  :rows="citiesArabic"
  name="city"
  value="orders"
  group="region"
  locale="ar-EG"
  :height="320"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Up to five parts',
      use: 'Pie chart',
      path: '/components/pie-chart',
    },
    {
      need: 'To compare the parts closely',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'Parts inside parts to open and close',
      use: 'Tree',
      path: '/components/tree',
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
      description: 'Required. The row field with the name of a part.',
    },
    {
      name: 'value',
      type: 'string',
      description: 'Required. The row field with its number.',
    },
    {
      name: 'group',
      type: 'string',
      description: 'The row field with its group.',
    },
    {
      name: 'highlight',
      type: 'string',
      description: 'The group to bring forward; the others turn grey.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a number.',
    },
    {
      name: 'nameLabel',
      type: 'string',
      description: 'Names the column of names.',
    },
    {
      name: 'groupLabel',
      type: 'string',
      description: 'Names the column of groups.',
    },
    {
      name: 'valueLabel',
      type: 'string',
      description: 'Names the column of numbers. Defaults to Value.',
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
