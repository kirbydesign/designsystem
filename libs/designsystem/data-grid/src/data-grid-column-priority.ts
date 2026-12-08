import type { CellData, Column, RowData, TableFeatures } from '@tanstack/angular-table';

/**
 * A column width as a CSS length. Use `rem`, so the width grows with the user's text size; use
 * `px` only for content that doesn't scale with text.
 */
export type KirbyDataGridColumnWidth = `${number}rem` | `${number}px`;

declare module '@tanstack/angular-table' {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    /**
     * When the columns don't fit, columns are hidden one at a time, the highest priority number
     * first. 1 is the most important; give each column its own priority. Columns without a
     * priority are never hidden.
     */
    priority?: number;
    /**
     * The narrowest the column may be, for example `'10rem'`. Used to decide whether the columns
     * fit, and applied as the column's minimum width.
     */
    minWidth?: KirbyDataGridColumnWidth;
  }
}

interface KirbyColumnMeta {
  priority?: number;
  minWidth?: KirbyDataGridColumnWidth;
}

// In generic code TanStack types meta as possibly `object`, since a table can scope its own meta
// type; the Kirby properties are read through this.
const kirbyMeta = (column: { columnDef: { meta?: unknown } }) =>
  column.columnDef.meta as KirbyColumnMeta | undefined;

/** Assumed for columns without a `minWidth` when deciding whether the columns fit. */
export const DEFAULT_COLUMN_MIN_WIDTH: KirbyDataGridColumnWidth = '7.5rem';

/** Converts a column width to pixels, given the current size of 1rem in pixels. */
export function toPixels(width: KirbyDataGridColumnWidth, remInPixels: number): number {
  const value = parseFloat(width);
  return width.endsWith('rem') ? value * remInPixels : value;
}

export function getColumnPriority<TFeatures extends TableFeatures, TData extends RowData>(
  column: Column<TFeatures, TData, unknown>
): number | undefined {
  return kirbyMeta(column)?.priority;
}

export function getColumnMinWidth<TFeatures extends TableFeatures, TData extends RowData>(
  column: Column<TFeatures, TData, unknown>,
  remInPixels: number
): number {
  return toPixels(getDeclaredMinWidth(column) ?? DEFAULT_COLUMN_MIN_WIDTH, remInPixels);
}

export function getDeclaredMinWidth(column: {
  columnDef: { meta?: unknown };
}): KirbyDataGridColumnWidth | undefined {
  return kirbyMeta(column)?.minWidth;
}

/**
 * The columns to hide so the rest fit in `availableWidth` (in pixels): one at a time, the
 * highest priority number first, until the sum of the remaining minimum widths fits.
 */
export function columnsToHide<TFeatures extends TableFeatures, TData extends RowData>(
  columns: Column<TFeatures, TData, unknown>[],
  availableWidth: number,
  remInPixels: number
): Set<string> {
  const hidden = new Set<string>();
  const minWidth = (column: Column<TFeatures, TData, unknown>) =>
    getColumnMinWidth(column, remInPixels);
  let total = columns.reduce((sum, column) => sum + minWidth(column), 0);

  // If two columns share a priority, the rightmost goes first, as in Tabulator and DataTables.
  const candidates = columns
    .map((column, index) => ({ column, index, priority: getColumnPriority(column) }))
    .filter((candidate) => candidate.priority !== undefined)
    .sort((a, b) => b.priority! - a.priority! || b.index - a.index);

  for (const { column } of candidates) {
    if (total <= availableWidth) break;
    hidden.add(column.id);
    total -= minWidth(column);
  }
  return hidden;
}
