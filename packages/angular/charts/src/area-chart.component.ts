import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { buildAreaChart, type AreaLayout } from './area-chart-core';
import { AxisChart, CHART_HOST, CHART_TEMPLATE } from './chart-base';
import type { ChartReference, LineCurve } from './chart-shared';

/**
 * How much, over time: one amount, or parts that add up to a whole.
 *
 * ```html
 * <ui-area-chart label="Orders" [rows]="rows" x="month" [series]="series" layout="stacked" />
 * ```
 */
@Component({
  selector: 'ui-area-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class AreaChartComponent<
  T extends object = object,
> extends AxisChart<T> {
  readonly layout = input<AreaLayout>('overlap');
  readonly curve = input<LineCurve>('straight');
  readonly references = input<readonly ChartReference[]>([]);

  protected readonly model = computed(() =>
    buildAreaChart({
      ...this.axisOptions(),
      layout: this.layout(),
      curve: this.curve(),
      references: this.references(),
    }),
  );
}
