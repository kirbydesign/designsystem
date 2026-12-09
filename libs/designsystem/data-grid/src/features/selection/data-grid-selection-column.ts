import { ColumnDef, flexRenderComponent, RowData } from '@tanstack/angular-table';
import type {
  columnVisibilityFeature,
  rowSelectionFeature,
  rowSortingFeature,
} from '@tanstack/angular-table';

import { DataGridRowCheckboxComponent } from './data-grid-row-checkbox.component';
import { DataGridSelectAllCheckboxComponent } from './data-grid-select-all-checkbox.component';
import { SelectionFeatures } from './data-grid-selection.shared';

// The features the selection column's own options refer to; options for features a table
// doesn't register are ignored by TanStack. Type-only, so none of them end up in the bundle.
type SelectionColumnFeatures = {
  rowSelectionFeature: typeof rowSelectionFeature;
  rowSortingFeature: typeof rowSortingFeature;
  columnVisibilityFeature: typeof columnVisibilityFeature;
};

export interface KirbyDataGridSelectionColumnOptions<TData extends RowData> {
  /** Names the row in its checkbox's accessible name, for example "Select Acme A/S". */
  rowLabel: (row: TData) => string;
}

/**
 * A column with Kirby's selection checkboxes: select all in the header, one per row.
 * Which rows can be selected is decided by the table options, for example `enableRowSelection`.
 */
export function kirbyDataGridSelectionColumn<
  TFeatures extends SelectionFeatures,
  TData extends RowData,
>(options: KirbyDataGridSelectionColumnOptions<TData>): ColumnDef<TFeatures, TData> {
  const column: ColumnDef<SelectionColumnFeatures, TData> = {
    id: 'select',
    // As wide as the selection cell; no priority, so it is never hidden.
    meta: { minWidth: '44px' },
    enableSorting: false,
    enableHiding: false,
    header: () => flexRenderComponent(DataGridSelectAllCheckboxComponent),
    cell: ({ row }) =>
      flexRenderComponent(DataGridRowCheckboxComponent, {
        inputs: { label: options.rowLabel(row.original) },
      }),
  };
  // TypeScript can't relate a concrete column to a generic feature set, so the definition is
  // checked against SelectionColumnFeatures above and handed over as the consumer's type.
  return column as unknown as ColumnDef<TFeatures, TData>;
}
