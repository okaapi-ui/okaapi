import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Chart } from '@tanstack/charts/angular';
import { CHART_HOST, CHART_TEMPLATE, RowsChart } from './chart-base';
import { buildPieChart } from './pie-chart-core';

/**
 * Parts of one whole, up to five: the rest join into one slice. A pie, a donut or half a ring.
 *
 * ```html
 * <ui-pie-chart label="Orders" [rows]="rows" name="channel" value="orders" />
 * ```
 */
@Component({
  selector: 'ui-pie-chart',
  imports: [Chart],
  host: CHART_HOST,
  template: CHART_TEMPLATE,
})
export class PieChartComponent<T extends object = object> extends RowsChart<T> {
  /** The row field with the slice's name. */
  readonly name = input.required<string>();
  /** The row field with its number, zero or more. */
  readonly value = input.required<string>();
  readonly donut = input(false, { transform: booleanAttribute });
  readonly half = input(false, { transform: booleanAttribute });
  /** Names and shares around the pie, where there is room. */
  readonly labels = input(false, { transform: booleanAttribute });
  /** Text in the middle of a donut. */
  readonly center = input<string>();
  readonly centerText = input<string>();
  /** The name of the slice to bring forward; the others turn grey. */
  readonly highlight = input<string>();
  readonly sort = input<'value' | 'none'>('value');
  readonly maxSlices = input(5);
  readonly otherLabel = input<string>();
  readonly formatValue = input<(value: number) => string>();
  readonly nameLabel = input<string>();
  readonly valueLabel = input<string>();
  readonly shareLabel = input<string>();

  protected readonly model = computed(() =>
    buildPieChart({
      ...this.rowOptions(),
      name: this.name(),
      value: this.value(),
      donut: this.donut(),
      half: this.half(),
      labels: this.labels(),
      center: this.center(),
      centerText: this.centerText(),
      highlight: this.highlight(),
      sort: this.sort(),
      maxSlices: this.maxSlices(),
      otherLabel: this.otherLabel() ?? this.words().chartOther,
      formatValue: this.formatValue(),
      nameLabel: this.nameLabel(),
      valueLabel: this.valueLabel() ?? this.words().chartValue,
      shareLabel: this.shareLabel() ?? this.words().chartShare,
    }),
  );
}
