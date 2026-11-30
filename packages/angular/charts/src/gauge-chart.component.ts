import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, ChartBase } from './chart-base';
import {
  buildGaugeChart,
  type GaugeTone,
  type GaugeZone,
} from './gauge-chart-core';

/**
 * One level inside a known range, as a ring. Meter is the same as a bar.
 *
 * ```html
 * <ui-gauge-chart label="Orders" [value]="72" />
 * ```
 */
@Component({
  selector: 'ui-gauge-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class GaugeChartComponent extends ChartBase<object> {
  readonly value = input.required<number>();
  readonly min = input(0);
  readonly max = input(100);
  readonly shape = input<'arc' | 'half' | 'ring'>('arc');
  readonly valueText = input<string>();
  readonly tone = input<GaugeTone>('neutral');
  readonly zones = input<readonly GaugeZone[]>([]);
  readonly target = input<{ value: number; label: string }>();
  readonly ends = input(true);
  readonly formatValue = input<(value: number) => string>();
  readonly valueLabel = input<string>();

  protected readonly model = computed(() =>
    buildGaugeChart({
      ...this.frameOptions(),
      label: this.label(),
      value: this.value(),
      min: this.min(),
      max: this.max(),
      shape: this.shape(),
      valueText: this.valueText(),
      tone: this.tone(),
      zones: this.zones(),
      target: this.target(),
      ends: this.ends(),
      formatValue: this.formatValue(),
      valueLabel: this.valueLabel() ?? this.words().chartValue,
    }),
  );
}
