import { Component, signal } from '@angular/core';
import { PieChartComponent } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-pie-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    PieChartComponent,
  ],
  template: `
    <app-page
      title="Pie chart"
      lead="Parts of one whole, at one moment. Up to five slices: people judge angles badly, so the rest join into one. Every slice has a texture and its share in words, and one button shows every number as a table."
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
        title="Pie"
        description="The biggest slice starts at the top. Press Tab and use the arrow keys to read each one."
        [code]="code1"
      >
        <ui-pie-chart
          label="Orders by channel"
          [rows]="channels"
          name="name"
          value="orders"
        />
      </app-example>

      <app-example title="Donut" [code]="code2">
        <ui-pie-chart
          label="Orders by channel, donut"
          [rows]="channels"
          name="name"
          value="orders"
          donut
        />
      </app-example>

      <app-example
        title="A number in the middle"
        description="The total, or the one thing to remember."
        [code]="code3"
      >
        <ui-pie-chart
          label="Orders by channel, with the total"
          [rows]="channels"
          name="name"
          value="orders"
          donut
          center="992"
          centerText="orders"
        />
      </app-example>

      <app-example
        title="Half a ring"
        description="For a short, wide box."
        [code]="code4"
      >
        <ui-pie-chart
          label="Would you order again?"
          [rows]="answers"
          name="name"
          value="orders"
          half
          [height]="220"
          center="69%"
          centerText="said yes"
          sort="none"
        />
      </app-example>

      <app-example
        title="Names around it"
        description="Where there is room; on a narrow screen the names stay in the legend."
        [code]="code5"
      >
        <ui-pie-chart
          label="Orders by channel, named"
          [rows]="channels"
          name="name"
          value="orders"
          labels
          [height]="320"
        />
      </app-example>

      <app-example title="Names around a donut" [code]="code6">
        <ui-pie-chart
          label="Orders by channel, named donut"
          [rows]="channels"
          name="name"
          value="orders"
          labels
          donut
          center="992"
          [height]="320"
        />
      </app-example>

      <app-example
        title="Many small parts"
        description="After the fourth, the rest join into Other. The table still lists every one."
        [code]="code7"
      >
        <ui-pie-chart
          label="Orders by city"
          [rows]="cities"
          name="name"
          value="orders"
        />
      </app-example>

      <app-example
        title="Your own limit"
        description="maxSlices and otherLabel decide how many slices, and what the last is called."
        [code]="code8"
      >
        <ui-pie-chart
          label="Orders by city, three slices"
          [rows]="cities"
          name="name"
          value="orders"
          [maxSlices]="3"
          otherLabel="Other cities"
          donut
        />
      </app-example>

      <app-example
        title="One slice against the rest"
        description="highlight takes its name."
        [code]="code9"
      >
        <ui-pie-chart
          label="Orders by phone"
          [rows]="channels"
          name="name"
          value="orders"
          highlight="Phone"
          donut
          center="16%"
          centerText="by phone"
        />
      </app-example>

      <app-example
        title="Your own order"
        description="sort none keeps the order of the rows, for answers with an order of their own."
        [code]="code10"
      >
        <ui-pie-chart
          label="Answers in their order"
          [rows]="answers"
          name="name"
          value="orders"
          sort="none"
        />
      </app-example>

      <app-example
        title="Your own formats"
        description="Money, in the tooltip and the table."
        [code]="code11"
      >
        <ui-pie-chart
          label="Sales by channel"
          [rows]="channels"
          name="name"
          value="orders"
          [formatValue]="money"
          nameLabel="Channel"
          valueLabel="Sales"
        />
      </app-example>

      <app-example
        title="Slices that switch on and off"
        description="The names become buttons; the shares are of what is left."
        [code]="code12"
      >
        <ui-pie-chart
          label="Orders, pick the channels"
          [rows]="channels"
          name="name"
          value="orders"
          toggle
          donut
        />
      </app-example>

      <app-example
        title="Small ones side by side"
        description="For a few wholes. To compare exactly, use bars."
        [code]="code13"
      >
        <div class="grid w-full gap-6 sm:grid-cols-3">
          @for (y of years; track y.year) {
            <ui-pie-chart
              [label]="y.year"
              [rows]="y.rows"
              name="name"
              value="orders"
              donut
              sort="none"
              [height]="160"
            />
          }
        </div>
      </app-example>

      <app-example
        title="Open a slice"
        description="Click a slice, or press Enter on it, to use its row."
        [code]="code14"
      >
        <ui-pie-chart
          label="Orders, open a channel"
          [rows]="channels"
          name="name"
          value="orders"
          (rowSelect)="open($event)"
        />
        <p class="doc-note" role="status">{{ picked() }}</p>
      </app-example>

      <app-example
        title="Without textures"
        description="Only where every slice is named beside it."
        [code]="code15"
      >
        <ui-pie-chart
          label="Orders by channel, plain"
          [rows]="channels"
          name="name"
          value="orders"
          [patterns]="false"
          labels
          [height]="320"
        />
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the rows arrive."
        [code]="code16"
      >
        <ui-pie-chart
          label="Orders, loading"
          [rows]="none"
          name="name"
          value="orders"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="Nothing yet"
        description="Says so in words."
        [code]="code17"
      >
        <ui-pie-chart
          label="Orders, none yet"
          [rows]="none"
          name="name"
          value="orders"
          emptyMessage="No orders yet"
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Slices run the other way round, with Arabic digits."
        [rtl]="true"
        [code]="code18"
      >
        <ui-pie-chart
          dir="rtl"
          label="الطلبات حسب القناة"
          [rows]="channelsArabic"
          name="name"
          value="orders"
          donut
          center="٩٩٢"
          centerText="طلبًا"
          locale="ar-EG"
        />
      </app-example>

      <app-example title="In Arabic, named" [rtl]="true" [code]="code19">
        <ui-pie-chart
          dir="rtl"
          label="الطلبات مع الأسماء"
          [rows]="channelsArabic"
          name="name"
          value="orders"
          labels
          [height]="320"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class PieChartPageComponent {
  protected readonly usage = {
    angular: `import { PieChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { PieChart } from '@okaapi-ui/react/charts';`,
    vue: `import { PieChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly channels = [
    { name: 'Web', orders: 417 },
    { name: 'Branch', orders: 321 },
    { name: 'Phone', orders: 158 },
    { name: 'Partners', orders: 96 },
  ];
  protected readonly cities = [
    { name: 'Cairo', orders: 412 },
    { name: 'Alexandria', orders: 236 },
    { name: 'Giza', orders: 188 },
    { name: 'Mansoura', orders: 74 },
    { name: 'Tanta', orders: 52 },
    { name: 'Aswan', orders: 31 },
    { name: 'Luxor', orders: 24 },
  ];
  protected readonly answers = [
    { name: 'Yes', orders: 310 },
    { name: 'No', orders: 92 },
    { name: 'Not sure', orders: 48 },
  ];
  protected readonly channelsArabic = [
    { name: 'الموقع', orders: 417 },
    { name: 'الفرع', orders: 321 },
    { name: 'الهاتف', orders: 158 },
    { name: 'الشركاء', orders: 96 },
  ];
  protected readonly years = [
    {
      year: '2024',
      rows: [
        { name: 'Web', orders: 180 },
        { name: 'Branch', orders: 340 },
      ],
    },
    {
      year: '2025',
      rows: [
        { name: 'Web', orders: 290 },
        { name: 'Branch', orders: 330 },
      ],
    },
    {
      year: '2026',
      rows: [
        { name: 'Web', orders: 417 },
        { name: 'Branch', orders: 321 },
      ],
    },
  ];
  protected readonly none: object[] = [];
  protected readonly money = (v: number) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(v * 100);
  protected readonly picked = signal('Nothing picked yet.');
  protected open(row: object): void {
    const { name, orders } = row as { name: string; orders?: number };
    this.picked.set(
      orders === undefined ? name : name + ': ' + orders + ' orders',
    );
  }

  protected readonly code1 = {
    angular: `const channels = [
  { name: 'Web', orders: 417 },
  { name: 'Branch', orders: 321 },
  { name: 'Phone', orders: 158 },
];

<ui-pie-chart
  label="Orders by channel"
  [rows]="channels"
  name="name"
  value="orders"
/>`,
    react: `const channels = [
  { name: 'Web', orders: 417 },
  { name: 'Branch', orders: 321 },
  { name: 'Phone', orders: 158 },
];

<PieChart
  label="Orders by channel"
  rows={channels}
  name="name"
  value="orders"
/>`,
    vue: `const channels = [
  { name: 'Web', orders: 417 },
  { name: 'Branch', orders: 321 },
  { name: 'Phone', orders: 158 },
];

<PieChart
  label="Orders by channel"
  :rows="channels"
  name="name"
  value="orders"
/>`,
  };

  protected readonly code2 = {
    angular: `<ui-pie-chart
  label="Orders by channel, donut"
  [rows]="channels"
  name="name"
  value="orders"
  donut
/>`,
    react: `<PieChart
  label="Orders by channel, donut"
  rows={channels}
  name="name"
  value="orders"
  donut
/>`,
    vue: `<PieChart
  label="Orders by channel, donut"
  :rows="channels"
  name="name"
  value="orders"
  donut
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-pie-chart
  label="Orders by channel, with the total"
  [rows]="channels"
  name="name"
  value="orders"
  donut
  center="992"
  centerText="orders"
/>`,
    react: `<PieChart
  label="Orders by channel, with the total"
  rows={channels}
  name="name"
  value="orders"
  donut
  center="992"
  centerText="orders"
/>`,
    vue: `<PieChart
  label="Orders by channel, with the total"
  :rows="channels"
  name="name"
  value="orders"
  donut
  center="992"
  center-text="orders"
/>`,
  };

  protected readonly code4 = {
    angular: `<ui-pie-chart
  label="Would you order again?"
  [rows]="answers"
  name="name"
  value="orders"
  half
  [height]="220"
  center="69%"
  centerText="said yes"
  sort="none"
/>`,
    react: `<PieChart
  label="Would you order again?"
  rows={answers}
  name="name"
  value="orders"
  half
  height={220}
  center="69%"
  centerText="said yes"
  sort="none"
/>`,
    vue: `<PieChart
  label="Would you order again?"
  :rows="answers"
  name="name"
  value="orders"
  half
  :height="220"
  center="69%"
  center-text="said yes"
  sort="none"
/>`,
  };

  protected readonly code5 = {
    angular: `<ui-pie-chart
  label="Orders by channel, named"
  [rows]="channels"
  name="name"
  value="orders"
  labels
  [height]="320"
/>`,
    react: `<PieChart
  label="Orders by channel, named"
  rows={channels}
  name="name"
  value="orders"
  labels
  height={320}
/>`,
    vue: `<PieChart
  label="Orders by channel, named"
  :rows="channels"
  name="name"
  value="orders"
  labels
  :height="320"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-pie-chart
  label="Orders by channel, named donut"
  [rows]="channels"
  name="name"
  value="orders"
  labels
  donut
  center="992"
  [height]="320"
/>`,
    react: `<PieChart
  label="Orders by channel, named donut"
  rows={channels}
  name="name"
  value="orders"
  labels
  donut
  center="992"
  height={320}
/>`,
    vue: `<PieChart
  label="Orders by channel, named donut"
  :rows="channels"
  name="name"
  value="orders"
  labels
  donut
  center="992"
  :height="320"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-pie-chart
  label="Orders by city"
  [rows]="cities"
  name="name"
  value="orders"
/>`,
    react: `<PieChart label="Orders by city" rows={cities} name="name" value="orders" />`,
    vue: `<PieChart label="Orders by city" :rows="cities" name="name" value="orders" />`,
  };

  protected readonly code8 = {
    angular: `<ui-pie-chart
  label="Orders by city, three slices"
  [rows]="cities"
  name="name"
  value="orders"
  [maxSlices]="3"
  otherLabel="Other cities"
  donut
/>`,
    react: `<PieChart
  label="Orders by city, three slices"
  rows={cities}
  name="name"
  value="orders"
  maxSlices={3}
  otherLabel="Other cities"
  donut
/>`,
    vue: `<PieChart
  label="Orders by city, three slices"
  :rows="cities"
  name="name"
  value="orders"
  :max-slices="3"
  other-label="Other cities"
  donut
/>`,
  };

  protected readonly code9 = {
    angular: `<ui-pie-chart
  label="Orders by phone"
  [rows]="channels"
  name="name"
  value="orders"
  highlight="Phone"
  donut
  center="16%"
  centerText="by phone"
/>`,
    react: `<PieChart
  label="Orders by phone"
  rows={channels}
  name="name"
  value="orders"
  highlight="Phone"
  donut
  center="16%"
  centerText="by phone"
/>`,
    vue: `<PieChart
  label="Orders by phone"
  :rows="channels"
  name="name"
  value="orders"
  highlight="Phone"
  donut
  center="16%"
  center-text="by phone"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-pie-chart
  label="Answers in their order"
  [rows]="answers"
  name="name"
  value="orders"
  sort="none"
/>`,
    react: `<PieChart
  label="Answers in their order"
  rows={answers}
  name="name"
  value="orders"
  sort="none"
/>`,
    vue: `<PieChart
  label="Answers in their order"
  :rows="answers"
  name="name"
  value="orders"
  sort="none"
/>`,
  };

  protected readonly code11 = {
    angular: `<ui-pie-chart
  label="Sales by channel"
  [rows]="channels"
  name="name"
  value="orders"
  [formatValue]="money"
  nameLabel="Channel"
  valueLabel="Sales"
/>`,
    react: `<PieChart
  label="Sales by channel"
  rows={channels}
  name="name"
  value="orders"
  formatValue={money}
  nameLabel="Channel"
  valueLabel="Sales"
/>`,
    vue: `<PieChart
  label="Sales by channel"
  :rows="channels"
  name="name"
  value="orders"
  :format-value="money"
  name-label="Channel"
  value-label="Sales"
/>`,
  };

  protected readonly code12 = {
    angular: `<ui-pie-chart
  label="Orders, pick the channels"
  [rows]="channels"
  name="name"
  value="orders"
  toggle
  donut
/>`,
    react: `<PieChart
  label="Orders, pick the channels"
  rows={channels}
  name="name"
  value="orders"
  toggle
  donut
/>`,
    vue: `<PieChart
  label="Orders, pick the channels"
  :rows="channels"
  name="name"
  value="orders"
  toggle
  donut
/>`,
  };

  protected readonly code13 = {
    angular: `<ui-pie-chart
  label="2026"
  [rows]="channels"
  name="name"
  value="orders"
  donut
  [height]="160"
/>`,
    react: `<PieChart
  label="2026"
  rows={channels}
  name="name"
  value="orders"
  donut
  height={160}
/>`,
    vue: `<PieChart
  label="2026"
  :rows="channels"
  name="name"
  value="orders"
  donut
  :height="160"
/>`,
  };

  protected readonly code14 = {
    angular: `<ui-pie-chart
  label="Orders, open a channel"
  [rows]="channels"
  name="name"
  value="orders"
  (rowSelect)="open($event)"
/>`,
    react: `<PieChart
  label="Orders, open a channel"
  rows={channels}
  name="name"
  value="orders"
  onRowSelect={open}
/>`,
    vue: `<PieChart
  label="Orders, open a channel"
  :rows="channels"
  name="name"
  value="orders"
  @row-select="open"
/>`,
  };

  protected readonly code15 = {
    angular: `<ui-pie-chart
  label="Orders by channel, plain"
  [rows]="channels"
  name="name"
  value="orders"
  [patterns]="false"
  labels
  [height]="320"
/>`,
    react: `<PieChart
  label="Orders by channel, plain"
  rows={channels}
  name="name"
  value="orders"
  patterns={false}
  labels
  height={320}
/>`,
    vue: `<PieChart
  label="Orders by channel, plain"
  :rows="channels"
  name="name"
  value="orders"
  :patterns="false"
  labels
  :height="320"
/>`,
  };

  protected readonly code16 = {
    angular: `<ui-pie-chart
  label="Orders, loading"
  [rows]="none"
  name="name"
  value="orders"
  loading
  [height]="160"
/>`,
    react: `<PieChart
  label="Orders, loading"
  rows={none}
  name="name"
  value="orders"
  loading
  height={160}
/>`,
    vue: `<PieChart
  label="Orders, loading"
  :rows="none"
  name="name"
  value="orders"
  loading
  :height="160"
/>`,
  };

  protected readonly code17 = {
    angular: `<ui-pie-chart
  label="Orders, none yet"
  [rows]="none"
  name="name"
  value="orders"
  emptyMessage="No orders yet"
  [height]="160"
/>`,
    react: `<PieChart
  label="Orders, none yet"
  rows={none}
  name="name"
  value="orders"
  emptyMessage="No orders yet"
  height={160}
/>`,
    vue: `<PieChart
  label="Orders, none yet"
  :rows="none"
  name="name"
  value="orders"
  empty-message="No orders yet"
  :height="160"
/>`,
  };

  protected readonly code18 = {
    angular: `<ui-pie-chart
  dir="rtl"
  label="الطلبات حسب القناة"
  [rows]="channelsArabic"
  name="name"
  value="orders"
  donut
  center="٩٩٢"
  centerText="طلبًا"
  locale="ar-EG"
/>`,
    react: `<PieChart
  dir="rtl"
  label="الطلبات حسب القناة"
  rows={channelsArabic}
  name="name"
  value="orders"
  donut
  center="٩٩٢"
  centerText="طلبًا"
  locale="ar-EG"
/>`,
    vue: `<PieChart
  dir="rtl"
  label="الطلبات حسب القناة"
  :rows="channelsArabic"
  name="name"
  value="orders"
  donut
  center="٩٩٢"
  center-text="طلبًا"
  locale="ar-EG"
/>`,
  };

  protected readonly code19 = {
    angular: `<ui-pie-chart
  dir="rtl"
  label="الطلبات مع الأسماء"
  [rows]="channelsArabic"
  name="name"
  value="orders"
  labels
  [height]="320"
  locale="ar-EG"
/>`,
    react: `<PieChart
  dir="rtl"
  label="الطلبات مع الأسماء"
  rows={channelsArabic}
  name="name"
  value="orders"
  labels
  height={320}
  locale="ar-EG"
/>`,
    vue: `<PieChart
  dir="rtl"
  label="الطلبات مع الأسماء"
  :rows="channelsArabic"
  name="name"
  value="orders"
  labels
  :height="320"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'More than five parts, or a close comparison',
      use: 'Bar chart',
      path: '/components/bar-chart',
    },
    {
      need: 'How the mix changes over time',
      use: 'Area chart',
      path: '/components/area-chart',
    },
    {
      need: 'One level inside a known range',
      use: 'Meter',
      path: '/components/meter',
    },
    {
      need: 'One number and how it changed',
      use: 'Stat',
      path: '/components/stat',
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
      description: "Required. The row field with the slice's name.",
    },
    {
      name: 'value',
      type: 'string',
      description: 'Required. The row field with its number, zero or more.',
    },
    {
      name: 'donut',
      type: 'boolean',
      default: 'false',
      description: 'A hole in the middle.',
    },
    {
      name: 'half',
      type: 'boolean',
      default: 'false',
      description: 'Half a ring.',
    },
    {
      name: 'labels',
      type: 'boolean',
      default: 'false',
      description: 'Names and shares around it, where there is room.',
    },
    {
      name: 'center',
      type: 'string',
      description: 'Text in the middle of a donut.',
    },
    {
      name: 'centerText',
      type: 'string',
      description: 'A second, quieter line under it.',
    },
    {
      name: 'highlight',
      type: 'string',
      description:
        'The name of the slice to bring forward; the others turn grey.',
    },
    {
      name: 'sort',
      type: "'value' | 'none'",
      default: "'value'",
      description: 'Biggest first, or the order of the rows.',
    },
    {
      name: 'maxSlices',
      type: 'number',
      default: '5',
      description: 'How many slices before the rest join into one.',
    },
    {
      name: 'otherLabel',
      type: 'string',
      description:
        'The name of the slice that joins the rest. Defaults to Other.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a value, in the tooltip and the table.',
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
      name: 'shareLabel',
      type: 'string',
      description: 'Names the third. Defaults to Share.',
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
