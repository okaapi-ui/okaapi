import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildFunnelChart } from './funnel-chart-core';

/**
 * How many are left after each step.
 *
 * ```html
 * <ui-funnel-chart label="Orders" [rows]="rows" name="step" value="people" />
 * ```
 */
@Component({
  selector: 'ui-funnel-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class FunnelChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly name = input.required<string>();
  readonly value = input.required<string>();
  readonly highlight = input<string>();
  readonly formatValue = input<(value: number) => string>();
  readonly nameLabel = input<string>();
  readonly valueLabel = input<string>();

  protected readonly model = computed(() =>
    buildFunnelChart({
      ...this.rowOptions(),
      words: this.words(),
      name: this.name(),
      value: this.value(),
      highlight: this.highlight(),
      formatValue: this.formatValue(),
      nameLabel: this.nameLabel(),
      valueLabel: this.valueLabel(),
    }),
  );
}
