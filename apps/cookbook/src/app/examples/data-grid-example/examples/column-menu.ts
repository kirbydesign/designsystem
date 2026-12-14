import { Component, linkedSignal, resource, signal } from '@angular/core';
import {
  Column,
  ColumnDef,
  columnFilteringFeature,
  ColumnFiltersState,
  FlexRender,
  functionalUpdate,
  injectTable,
  rowSortingFeature,
  SortingState,
  tableFeatures,
} from '@tanstack/angular-table';

import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardComponent } from '@kirbydesign/designsystem/card';
import {
  DataGridCellDirective,
  DataGridComponent,
  DataGridHeaderCellComponent,
  DataGridHeaderRowDirective,
  DataGridRowDirective,
  DataGridTableDirective,
} from '@kirbydesign/designsystem/data-grid';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { ItemComponent } from '@kirbydesign/designsystem/item';
import { MenuComponent } from '@kirbydesign/designsystem/menu';

type Payment = { id: string; recipient: string; status: string; amount: number };

// The filter value of the amount column; the status column filters on a plain string.
type AmountFilter = { min: number };

type FilterOption = { label: string; value: unknown };

const features = tableFeatures({ rowSortingFeature, columnFilteringFeature });

const columns: ColumnDef<typeof features, Payment>[] = [
  { accessorKey: 'recipient', header: 'Recipient' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'amount', header: 'Amount' },
];

// The filters each column's menu offers. Columns without options only sort.
const filterOptions: Record<string, FilterOption[]> = {
  status: [
    { label: 'Awaiting approval', value: 'Awaiting approval' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' },
  ],
  amount: [
    { label: 'Higher than 1.000', value: { min: 1000 } satisfies AmountFilter },
    { label: 'Higher than 10.000', value: { min: 10000 } satisfies AmountFilter },
  ],
};

const allPayments: Payment[] = [
  { id: '1', recipient: 'Acme A/S', status: 'Awaiting approval', amount: 12500 },
  { id: '2', recipient: 'Nordic Supplies ApS', status: 'Approved', amount: 3200.5 },
  { id: '3', recipient: 'Jensen & Co', status: 'Rejected', amount: 87 },
  { id: '4', recipient: 'Bager Hansen', status: 'Approved', amount: 450 },
  { id: '5', recipient: 'Østergaard Transport', status: 'Awaiting approval', amount: 23999 },
];

// Stands in for a backend that filters and sorts.
async function fetchPayments(
  sorting: SortingState,
  filters: ColumnFiltersState
): Promise<Payment[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const filtered = allPayments.filter((payment) =>
    filters.every(({ id, value }) =>
      id === 'amount'
        ? payment.amount > (value as AmountFilter).min
        : payment[id as keyof Payment] === value
    )
  );
  const [sort] = sorting;
  if (!sort) return filtered;
  const key = sort.id as keyof Payment;
  const direction = sort.desc ? -1 : 1;
  return [...filtered].sort((a, b) => (a[key] > b[key] ? 1 : -1) * direction);
}

const config = {
  selector: 'cookbook-data-grid-column-menu-example',
  template: `<kirby-card>
  <kirby-data-grid [table]="table" label="Payments">
    <table class="kirby-table" kirbyDataGridTable>
      <thead>
        @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
          <tr [kirbyDataGridHeaderRow]="headerGroup">
            @for (header of headerGroup.headers; track header.id) {
              <th [kirbyDataGridHeaderCell]="header">
                <div class="column-header">
                  <span>
                    <ng-container *flexRenderHeader="header; let value">{{ value }}</ng-container>
                  </span>
                  @if (header.column.getIsSorted(); as direction) {
                    <kirby-icon
                      size="xs"
                      [name]="direction === 'desc' ? 'arrow-down' : 'arrow-up'"
                    ></kirby-icon>
                  }
                  @if (header.column.getIsFiltered()) {
                    <kirby-icon size="xs" name="filter"></kirby-icon>
                  }
                  <kirby-menu class="column-menu" placement="bottom-end">
                    <button
                      kirby-button
                      attentionLevel="3"
                      size="sm"
                      [attr.aria-label]="'Options for ' + header.column.columnDef.header"
                    >
                      <kirby-icon name="more"></kirby-icon>
                    </button>
                    <kirby-item (click)="sort(header.column, false)">
                      <kirby-icon name="arrow-up" slot="start"></kirby-icon>
                      <p class="kirby-item-title">Sort ascending</p>
                    </kirby-item>
                    <kirby-item (click)="sort(header.column, true)">
                      <kirby-icon name="arrow-down" slot="start"></kirby-icon>
                      <p class="kirby-item-title">Sort descending</p>
                    </kirby-item>
                    @for (option of filterOptionsFor(header.column); track option.label) {
                      <kirby-item (click)="header.column.setFilterValue(option.value)">
                        <kirby-icon name="filter" slot="start"></kirby-icon>
                        <p class="kirby-item-title">{{ option.label }}</p>
                        @if (isActiveFilter(header.column, option)) {
                          <kirby-icon name="checkmark-selected" slot="end"></kirby-icon>
                        }
                      </kirby-item>
                    }
                    @if (header.column.getIsFiltered()) {
                      <kirby-item (click)="header.column.setFilterValue(undefined)">
                        <kirby-icon name="close" slot="start"></kirby-icon>
                        <p class="kirby-item-title">Clear filter</p>
                      </kirby-item>
                    }
                  </kirby-menu>
                </div>
              </th>
            }
          </tr>
        }
      </thead>
      <tbody>
        @for (row of table.getRowModel().rows; track row.id) {
          <tr [kirbyDataGridRow]="row">
            @for (cell of row.getAllCells(); track cell.id) {
              <td [kirbyDataGridCell]="cell">
                <ng-container *flexRenderCell="cell; let value">{{ value }}</ng-container>
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  </kirby-data-grid>
</kirby-card>`,
};

@Component({
  selector: config.selector,
  template: config.template,
  styles: `
    .column-header {
      display: flex;
      align-items: center;
      gap: var(--kirby-spacing-xxs);
    }

    .column-menu {
      margin-inline-start: auto;
    }
  `,
  imports: [
    CardComponent,
    ButtonComponent,
    IconComponent,
    ItemComponent,
    MenuComponent,
    DataGridComponent,
    DataGridTableDirective,
    DataGridHeaderRowDirective,
    DataGridHeaderCellComponent,
    DataGridRowDirective,
    DataGridCellDirective,
    FlexRender,
  ],
})
export class DataGridColumnMenuExampleComponent {
  template: string = config.template;

  readonly sorting = signal<SortingState>([]);
  readonly columnFilters = signal<ColumnFiltersState>([]);

  readonly page = resource({
    params: () => ({ sorting: this.sorting(), filters: this.columnFilters() }),
    loader: ({ params }) => fetchPayments(params.sorting, params.filters),
  });

  readonly payments = linkedSignal<Payment[] | undefined, Payment[]>({
    source: () => this.page.value(),
    computation: (page, previous) => page ?? previous?.value ?? [],
  });

  readonly table = injectTable(() => ({
    features,
    columns,
    data: this.payments(),
    getRowId: (payment) => payment.id,
    manualSorting: true,
    manualFiltering: true,
    // Sorting happens from the column menu, not by clicking the header: a sortable header
    // renders a button, and the menu's button can't sit inside it.
    enableSorting: false,
    state: { sorting: this.sorting(), columnFilters: this.columnFilters() },
    onSortingChange: (updater) => this.sorting.set(functionalUpdate(updater, this.sorting())),
    onColumnFiltersChange: (updater) =>
      this.columnFilters.set(functionalUpdate(updater, this.columnFilters())),
  }));

  sort(column: Column<typeof features, Payment, unknown>, desc: boolean): void {
    column.toggleSorting(desc);
  }

  filterOptionsFor(column: Column<typeof features, Payment, unknown>): FilterOption[] {
    return filterOptions[column.id] ?? [];
  }

  isActiveFilter(column: Column<typeof features, Payment, unknown>, option: FilterOption): boolean {
    return JSON.stringify(column.getFilterValue()) === JSON.stringify(option.value);
  }

  dataSnippet = `// The filters each column's menu offers. Columns without options only sort.
const filterOptions: Record<string, FilterOption[]> = {
  status: [
    { label: 'Awaiting approval', value: 'Awaiting approval' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' },
  ],
  amount: [
    { label: 'Higher than 1.000', value: { min: 1000 } },
    { label: 'Higher than 10.000', value: { min: 10000 } },
  ],
};

readonly table = injectTable(() => ({
  …
  manualSorting: true,
  manualFiltering: true,
  // Sorting happens from the column menu, not by clicking the header.
  enableSorting: false,
  …
}));

sort(column, desc: boolean): void {
  column.toggleSorting(desc);
}`;
}
