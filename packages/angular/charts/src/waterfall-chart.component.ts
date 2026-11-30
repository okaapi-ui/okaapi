import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildWaterfallChart } from './waterfall-chart-core';

/**
 * How a total is reached, step by step, up and down.
 *
 * ```html
 * <ui-waterfall-chart label="Orders" [rows]="rows" name="step" value="amount" />
 * ```
 */
@Component({
  selector: 'ui-waterfall-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class WaterfallChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly name = input.required<string>();
  readonly value = input.required<string>();
  readonly total = input<string>();
  readonly valueLabels = input(true);
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly formatValue = input<(value: number) => string>();

  protected readonly model = computed(() =>
    buildWaterfallChart({
      ...this.rowOptions(),
      words: this.words(),
      name: this.name(),
      value: this.value(),
      total: this.total(),
      valueLabels: this.valueLabels(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      formatValue: this.formatValue(),
    }),
  );
}
