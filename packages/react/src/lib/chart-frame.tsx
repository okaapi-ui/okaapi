'use client';

import { Chart } from '@tanstack/charts/react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale } from 'react-aria-components';
import { rtlArrows } from './chart-shared.js';
import type { ChartModel, LegendItem } from './chart-shared.js';
import { cx } from './class-names.js';
import { useUiLabels } from './labels.js';

/** What every chart takes around its drawing. */
export interface ChartFrameProps<T extends object> {
  /** Names the chart. Shown above it unless `hideLabel`. */
  label: string;
  description?: string;
  hideLabel?: boolean;
  height?: number;
  /** Keys of the series that are switched off. */
  hidden?: readonly string[];
  /** Called with the keys of the series that are off; pass them back in `hidden`. */
  onHiddenChange?: (hidden: string[]) => void;
  /** The legend's names become buttons that switch series on and off. */
  toggle?: boolean;
  legend?: boolean;
  /** The button that shows the numbers as a table. */
  table?: boolean;
  /** Textures over the colours of bars, areas and slices. */
  patterns?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  /** For numbers and dates. Defaults to the language of the page. */
  locale?: string;
  /** Defaults to the direction of the page around it. */
  dir?: 'ltr' | 'rtl';
  /** The row under a click, Enter or Space. */
  onRowSelect?: (row: T) => void;
  className?: string;
}

const NONE: readonly string[] = [];

/** The state every chart keeps, and the options that come from it. */
export function useChart<T extends object>(props: ChartFrameProps<T>) {
  const { locale: pageLocale } = useLocale();
  const words = useUiLabels();
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [pageRtl, setPageRtl] = useState(false);
  const [ownHidden, setOwnHidden] = useState(NONE);
  const { patterns = true, dir } = props;
  const hidden = props.hidden ?? ownHidden;
  const locale = props.locale ?? pageLocale;
  const rtl = dir ? dir === 'rtl' : pageRtl;

  useEffect(() => {
    if (root.current)
      setPageRtl(getComputedStyle(root.current).direction === 'rtl');
  }, [pageLocale]);

  const own = useMemo(
    () => ({ hidden, patterns, locale, rtl, id }),
    [hidden, patterns, locale, rtl, id],
  );
  const toggleSeries = (key: string) => {
    const next = hidden.includes(key)
      ? hidden.filter((k) => k !== key)
      : [...hidden, key];
    setOwnHidden(next);
    props.onHiddenChange?.(next);
  };
  return { props, own, words, id, root, toggleSeries };
}

function Key({ item }: { item: LegendItem }) {
  return (
    <>
      <svg className="ui-chart__swatch" viewBox="0 0 28 12" aria-hidden="true">
        {item.mark ? (
          <path
            d={item.mark.d}
            fill={item.mark.fill}
            stroke={item.mark.stroke}
            className="ui-chart__mark"
          />
        ) : item.shape === 'line' ? (
          <path
            d="M2 6H26"
            stroke={item.color}
            strokeDasharray={item.dash || undefined}
          />
        ) : (
          <rect x="2" width="24" height="12" rx="2" fill={item.fill} />
        )}
      </svg>
      {item.label}
    </>
  );
}

const SHAPES = {
  stripes: <path d="M-2 2L2 -2M0 8L8 0M6 10L10 6" />,
  dots: <circle cx="4" cy="4" r="1.6" />,
  grid: <path d="M0 4H8M4 0V8" />,
};

/** The frame every chart has: its name, the legend, the drawing, and the same numbers as a table. */
export function ChartFrame<T extends object>({
  chart,
  model,
}: {
  chart: ReturnType<typeof useChart<T>>;
  model: ChartModel;
}) {
  const { props, words, id, root, toggleSeries } = chart;
  const { label, description, height = 280, table = true, loading } = props;
  const [asTable, setAsTable] = useState(false);

  const head = (
    <div className="ui-chart__head">
      <div className={props.hideLabel ? 'ui-visually-hidden' : undefined}>
        <div className="ui-chart__label" id={id}>
          {label}
        </div>
        {description && <p className="ui-chart__text">{description}</p>}
      </div>
      {table && !loading && !model.empty && (
        <label className="ui-switch ui-chart__switch">
          {words.chartTable}
          <input
            type="checkbox"
            role="switch"
            className="ui-switch__input"
            aria-describedby={id}
            checked={asTable}
            onChange={() => setAsTable(!asTable)}
          />
        </label>
      )}
    </div>
  );

  const legend = (
    <ul className="ui-chart__legend">
      {model.legend.map((item) => (
        <li key={item.key}>
          {props.toggle ? (
            <button
              type="button"
              className="ui-chart__key"
              aria-pressed={!item.hidden}
              onClick={() => toggleSeries(item.key)}
            >
              <Key item={item} />
            </button>
          ) : (
            <span className="ui-chart__key">
              <Key item={item} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  const dataTable = () => (
    <div
      className="ui-table-wrap ui-chart__table"
      // The box scrolls, so the keyboard has to reach it.
      tabIndex={0}
      role="region"
      aria-label={label}
      style={{ maxBlockSize: Math.max(height, 240) }}
    >
      <table className="ui-table">
        <caption className="ui-visually-hidden">{label}</caption>
        <thead>
          <tr>
            {model.table.head.map((name, i) =>
              i === 0 && !name ? (
                <td key={i} />
              ) : (
                <th
                  key={i}
                  scope="col"
                  className={i ? 'ui-table__cell--end' : undefined}
                >
                  {name}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {model.table.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, i) =>
                i ? (
                  <td key={i} className="ui-table__cell--end">
                    {cell}
                  </td>
                ) : (
                  <th key={i} scope="row">
                    {cell}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const plot = () => (
    <div className="ui-chart__plot" style={{ minBlockSize: height }}>
      <Chart
        definition={model.definition}
        ariaLabel={model.summary ? `${label}: ${model.summary}` : label}
        ariaDescription={description}
        height={height}
        initialWidth={model.sparkline ? 160 : 640}
        onSelect={(point) => {
          if (!point) return;
          const row = model.rowOf
            ? model.rowOf(point.datum)
            : (point.datum.row as object | undefined);
          if (row) props.onRowSelect?.(row as T);
        }}
      />
    </div>
  );

  const state = loading ? (
    <p
      className="ui-chart__state ui-chart__state--loading"
      role="status"
      style={{ blockSize: height }}
    >
      {words.loading}
    </p>
  ) : model.empty ? (
    <p className="ui-chart__state" style={{ blockSize: height }}>
      {props.emptyMessage ?? words.noResults}
    </p>
  ) : null;

  return (
    <div
      ref={root}
      className={cx(
        'ui-chart',
        model.sparkline && 'ui-chart--sparkline',
        props.className,
      )}
      dir={props.dir}
      aria-busy={loading || undefined}
      onKeyDownCapture={(event) => rtlArrows(event.nativeEvent, model.definition)}
    >
      {model.patterns.length > 0 && (
        <svg className="ui-chart__patterns" aria-hidden="true">
          {model.patterns.map((pattern) => (
            <pattern
              key={pattern.id}
              id={pattern.id}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <rect width="8" height="8" fill={pattern.color} />
              {SHAPES[pattern.kind]}
            </pattern>
          ))}
        </svg>
      )}
      {!model.sparkline && head}
      {!model.sparkline &&
        !model.empty &&
        (props.legend ?? model.legendByDefault) &&
        legend}
      {state ?? (asTable ? dataTable() : plot())}
    </div>
  );
}
