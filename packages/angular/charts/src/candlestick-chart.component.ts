import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import type { ChartReference, ChartX } from './chart-shared';
import { buildCandlestickChart } from './candlestick-chart-core';

/**
 * Where a price opened, closed, and how far it went, each day.
 *
 * ```html
 * <ui-candlestick-chart label="Orders" [rows]="rows" x="date" />
 * ```
 */
@Component({
  selector: 'ui-candlestick-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class CandlestickChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly x = input.required<string>();
  readonly open = input('open');
  readonly high = input('high');
  readonly low = input('low');
  readonly close = input('close');
  readonly average = input<number>();
  readonly references = input<readonly ChartReference[]>([]);
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly formatX = input<(x: ChartX) => string>();
  readonly formatY = input<(y: number) => string>();

  protected readonly model = computed(() =>
    buildCandlestickChart({
      ...this.rowOptions(),
      words: this.words(),
      x: this.x(),
      open: this.open(),
      high: this.high(),
      low: this.low(),
      close: this.close(),
      average: this.average(),
      references: this.references(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      formatX: this.formatX(),
      formatY: this.formatY(),
    }),
  );
}
