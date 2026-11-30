import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildHeatmapChart } from './heatmap-chart-core';

/**
 * Where a number is high or low across two lists, such as days and hours.
 *
 * ```html
 * <ui-heatmap-chart label="Orders" [rows]="rows" x="hour" y="day" value="orders" />
 * ```
 */
@Component({
  selector: 'ui-heatmap-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class HeatmapChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly x = input.required<string>();
  readonly y = input.required<string>();
  readonly value = input.required<string>();
  readonly valueLabels = input<boolean>();
  readonly steps = input<readonly number[]>();
  readonly xOrder = input<readonly string[]>();
  readonly yOrder = input<readonly string[]>();
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly formatX = input<(x: string) => string>();
  readonly formatY = input<(y: string) => string>();
  readonly formatValue = input<(value: number) => string>();

  protected readonly model = computed(() =>
    buildHeatmapChart({
      ...this.rowOptions(),
      x: this.x(),
      y: this.y(),
      value: this.value(),
      valueLabels: this.valueLabels(),
      steps: this.steps(),
      xOrder: this.xOrder(),
      yOrder: this.yOrder(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      formatX: this.formatX(),
      formatY: this.formatY(),
      formatValue: this.formatValue(),
    }),
  );
}
