import {
  afterRenderEffect,
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  output,
  signal,
  type Signal,
} from '@angular/core';
import { UI_LABELS } from '@okaapi-ui/angular';
import type { ChartPoint } from '@tanstack/charts';
import { rtlArrows } from './chart-shared';
import type { ChartModel, ChartSeries, ChartX } from './chart-shared';

let nextId = 0;

export const CHART_HOST = {
  '[class]': 'classes()',
  '[attr.aria-busy]': 'loading() || null',
};

/** The frame every chart has: its name, the legend, the drawing, and the same numbers as a table. */
export const CHART_TEMPLATE = `
  @if (model().patterns.length) {
    <svg class="ui-chart__patterns" aria-hidden="true">
      @for (pattern of model().patterns; track pattern.id) {
        <pattern [attr.id]="pattern.id" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" [attr.fill]="pattern.color" />
          @switch (pattern.kind) {
            @case ('stripes') { <path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" /> }
            @case ('dots') { <circle cx="4" cy="4" r="1.6" /> }
            @case ('grid') { <path d="M0 4H8M4 0V8" /> }
          }
        </pattern>
      }
    </svg>
  }
  @if (!model().sparkline) {
    <div class="ui-chart__head">
      <div [class.ui-visually-hidden]="hideLabel()">
        <div class="ui-chart__label" [id]="id">{{ label() }}</div>
        @if (description()) {
          <p class="ui-chart__text">{{ description() }}</p>
        }
      </div>
      @if (table() && !loading() && !model().empty) {
        <label class="ui-switch ui-chart__switch">
          {{ words().chartTable }}
          <input
            type="checkbox"
            role="switch"
            class="ui-switch__input"
            [attr.aria-describedby]="id"
            [checked]="asTable()"
            (change)="asTable.set(!asTable())"
          />
        </label>
      }
    </div>
    @if (showLegend()) {
      <ul class="ui-chart__legend">
        @for (item of model().legend; track item.key) {
          <li>
            @if (toggle()) {
              <button
                type="button"
                class="ui-chart__key"
                [attr.aria-pressed]="!item.hidden"
                (click)="toggleSeries(item.key)"
              >
                <svg class="ui-chart__swatch" viewBox="0 0 28 12" aria-hidden="true">
                  @if (item.mark; as mark) {
                    <path [attr.d]="mark.d" [attr.fill]="mark.fill" [attr.stroke]="mark.stroke" class="ui-chart__mark" />
                  } @else if (item.shape === 'line') {
                    <path d="M2 6H26" [attr.stroke]="item.color" [attr.stroke-dasharray]="item.dash || null" />
                  } @else {
                    <rect x="2" width="24" height="12" rx="2" [attr.fill]="item.fill" />
                  }
                </svg>
                {{ item.label }}
              </button>
            } @else {
              <span class="ui-chart__key">
                <svg class="ui-chart__swatch" viewBox="0 0 28 12" aria-hidden="true">
                  @if (item.mark; as mark) {
                    <path [attr.d]="mark.d" [attr.fill]="mark.fill" [attr.stroke]="mark.stroke" class="ui-chart__mark" />
                  } @else if (item.shape === 'line') {
                    <path d="M2 6H26" [attr.stroke]="item.color" [attr.stroke-dasharray]="item.dash || null" />
                  } @else {
                    <rect x="2" width="24" height="12" rx="2" [attr.fill]="item.fill" />
                  }
                </svg>
                {{ item.label }}
              </span>
            }
          </li>
        }
      </ul>
    }
  }
  @if (loading()) {
    <p class="ui-chart__state ui-chart__state--loading" role="status" [style.block-size.px]="height()">{{ words().loading }}</p>
  } @else if (model().empty) {
    <p class="ui-chart__state" [style.block-size.px]="height()">{{ emptyMessage() ?? words().noResults }}</p>
  } @else if (asTable()) {
    <div
      class="ui-table-wrap ui-chart__table"
      tabindex="0"
      role="region"
      [attr.aria-label]="label()"
      [style.max-block-size.px]="tableHeight()"
    >
      <table class="ui-table">
        <caption class="ui-visually-hidden">{{ label() }}</caption>
        <thead>
          <tr>
            @for (name of model().table.head; track $index; let i = $index) {
              @if (i === 0 && !name) {
                <td></td>
              } @else {
                <th scope="col" [class.ui-table__cell--end]="i > 0">{{ name }}</th>
              }
            }
          </tr>
        </thead>
        <tbody>
          @for (row of model().table.rows; track $index) {
            <tr>
              @for (cell of row; track $index; let i = $index) {
                @if (i === 0) {
                  <th scope="row">{{ cell }}</th>
                } @else {
                  <td class="ui-table__cell--end">{{ cell }}</td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  } @else {
    <div class="ui-chart__plot" [style.min-block-size.px]="height()">
      <tanstack-chart [options]="host()" />
    </div>
  }
`;

/** What every chart component takes and does around its drawing. */
@Directive()
export abstract class ChartBase<T extends object> {
  /** Names the chart. Shown above it unless hideLabel. */
  readonly label = input.required<string>();
  readonly description = input<string>();
  readonly hideLabel = input(false, { transform: booleanAttribute });
  readonly height = input(280);
  /** Keys of the series that are switched off. */
  readonly hidden = model<readonly string[]>([]);
  /** The legend's names become buttons that switch series on and off. */
  readonly toggle = input(false, { transform: booleanAttribute });
  readonly legend = input<boolean>();
  /** The button that shows the numbers as a table. */
  readonly table = input(true, { transform: booleanAttribute });
  readonly patterns = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyMessage = input<string>();
  /** For numbers and dates. Defaults to LOCALE_ID. */
  readonly locale = input<string>();
  /** Defaults to the direction of the page around it. */
  readonly dir = input<'ltr' | 'rtl'>();
  /** The row under a click, Enter or Space. */
  readonly rowSelect = output<T>();

  protected abstract readonly model: Signal<ChartModel>;
  protected readonly words = inject(UI_LABELS);
  private readonly localeId = inject(LOCALE_ID);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly id = `ui-chart-${nextId++}`;
  protected readonly asTable = signal(false);
  private readonly pageRtl = signal(false);

  protected readonly frameOptions = computed(() => ({
    hidden: this.hidden(),
    patterns: this.patterns(),
    locale: this.locale() ?? this.localeId,
    rtl: this.dir() ? this.dir() === 'rtl' : this.pageRtl(),
    id: this.id,
  }));
  protected readonly host = computed(() => ({
    definition: this.model().definition,
    ariaLabel: this.model().summary
      ? `${this.label()}: ${this.model().summary}`
      : this.label(),
    ariaDescription: this.description(),
    height: this.height(),
    initialWidth: this.model().sparkline ? 160 : 640,
    idPrefix: this.id,
    onSelect: (point: ChartPoint<{ row?: object }> | null) => {
      if (!point) return;
      const { rowOf } = this.model();
      const row = rowOf ? rowOf(point.datum) : point.datum.row;
      if (row) this.rowSelect.emit(row as T);
    },
  }));
  protected readonly showLegend = computed(
    () =>
      !this.model().empty && (this.legend() ?? this.model().legendByDefault),
  );
  protected readonly tableHeight = computed(() => Math.max(this.height(), 240));
  protected readonly classes = computed(() =>
    this.model().sparkline ? 'ui-chart ui-chart--sparkline' : 'ui-chart',
  );

  constructor() {
    this.element.addEventListener(
      'keydown',
      (event) => rtlArrows(event, this.model().definition),
      true,
    );
    afterRenderEffect(() => {
      this.frameOptions();
      this.pageRtl.set(getComputedStyle(this.element).direction === 'rtl');
    });
  }

  protected toggleSeries(key: string): void {
    const hidden = this.hidden();
    this.hidden.set(
      hidden.includes(key) ? hidden.filter((k) => k !== key) : [...hidden, key],
    );
  }
}

/** A chart drawn from rows. */
@Directive()
export abstract class RowsChart<T extends object> extends ChartBase<T> {
  readonly rows = input.required<readonly T[]>();

  protected readonly rowOptions = computed(() => ({
    ...this.frameOptions(),
    rows: this.rows(),
  }));
}

/** A chart with an axis along the bottom and one up the side. */
@Directive()
export abstract class AxisChart<T extends object> extends RowsChart<T> {
  /** The row field along the bottom: text, a number or a Date. */
  readonly x = input.required<string>();
  readonly series = input.required<readonly ChartSeries[]>();
  readonly highlight = input<string>();
  readonly xLabel = input<string>();
  readonly yLabel = input<string>();
  readonly yMin = input<number>();
  readonly yMax = input<number>();
  readonly formatX = input<(x: ChartX) => string>();
  readonly formatY = input<(y: number) => string>();

  protected readonly axisOptions = computed(() => ({
    ...this.rowOptions(),
    x: this.x(),
    series: this.series(),
    highlight: this.highlight(),
    xLabel: this.xLabel(),
    yLabel: this.yLabel(),
    yMin: this.yMin(),
    yMax: this.yMax(),
    formatX: this.formatX(),
    formatY: this.formatY(),
  }));
}
