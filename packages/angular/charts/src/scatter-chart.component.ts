import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import type { ChartReference } from './chart-shared';
import { buildScatterChart } from './scatter-chart-core';

/**
 * Two numbers for each thing, to see whether they go together. A third number makes bubbles.
 *
 * ```html
 * <ui-scatter-chart label="Orders" [rows]="rows" x="price" y="orders" />
 * ```
 */
@Component({
  selector: 'ui-scatter-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class ScatterChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly x = input.required<string>();
  readonly y = input.required<string>();
  readonly size = input<string>();
  readonly group = input<string>();
  readonly name = input<string>();
  readonly nameLabels = input(false, { transform: booleanAttribute });
  readonly trend = input(false, { transform: booleanAttribute });
  readonly highlight = input<string>();
  readonly xReferences = input<readonly ChartReference[]>([]);
  readonly yReferences = input<readonly ChartReference[]>([]);
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly sizeLabel = input<string>();
  readonly nameLabel = input<string>();
  readonly groupLabel = input<string>();
  readonly xMin = input<number>();
  readonly xMax = input<number>();
  readonly yMin = input<number>();
  readonly yMax = input<number>();
  readonly formatX = input<(x: number) => string>();
  readonly formatY = input<(y: number) => string>();
  readonly formatSize = input<(size: number) => string>();

  protected readonly model = computed(() =>
    buildScatterChart({
      ...this.rowOptions(),
      x: this.x(),
      y: this.y(),
      size: this.size(),
      group: this.group(),
      name: this.name(),
      nameLabels: this.nameLabels(),
      trend: this.trend(),
      highlight: this.highlight(),
      xReferences: this.xReferences(),
      yReferences: this.yReferences(),
      xLabel: this.xLabel(),
      yLabel: this.yLabel(),
      sizeLabel: this.sizeLabel(),
      nameLabel: this.nameLabel(),
      groupLabel: this.groupLabel(),
      xMin: this.xMin(),
      xMax: this.xMax(),
      yMin: this.yMin(),
      yMax: this.yMax(),
      formatX: this.formatX(),
      formatY: this.formatY(),
      formatSize: this.formatSize(),
    }),
  );
}
