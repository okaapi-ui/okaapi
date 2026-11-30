import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@okaapi-ui/angular';
import { GaugeChartComponent, type GaugeZone } from '@okaapi-ui/angular/charts';
import {
  AlternativesComponent,
  type Alternative,
} from '../shared/alternatives.component';
import { ApiTableComponent } from '../shared/api-table.component';
import { CodeBlockComponent } from '../shared/code-block.component';
import { ExampleComponent } from '../shared/example.component';
import { PageComponent } from '../shared/page.component';

@Component({
  selector: 'app-gauge-chart-page',
  imports: [
    PageComponent,
    ExampleComponent,
    ApiTableComponent,
    AlternativesComponent,
    CodeBlockComponent,
    GaugeChartComponent,
    ButtonComponent,
  ],
  template: `
    <app-page
      title="Gauge chart"
      lead="One level inside a known range, as a ring. The value is written in the middle and read with the name, so the colour only repeats it. For a list of levels use Meter: it takes less room."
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
        title="A level"
        description="Three quarters of a ring, with the ends of the scale."
        [code]="code1"
      >
        <ui-gauge-chart label="Delivery score" [value]="72" />
      </app-example>

      <app-example
        title="Half a ring"
        description="For a short, wide box."
        [code]="code2"
      >
        <ui-gauge-chart
          label="Delivery score, half"
          [value]="72"
          shape="half"
          [height]="220"
        />
      </app-example>

      <app-example
        title="A whole ring"
        description="For progress towards all of something."
        [code]="code3"
      >
        <ui-gauge-chart
          label="Orders delivered"
          [value]="86"
          shape="ring"
          valueText="86%"
          tone="success"
        />
      </app-example>

      <app-example
        title="Zones"
        description="Named parts of the scale. The name of the zone is written under the value."
        [code]="code4"
      >
        <ui-gauge-chart
          label="Delivery score, in zones"
          [value]="64"
          [zones]="zones"
        />
      </app-example>

      <app-example
        title="A target"
        description="A mark across the ring."
        [code]="code5"
      >
        <ui-gauge-chart
          label="Delivery score and the target"
          [value]="64"
          [target]="goal"
        />
      </app-example>

      <app-example title="Zones and a target" [code]="code6">
        <ui-gauge-chart
          label="Delivery score, zones and target"
          [value]="91"
          [zones]="zones"
          [target]="goal"
          shape="half"
          [height]="240"
        />
      </app-example>

      <app-example
        title="Your own range"
        description="Any range and any words."
        [code]="code7"
      >
        <ui-gauge-chart
          label="Storage"
          [value]="7.2"
          [max]="10"
          valueText="7.2 GB"
          [formatValue]="gigabytes"
          tone="warning"
        />
      </app-example>

      <app-example
        title="Tones"
        description="You choose the tone from the value: the gauge does not guess."
        [code]="code8"
      >
        <ui-gauge-chart
          label="SMS credit"
          [value]="12"
          tone="danger"
          [height]="220"
        />
      </app-example>

      <app-example title="Without the ends" [code]="code9">
        <ui-gauge-chart
          label="Delivery score, plain"
          [value]="72"
          [ends]="false"
          [height]="220"
        />
      </app-example>

      <app-example
        title="Side by side"
        description="For two or three levels."
        [code]="code10"
      >
        <div class="grid w-full gap-6 sm:grid-cols-3">
          <ui-gauge-chart
            label="Cairo"
            [value]="91"
            [height]="180"
          /><ui-gauge-chart
            label="Giza"
            [value]="64"
            [height]="180"
          /><ui-gauge-chart label="Tanta" [value]="38" [height]="180" />
        </div>
      </app-example>

      <app-example title="A value that changes" [code]="code11">
        <button ui-button variant="secondary" type="button" (click)="more()">
          Raise the score
        </button>
        <ui-gauge-chart label="Live score" [value]="score()" [zones]="zones" />
      </app-example>

      <app-example
        title="Loading"
        description="Keeps its place while the value arrives."
        [code]="code12"
      >
        <ui-gauge-chart
          label="Score, loading"
          [value]="0"
          loading
          [height]="160"
        />
      </app-example>

      <app-example
        title="In Arabic"
        description="Fills from right to left, with Arabic digits."
        [rtl]="true"
        [code]="code13"
      >
        <ui-gauge-chart
          dir="rtl"
          label="تقييم التوصيل"
          [value]="64"
          [zones]="zonesArabic"
          locale="ar-EG"
        />
      </app-example>

      <app-example title="In Arabic, half a ring" [rtl]="true" [code]="code14">
        <ui-gauge-chart
          dir="rtl"
          label="تقييم التوصيل، نصف دائرة"
          [value]="64"
          shape="half"
          [height]="220"
          locale="ar-EG"
        />
      </app-example>

      <app-alternatives [rows]="alternatives" />
      <app-api-table [rows]="api" />
    </app-page>
  `,
})
export class GaugeChartPageComponent {
  protected readonly usage = {
    angular: `import { GaugeChartComponent } from '@okaapi-ui/angular/charts';`,
    react: `import { GaugeChart } from '@okaapi-ui/react/charts';`,
    vue: `import { GaugeChart } from '@okaapi-ui/vue/charts';`,
    html: `<!-- Drawn with JavaScript: use Angular, React or Vue. The colours are tokens: --ui-chart-1 to --ui-chart-4 -->`,
  };

  protected readonly zones: GaugeZone[] = [
    { from: 0, to: 50, label: 'Low', tone: 'danger' },
    { from: 50, to: 80, label: 'Fair', tone: 'warning' },
    { from: 80, to: 100, label: 'Good', tone: 'success' },
  ];
  protected readonly zonesArabic: GaugeZone[] = [
    { from: 0, to: 50, label: 'منخفض', tone: 'danger' },
    { from: 50, to: 80, label: 'متوسط', tone: 'warning' },
    { from: 80, to: 100, label: 'جيد', tone: 'success' },
  ];
  protected readonly goal = { value: 80, label: 'Target' };
  protected readonly gigabytes = (v: number) => v + ' GB';
  protected readonly score = signal(64);
  protected more(): void {
    this.score.update((v) => (v >= 100 ? 10 : Math.min(v + 12, 100)));
  }

  protected readonly code1 = {
    angular: `<ui-gauge-chart label="Delivery score" [value]="72" />`,
    react: `<GaugeChart label="Delivery score" value={72} />`,
    vue: `<GaugeChart label="Delivery score" :value="72" />`,
  };

  protected readonly code2 = {
    angular: `<ui-gauge-chart
  label="Delivery score, half"
  [value]="72"
  shape="half"
  [height]="220"
/>`,
    react: `<GaugeChart
  label="Delivery score, half"
  value={72}
  shape="half"
  height={220}
/>`,
    vue: `<GaugeChart
  label="Delivery score, half"
  :value="72"
  shape="half"
  :height="220"
/>`,
  };

  protected readonly code3 = {
    angular: `<ui-gauge-chart
  label="Orders delivered"
  [value]="86"
  shape="ring"
  valueText="86%"
  tone="success"
/>`,
    react: `<GaugeChart
  label="Orders delivered"
  value={86}
  shape="ring"
  valueText="86%"
  tone="success"
/>`,
    vue: `<GaugeChart
  label="Orders delivered"
  :value="86"
  shape="ring"
  value-text="86%"
  tone="success"
/>`,
  };

  protected readonly code4 = {
    angular: `const zones = [
  { from: 0, to: 50, label: 'Low', tone: 'danger' },
  { from: 50, to: 80, label: 'Fair', tone: 'warning' },
  { from: 80, to: 100, label: 'Good', tone: 'success' },
];

<ui-gauge-chart
  label="Delivery score, in zones"
  [value]="64"
  [zones]="zones"
/>`,
    react: `const zones = [
  { from: 0, to: 50, label: 'Low', tone: 'danger' },
  { from: 50, to: 80, label: 'Fair', tone: 'warning' },
  { from: 80, to: 100, label: 'Good', tone: 'success' },
];

<GaugeChart label="Delivery score, in zones" value={64} zones={zones} />`,
    vue: `const zones = [
  { from: 0, to: 50, label: 'Low', tone: 'danger' },
  { from: 50, to: 80, label: 'Fair', tone: 'warning' },
  { from: 80, to: 100, label: 'Good', tone: 'success' },
];

<GaugeChart label="Delivery score, in zones" :value="64" :zones="zones" />`,
  };

  protected readonly code5 = {
    angular: `const goal = { value: 80, label: 'Target' };

<ui-gauge-chart
  label="Delivery score and the target"
  [value]="64"
  [target]="goal"
/>`,
    react: `const goal = { value: 80, label: 'Target' };

<GaugeChart label="Delivery score and the target" value={64} target={goal} />`,
    vue: `const goal = { value: 80, label: 'Target' };

<GaugeChart
  label="Delivery score and the target"
  :value="64"
  :target="goal"
/>`,
  };

  protected readonly code6 = {
    angular: `<ui-gauge-chart
  label="Delivery score, zones and target"
  [value]="91"
  [zones]="zones"
  [target]="goal"
  shape="half"
  [height]="240"
/>`,
    react: `<GaugeChart
  label="Delivery score, zones and target"
  value={91}
  zones={zones}
  target={goal}
  shape="half"
  height={240}
/>`,
    vue: `<GaugeChart
  label="Delivery score, zones and target"
  :value="91"
  :zones="zones"
  :target="goal"
  shape="half"
  :height="240"
/>`,
  };

  protected readonly code7 = {
    angular: `<ui-gauge-chart
  label="Storage"
  [value]="7.2"
  [max]="10"
  valueText="7.2 GB"
  [formatValue]="gigabytes"
  tone="warning"
/>`,
    react: `<GaugeChart
  label="Storage"
  value={7.2}
  max={10}
  valueText="7.2 GB"
  formatValue={gigabytes}
  tone="warning"
/>`,
    vue: `<GaugeChart
  label="Storage"
  :value="7.2"
  :max="10"
  value-text="7.2 GB"
  :format-value="gigabytes"
  tone="warning"
/>`,
  };

  protected readonly code8 = {
    angular: `<ui-gauge-chart
  label="SMS credit"
  [value]="12"
  tone="danger"
  [height]="220"
/>`,
    react: `<GaugeChart label="SMS credit" value={12} tone="danger" height={220} />`,
    vue: `<GaugeChart label="SMS credit" :value="12" tone="danger" :height="220" />`,
  };

  protected readonly code9 = {
    angular: `<ui-gauge-chart
  label="Delivery score, plain"
  [value]="72"
  [ends]="false"
  [height]="220"
/>`,
    react: `<GaugeChart
  label="Delivery score, plain"
  value={72}
  ends={false}
  height={220}
/>`,
    vue: `<GaugeChart
  label="Delivery score, plain"
  :value="72"
  :ends="false"
  :height="220"
/>`,
  };

  protected readonly code10 = {
    angular: `<ui-gauge-chart label="Cairo" [value]="91" [height]="180" />`,
    react: `<GaugeChart label="Cairo" value={91} height={180} />`,
    vue: `<GaugeChart label="Cairo" :value="91" :height="180" />`,
  };

  protected readonly code11 = {
    angular: `<ui-gauge-chart label="Live score" [value]="score" [zones]="zones" />`,
    react: `<GaugeChart label="Live score" value={score} zones={zones} />`,
    vue: `<GaugeChart label="Live score" :value="score" :zones="zones" />`,
  };

  protected readonly code12 = {
    angular: `<ui-gauge-chart label="Score, loading" [value]="0" loading [height]="160" />`,
    react: `<GaugeChart label="Score, loading" value={0} loading height={160} />`,
    vue: `<GaugeChart label="Score, loading" :value="0" loading :height="160" />`,
  };

  protected readonly code13 = {
    angular: `<ui-gauge-chart
  dir="rtl"
  label="تقييم التوصيل"
  [value]="64"
  [zones]="zonesArabic"
  locale="ar-EG"
/>`,
    react: `<GaugeChart
  dir="rtl"
  label="تقييم التوصيل"
  value={64}
  zones={zonesArabic}
  locale="ar-EG"
/>`,
    vue: `<GaugeChart
  dir="rtl"
  label="تقييم التوصيل"
  :value="64"
  :zones="zonesArabic"
  locale="ar-EG"
/>`,
  };

  protected readonly code14 = {
    angular: `<ui-gauge-chart
  dir="rtl"
  label="تقييم التوصيل، نصف دائرة"
  [value]="64"
  shape="half"
  [height]="220"
  locale="ar-EG"
/>`,
    react: `<GaugeChart
  dir="rtl"
  label="تقييم التوصيل، نصف دائرة"
  value={64}
  shape="half"
  height={220}
  locale="ar-EG"
/>`,
    vue: `<GaugeChart
  dir="rtl"
  label="تقييم التوصيل، نصف دائرة"
  :value="64"
  shape="half"
  :height="220"
  locale="ar-EG"
/>`,
  };

  protected readonly alternatives: Alternative[] = [
    {
      need: 'Several levels, or little room',
      use: 'Meter',
      path: '/components/meter',
    },
    {
      need: 'Work that is still going',
      use: 'Progress',
      path: '/components/progress',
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
    { name: 'value', type: 'number', description: 'Required. The level now.' },
    {
      name: 'min',
      type: 'number',
      default: '0',
      description: 'The lowest level.',
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'The highest level.',
    },
    {
      name: 'shape',
      type: "'arc' | 'half' | 'ring'",
      default: "'arc'",
      description: 'Three quarters of a ring, half, or all of it.',
    },
    {
      name: 'valueText',
      type: 'string',
      description: 'The value in words. Defaults to the number.',
    },
    {
      name: 'tone',
      type: "'neutral' | 'success' | 'warning' | 'danger'",
      default: "'neutral'",
      description: 'Colour of the fill, when there are no zones.',
    },
    {
      name: 'zones',
      type: 'GaugeZone[]',
      default: '[]',
      description: 'Named parts of the scale: from, to, label and tone.',
    },
    {
      name: 'target',
      type: '{ value, label }',
      description: 'A mark across the ring.',
    },
    {
      name: 'ends',
      type: 'boolean',
      default: 'true',
      description: 'The lowest and highest value at the ends.',
    },
    {
      name: 'formatValue',
      type: '(value: number) => string',
      description: 'Writes a value.',
    },
    {
      name: 'valueLabel',
      type: 'string',
      description: 'Names the column of the table. Defaults to Value.',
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
    angular: [...this.shared],
    react: [...this.shared],
    vue: [...this.shared],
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
