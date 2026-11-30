import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildBoxChart } from './box-chart-core';

/**
 * How values spread in each group: the middle, the middle half, and the ends.
 *
 * ```html
 * <ui-box-chart label="Orders" [rows]="rows" group="branch" value="minutes" />
 * ```
 */
@Component({
  selector: 'ui-box-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class BoxChartComponent<T extends object = object> extends RowsChart<T> {
  readonly group = input.required<string>();
  readonly value = input.required<string>();
  readonly outliers = input(true);
  readonly highlight = input<string>();
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly yMin = input<number>();
  readonly yMax = input<number>();
  readonly formatValue = input<(value: number) => string>();

  protected readonly model = computed(() =>
    buildBoxChart({
      ...this.rowOptions(),
      words: this.words(),
      group: this.group(),
      value: this.value(),
      outliers: this.outliers(),
      highlight: this.highlight(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      yMin: this.yMin(),
      yMax: this.yMax(),
      formatValue: this.formatValue(),
    }),
  );
}
