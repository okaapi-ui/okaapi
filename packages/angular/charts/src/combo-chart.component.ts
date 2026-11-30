import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import type { ChartReference, LineCurve, ChartX } from './chart-shared';
import { buildComboChart, type ComboSeries } from './combo-chart-core';

/**
 * Bars with a line over them, on one scale: what happened beside what it is measured against.
 *
 * ```html
 * <ui-combo-chart label="Orders" [rows]="rows" x="month" [series]="series" />
 * ```
 */
@Component({
  selector: 'ui-combo-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class ComboChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly x = input.required<string>();
  readonly series = input.required<readonly ComboSeries[]>();
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly curve = input<LineCurve>('straight');
  readonly references = input<readonly ChartReference[]>([]);
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly yMin = input<number>();
  readonly yMax = input<number>();
  readonly formatX = input<(x: ChartX) => string>();
  readonly formatY = input<(y: number) => string>();

  protected readonly model = computed(() =>
    buildComboChart({
      ...this.rowOptions(),
      x: this.x(),
      series: this.series(),
      stacked: this.stacked(),
      curve: this.curve(),
      references: this.references(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      yMin: this.yMin(),
      yMax: this.yMax(),
      formatX: this.formatX(),
      formatY: this.formatY(),
    }),
  );
}
