import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import type { ChartSeries, ChartX } from './chart-shared';
import { buildRadarChart } from './radar-chart-core';

/**
 * Several measures of one thing, or of two or three, around a circle.
 *
 * ```html
 * <ui-radar-chart label="Orders" [rows]="rows" x="skill" [series]="series" />
 * ```
 */
@Component({
  selector: 'ui-radar-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class RadarChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly x = input.required<string>();
  readonly series = input.required<readonly ChartSeries[]>();
  readonly max = input<number>();
  readonly levels = input(4);
  readonly filled = input(true);
  readonly highlight = input<string>();
  readonly xLabel = input<string>();
  readonly formatX = input<(x: ChartX) => string>();
  readonly formatY = input<(y: number) => string>();

  protected readonly model = computed(() =>
    buildRadarChart({
      ...this.rowOptions(),
      x: this.x(),
      series: this.series(),
      max: this.max(),
      levels: this.levels(),
      filled: this.filled(),
      highlight: this.highlight(),
      xLabel: this.xLabel(),
      formatX: this.formatX(),
      formatY: this.formatY(),
    }),
  );
}
