import { Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildTreemapChart } from './treemap-chart-core';

/**
 * Parts of a whole as areas, in groups: for many parts.
 *
 * ```html
 * <ui-treemap-chart label="Orders" [rows]="rows" name="city" value="orders" group="region" />
 * ```
 */
@Component({
  selector: 'ui-treemap-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class TreemapChartComponent<
  T extends object = object,
> extends RowsChart<T> {
  readonly name = input.required<string>();
  readonly value = input.required<string>();
  readonly group = input<string>();
  readonly highlight = input<string>();
  readonly formatValue = input<(value: number) => string>();
  readonly nameLabel = input<string>();
  readonly groupLabel = input<string>();
  readonly valueLabel = input<string>();

  protected readonly model = computed(() =>
    buildTreemapChart({
      ...this.rowOptions(),
      words: this.words(),
      name: this.name(),
      value: this.value(),
      group: this.group(),
      highlight: this.highlight(),
      formatValue: this.formatValue(),
      nameLabel: this.nameLabel(),
      groupLabel: this.groupLabel(),
      valueLabel: this.valueLabel(),
    }),
  );
}
