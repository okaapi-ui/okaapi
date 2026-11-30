import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { buildBarChart, type BarLayout } from './bar-chart-core';
import { AxisChart, CHART_HOST, CHART_TEMPLATE } from './chart-base';
import type { ChartReference } from './chart-shared';

/**
 * Amounts to compare: side by side, stacked or as shares of a whole.
 *
 * ```html
 * <ui-bar-chart label="Orders" [rows]="rows" x="month" [series]="series" />
 * ```
 */
@Component({
  selector: 'ui-bar-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class BarChartComponent<T extends object = object> extends AxisChart<T> {
  readonly layout = input<BarLayout>('grouped');
  /** Bars run along the reading direction: for long names. */
  readonly horizontal = input(false, { transform: booleanAttribute });
  readonly sort = input<'ascending' | 'descending'>();
  /** Writes each value, or the total of each stack. Not for several bars side by side. */
  readonly valueLabels = input(false, { transform: booleanAttribute });
  readonly references = input<readonly ChartReference[]>([]);

  protected readonly model = computed(() =>
    buildBarChart({
      ...this.axisOptions(),
      layout: this.layout(),
      horizontal: this.horizontal(),
      sort: this.sort(),
      valueLabels: this.valueLabels(),
      references: this.references(),
    }),
  );
}
