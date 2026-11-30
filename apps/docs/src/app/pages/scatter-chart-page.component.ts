import { Component, signal } from '@angular/core';
import { ScatterChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-scatter-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    ScatterChartComponent,
  ],
  template: `
    <app-page
      title="Scatter chart"
      lead="Two numbers for each thing, to see whether they go together. A third number makes bubbles. Groups differ by shape as well as colour, and one button shows the same numbers as a table."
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
        title="Two numbers"
        description="Each point is one thing. Press Tab and use the arrow keys to read each one."
        [code]="code1"
      >
        <ui-scatter-chart
          label="Price and orders"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
        />
      </app-example>

      <app-example
        title="Groups"
        description="Circle, ring, hexagon and hollow hexagon: up to four groups."
        [code]="code2"
      >
        <ui-scatter-chart
          label="Price and orders by kind"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          group="kind"
        />
      </app-example>

      <app-example
        title="Bubbles"
        description="The area of a bubble is the third number."
        [code]="code3"
      >
        <ui-scatter-chart
          label="Price, orders and profit"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          size="profit"
          sizeLabel="Profit"
          [height]="340"
        />
      </app-example>

      <app-example title="Bubbles in groups" [code]="code4">
        <ui-scatter-chart
          label="Price, orders and profit by kind"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          size="profit"
          sizeLabel="Profit"
          group="kind"
          [height]="340"
        />
      </app-example>

      <app-example
        title="A trend"
        description="The straight line that fits best. It shows that two numbers move together, not why."
        [code]="code5"
      >
        <ui-scatter-chart
          label="Price and orders, with the trend"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          trend
        />
      </app-example>

      <app-example
        title="Names on the points"
        description="For a few points."
        [code]="code6"
      >
        <ui-scatter-chart
          label="Offers and drinks, named"
          [rows]="items.slice(0, 4)"
          x="price"
          y="orders"
          name="item"
          nameLabels
          xLabel="Price"
          yLabel="Orders"
          [yMax]="120"
        />
      </app-example>

      <app-example
        title="Lines that divide"
        description="Named levels cut the chart into parts."
        [code]="code7"
      >
        <ui-scatter-chart
          label="Price and orders, divided"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          [xReferences]="budget"
          [yReferences]="median"
        />
      </app-example>

      <app-example
        title="One group against the rest"
        description="highlight takes the name of the group."
        [code]="code8"
      >
        <ui-scatter-chart
          label="Price and orders, sweets"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          group="kind"
          highlight="Sweets"
        />
      </app-example>

      <app-example
        title="Groups that switch on and off"
        description="The names become buttons."
        [code]="code9"
      >
        <ui-scatter-chart
          label="Price and orders, pick the kinds"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          group="kind"
          toggle
        />
      </app-example>

      <app-example title="Many points" [code]="code10">
        <ui-scatter-chart
          label="Size and time of 160 orders"
          [rows]="cloud"
          x="size"
          y="time"
          xLabel="Items"
          yLabel="Minutes"
          trend
        />
      </app-example>

      <app-example
        title="Your own range"
        description="Start both axes where it matters."
        [code]="code11"
      >
        <ui-scatter-chart
          label="Price and orders, from zero"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          [xMin]="0"
          [yMin]="0"
          [xMax]="200"
          [yMax]="120"
        />
      </app-example>

      <app-example
        title="Open a point"
        description="Click a point, or press Enter on it, to use its row."
        [code]="code12"
      >
        <ui-scatter-chart
          label="Price and orders, open one"
          [rows]="items"
          x="price"
          y="orders"
          name="item"
          xLabel="Price"
          yLabel="Orders"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code13"
      >
        <ui-scatter-chart
          label="Orders, loading"
          [rows]="none"
          x="price"
          y="orders"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code14"
      >
        <ui-scatter-chart
          label="Orders, none yet"
          [rows]="none"
          x="price"
          y="orders"
          emptyMessage="No orders yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Low numbers are on the right."
        [rtl]="true"
        [code]="code15"
      >
        <ui-scatter-chart
          dir="rtl"
          label="السعر والطلبات"
          [rows]="itemsArabic"
          x="price"
          y="orders"
          name="item"
          group="kind"
          xLabel="السعر"
          yLabel="الطلبات"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class ScatterChartPageComponent {
  protected readonly usage = {
    angular: `import { ScatterChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { ScatterChart } from '@okaapi-ui/react/charts';`,
    vue: `import { ScatterChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly items = [
    { item: 'Tea', kind: 'Drinks', price: 20, orders: 96, profit: 900 },
    { item: 'Coffee', kind: 'Drinks', price: 35, orders: 88, profit: 1500 },
    { item: 'Juice', kind: 'Drinks', price: 40, orders: 61, profit: 1100 },
    { item: 'Water', kind: 'Drinks', price: 10, orders: 110, profit: 400 },
    { item: 'Salad', kind: 'Food', price: 70, orders: 45, profit: 1200 },
    { item: 'Soup', kind: 'Food', price: 60, orders: 58, profit: 1300 },
    { item: 'Pasta', kind: 'Food', price: 110, orders: 39, profit: 2300 },
    { item: 'Grill', kind: 'Food', price: 160, orders: 31, profit: 3100 },
    { item: 'Cake', kind: 'Sweets', price: 55, orders: 72, profit: 1700 },
    { item: 'Kunafa', kind: 'Sweets', price: 65, orders: 80, profit: 2100 },
    { item: 'Ice cream', kind: 'Sweets', price: 45, orders: 66, profit: 1000 },
    {
      item: 'Family box',
      kind: 'Offers',
      price: 190,
      orders: 24,
      profit: 2600,
    },
    { item: 'Lunch deal', kind: 'Offers', price: 90, orders: 76, profit: 1900 },
  ];
  protected readonly itemsArabic = [
    { item: 'شاي', kind: 'مشروبات', price: 20, orders: 96, profit: 900 },
    { item: 'قهوة', kind: 'مشروبات', price: 35, orders: 88, profit: 1500 },
    { item: 'سلطة', kind: 'طعام', price: 70, orders: 45, profit: 1200 },
    { item: 'مكرونة', kind: 'طعام', price: 110, orders: 39, profit: 2300 },
    { item: 'مشويات', kind: 'طعام', price: 160, orders: 31, profit: 3100 },
    { item: 'كنافة', kind: 'حلويات', price: 65, orders: 80, profit: 2100 },
  ];
  protected readonly cloud = Array.from({ length: 160 }, (_, i) => ({
    size: 20 + ((i * 53) % 180),
    time: Math.round(10 + ((i * 53) % 180) * 0.3 + ((i * 29) % 37)),
  }));
  protected readonly median = [{ value: 61, label: 'Half sell more' }];
  protected readonly budget = [{ value: 100, label: 'Over 100' }];
  protected readonly none: object[] = [];
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    const { item, orders } = row as { item: string; orders: number };
    this.picked.set(item + ': ' + orders + ' orders');
  }

  protected readonly code1 = {
    angular: `const items = [
  { item: 'Tea', price: 20, orders: 96 },
  { item: 'Grill', price: 160, orders: 31 },
];

<ui-scatter-chart
  label="Price and orders"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
/>`,
    react: `const items = [
  { item: 'Tea', price: 20, orders: 96 },
  { item: 'Grill', price: 160, orders: 31 },
];

<ScatterChart
  label="Price and orders"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
/>`,
    vue: `const items = [
  { item: 'Tea', price: 20, orders: 96 },
  { item: 'Grill', price: 160, orders: 31 },
];

<ScatterChart
  label="Price and orders"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-scatter-chart
  label="Price and orders by kind"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
/>`,
    react: `<ScatterChart
  label="Price and orders by kind"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
/>`,
    vue: `<ScatterChart
  label="Price and orders by kind"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  group="kind"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-scatter-chart
  label="Price, orders and profit"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  size="profit"
  sizeLabel="Profit"
  [height]="340"
/>`,
    react: `<ScatterChart
  label="Price, orders and profit"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  size="profit"
  sizeLabel="Profit"
  height={340}
/>`,
    vue: `<ScatterChart
  label="Price, orders and profit"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  size="profit"
  size-label="Profit"
  :height="340"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-scatter-chart
  label="Price, orders and profit by kind"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  size="profit"
  sizeLabel="Profit"
  group="kind"
  [height]="340"
/>`,
    react: `<ScatterChart
  label="Price, orders and profit by kind"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  size="profit"
  sizeLabel="Profit"
  group="kind"
  height={340}
/>`,
    vue: `<ScatterChart
  label="Price, orders and profit by kind"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  size="profit"
  size-label="Profit"
  group="kind"
  :height="340"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-scatter-chart
  label="Price and orders, with the trend"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  trend
/>`,
    react: `<ScatterChart
  label="Price and orders, with the trend"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  trend
/>`,
    vue: `<ScatterChart
  label="Price and orders, with the trend"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  trend
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-scatter-chart
  label="Offers and drinks, named"
  [rows]="items.slice(0, 4)"
  x="price"
  y="orders"
  name="item"
  nameLabels
  xLabel="Price"
  yLabel="Orders"
  [yMax]="120"
/>`,
    react: `<ScatterChart
  label="Offers and drinks, named"
  rows={items.slice(0, 4)}
  x="price"
  y="orders"
  name="item"
  nameLabels
  xLabel="Price"
  yLabel="Orders"
  yMax={120}
/>`,
    vue: `<ScatterChart
  label="Offers and drinks, named"
  :rows="items.slice(0, 4)"
  x="price"
  y="orders"
  name="item"
  name-labels
  x-label="Price"
  y-label="Orders"
  :y-max="120"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-scatter-chart
  label="Price and orders, divided"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  [xReferences]="budget"
  [yReferences]="median"
/>`,
    react: `<ScatterChart
  label="Price and orders, divided"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  xReferences={budget}
  yReferences={median}
/>`,
    vue: `<ScatterChart
  label="Price and orders, divided"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  :x-references="budget"
  :y-references="median"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-scatter-chart
  label="Price and orders, sweets"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
  highlight="Sweets"
/>`,
    react: `<ScatterChart
  label="Price and orders, sweets"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
  highlight="Sweets"
/>`,
    vue: `<ScatterChart
  label="Price and orders, sweets"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  group="kind"
  highlight="Sweets"
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-scatter-chart
  label="Price and orders, pick the kinds"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
  toggle
/>`,
    react: `<ScatterChart
  label="Price and orders, pick the kinds"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  group="kind"
  toggle
/>`,
    vue: `<ScatterChart
  label="Price and orders, pick the kinds"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  group="kind"
  toggle
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-scatter-chart
  label="Size and time of 160 orders"
  [rows]="cloud"
  x="size"
  y="time"
  xLabel="Items"
  yLabel="Minutes"
  trend
/>`,
    react: `<ScatterChart
  label="Size and time of 160 orders"
  rows={cloud}
  x="size"
  y="time"
  xLabel="Items"
  yLabel="Minutes"
  trend
/>`,
    vue: `<ScatterChart
  label="Size and time of 160 orders"
  :rows="cloud"
  x="size"
  y="time"
  x-label="Items"
  y-label="Minutes"
  trend
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-scatter-chart
  label="Price and orders, from zero"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  [xMin]="0"
  [yMin]="0"
  [xMax]="200"
  [yMax]="120"
/>`,
    react: `<ScatterChart
  label="Price and orders, from zero"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  xMin={0}
  yMin={0}
  xMax={200}
  yMax={120}
/>`,
    vue: `<ScatterChart
  label="Price and orders, from zero"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  :x-min="0"
  :y-min="0"
  :x-max="200"
  :y-max="120"
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-scatter-chart
  label="Price and orders, open one"
  [rows]="items"
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  (rowSelect)="open($event)"
/>`,
    react: `<ScatterChart
  label="Price and orders, open one"
  rows={items}
  x="price"
  y="orders"
  name="item"
  xLabel="Price"
  yLabel="Orders"
  onRowSelect={open}
/>`,
    vue: `<ScatterChart
  label="Price and orders, open one"
  :rows="items"
  x="price"
  y="orders"
  name="item"
  x-label="Price"
  y-label="Orders"
  @row-select="open"
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-scatter-chart
  label="Orders, loading"
  [rows]="none"
  x="price"
  y="orders"
  loading
  [height]="160"
/>`,
    react: `<ScatterChart
  label="Orders, loading"
  rows={none}
  x="price"
  y="orders"
  loading
  height={160}
/>`,
    vue: `<ScatterChart
  label="Orders, loading"
  :rows="none"
  x="price"
  y="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code14 = {
    angular: `<ui-scatter-chart
  label="Orders, none yet"
  [rows]="none"
  x="price"
  y="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<ScatterChart
  label="Orders, none yet"
  rows={none}
  x="price"
  y="orders"
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<ScatterChart
  label="Orders, none yet"
  :rows="none"
  x="price"
  y="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code15 = {
    angular: `<ui-scatter-chart
  dir="rtl"
  label="السعر والطلبات"
  [rows]="itemsArabic"
  x="price"
  y="orders"
  name="item"
  group="kind"
  xLabel="السعر"
  yLabel="الطلبات"
  locale="ar-EG"
/>`,
    react: `<ScatterChart
  dir="rtl"
  label="السعر والطلبات"
  rows={itemsArabic}
  x="price"
  y="orders"
  name="item"
  group="kind"
  xLabel="السعر"
  yLabel="الطلبات"
  locale="ar-EG"
/>`,
    vue: `<ScatterChart
  dir="rtl"
  label="السعر والطلبات"
  :rows="itemsArabic"
  x="price"
  y="orders"
  name="item"
  group="kind"
  x-label="السعر"
  y-label="الطلبات"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'How one number changes over time',
      use: 'Line chart',
      path: '/components/line-chart',
    },
    {
      need: 'Amounts to compare',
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
      name: 'x',
      type: 'string',
      description: 'Required. The row field with the number along the bottom.',
    },
    {
      name: 'y',
      type: 'string',
      description: 'Required. The row field with the number up the side.',
    },
    {
      name: 'size',
      type: 'string',
      description: 'The row field with a third number: the area of the bubble.',
    },
    {
      name: 'group',
      type: 'string',
      description: 'The row field that sorts points into groups, up to four.',
    },
    {
      name: 'name',
      type: 'string',
      description:
        'The row field with the name of a point, in the tooltip and the table.',
    },
    {
      name: 'nameLabels',
      type: 'boolean',
      default: 'false',
      description: 'Writes the name at each point.',
    },
    {
      name: 'trend',
      type: 'boolean',
      default: 'false',
      description: 'The straight line that fits best.',
    },
    {
      name: 'highlight',
      type: 'string',
      description: 'The group to bring forward; the others turn grey.',
    },
    {
      name: 'xReferences',
      type: 'ChartReference[]',
      default: '[]',
      description: 'Named levels along the bottom.',
    },
    {
      name: 'yReferences',
      type: 'ChartReference[]',
      default: '[]',
      description: 'Named levels up the side.',
    },
    {
      name: 'xLabel',
      type: 'string',
      description: 'Names the bottom axis, and its column in the table.',
    },
    {
      name: 'yLabel',
      type: 'string',
      description: 'Names the side axis, and its column.',
    },
    {
      name: 'sizeLabel',
      type: 'string',
      description: 'Names the size, in the tooltip and the table.',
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
      name: 'xMin',
      type: 'number',
      description: 'Where the bottom axis starts. Defaults to fit the points.',
    },
    { name: 'xMax', type: 'number', description: 'Where it ends.' },
    {
      name: 'yMin',
      type: 'number',
      description: 'Where the side axis starts. Defaults to fit the points.',
    },
    { name: 'yMax', type: 'number', description: 'Where it ends.' },
    {
      name: 'formatX',
      type: '(x: number) => string',
      description: 'Writes the number along the bottom.',
    },
    {
      name: 'formatY',
      type: '(y: number) => string',
      description: 'Writes the number up the side.',
    },
    {
      name: 'formatSize',
      type: '(size: number) => string',
      description: 'Writes the size.',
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
