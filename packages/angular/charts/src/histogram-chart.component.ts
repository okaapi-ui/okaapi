import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import type { ChartReference } from './chart-shared';
import { buildHistogramChart } from './histogram-chart-core';

/**
 * How many values fall in each range.
 *
 * ```html
 * <ui-histogram-chart label="Orders" [rows]="rows" value="minutes" />
 * ```
 */
@Component({
  selector: 'ui-histogram-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class HistogramChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly value = input.required<string>();
  readonly bins = input<number>();
  readonly median = input(false, { transform: booleanAttribute });
  readonly references = input<readonly ChartReference[]>([]);
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly formatValue = input<(value: number) => string>();

  protected readonly model = computed(() =>
    buildHistogramChart({
      ...this.rowOptions(),
      words: this.words(),
      value: this.value(),
      bins: this.bins(),
      median: this.median(),
      references: this.references(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      formatValue: this.formatValue(),
    }),
  );
}
