import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { AxisChart, CHART_HOST, CHART_TEMPLATE } from './chart-base';
import type {
  ChartBand,
  ChartEvent,
  ChartReference,
  ChartX,
  LineCurve,
} from './chart-shared';
import {
  buildLineChart,
  type ChartRange,
  type LineSeries,
} from './line-chart-core';

/**
 * How values change over time or along a scale.
 *
 * ```html
 * <ui-line-chart label="Orders" [rows]="rows" x="month" [series]="series" />
 * ```
 */
@Component({
  selector: 'ui-line-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class LineChartComponent<
  T extends object = object,
> extends AxisChart<T> {
  override readonly series = input.required<readonly LineSeries[]>();
  readonly curve = input<LineCurve>('straight');
  /** A dot on every value. Defaults to on for up to 12 rows. */
  readonly points = input<boolean>();
  readonly connectGaps = input(false, { transform: booleanAttribute });
  readonly endLabels = input(false, { transform: booleanAttribute });
  readonly extremes = input(false, { transform: booleanAttribute });
  readonly references = input<readonly ChartReference[]>([]);
  readonly bands = input<readonly ChartBand[]>([]);
  readonly events = input<readonly ChartEvent[]>([]);
  readonly range = input<ChartRange>();
  readonly forecastFrom = input<ChartX>();
  /** A small line with no axes, for a card or a table cell. */
  readonly sparkline = input(false, { transform: booleanAttribute });

  protected readonly model = computed(() =>
    buildLineChart({
      ...this.axisOptions(),
      series: this.series(),
      curve: this.curve(),
      points: this.points(),
      connectGaps: this.connectGaps(),
      endLabels: this.endLabels(),
      extremes: this.extremes(),
      references: this.references(),
      bands: this.bands(),
      events: this.events(),
      range: this.range(),
      forecastFrom: this.forecastFrom(),
      sparkline: this.sparkline(),
    }),
  );
}
