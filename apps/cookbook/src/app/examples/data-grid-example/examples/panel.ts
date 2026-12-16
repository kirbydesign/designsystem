import { DecimalPipe } from '@angular/common';
import { Component, computed, linkedSignal, resource, signal } from '@angular/core';
import {
  ColumnDef,
  columnFilteringFeature,
  ColumnFiltersState,
  FlexRender,
  functionalUpdate,
  injectTable,
  rowSelectionFeature,
  RowSelectionState,
  rowSortingFeature,
  SortingState,
  tableFeatures,
} from '@tanstack/angular-table';

import { CardComponent } from '@kirbydesign/designsystem/card';
import {
  DataGridCellDirective,
  DataGridComponent,
  DataGridFooterComponent,
  DataGridHeaderCellComponent,
  DataGridHeaderRowDirective,
  DataGridPanelComponent,
  DataGridRowDirective,
  DataGridTableDirective,
  DataGridToolbarComponent,
  kirbyDataGridSelectionColumn,
} from '@kirbydesign/designsystem/data-grid';
import {
  SegmentedControlComponent,
  SegmentItem,
} from '@kirbydesign/designsystem/segmented-control';

type Payment = { id: string; recipient: string; status: string; amount: number };

const features = tableFeatures({ rowSortingFeature, columnFilteringFeature, rowSelectionFeature });

const columns: ColumnDef<typeof features, Payment>[] = [
  kirbyDataGridSelectionColumn({ rowLabel: (payment: Payment) => payment.recipient }),
  { accessorKey: 'recipient', header: 'Recipient' },
  { accessorKey: 'status', header: 'Status', enableSorting: false },
  { accessorKey: 'amount', header: 'Amount' },
];

const allPayments: Payment[] = [
  { id: '1', recipient: 'Acme A/S', status: 'Awaiting approval', amount: 12500 },
  { id: '2', recipient: 'Nordic Supplies ApS', status: 'Approved', amount: 3200.5 },
  { id: '3', recipient: 'Jensen & Co', status: 'Rejected', amount: 87 },
  { id: '4', recipient: 'Bager Hansen', status: 'Approved', amount: 450 },
  { id: '5', recipient: 'Østergaard Transport', status: 'Awaiting approval', amount: 23999 },
];

const ALL = 'all';

// No payment is cancelled, so that filter shows an empty result.
const statusItems: SegmentItem[] = [
  { id: ALL, text: 'All' },
  { id: 'Awaiting approval', text: 'Awaiting approval' },
  { id: 'Approved', text: 'Approved' },
  { id: 'Rejected', text: 'Rejected' },
  { id: 'Cancelled', text: 'Cancelled' },
];

// Stands in for a backend that filters and sorts: the grid renders the rows it receives.
async function fetchPayments(
  sorting: SortingState,
  filters: ColumnFiltersState
): Promise<Payment[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const filtered = allPayments.filter((payment) =>
    filters.every(({ id, value }) => payment[id as keyof Payment] === value)
  );
  const [sort] = sorting;
  if (!sort) return filtered;
  const key = sort.id as keyof Payment;
  const direction = sort.desc ? -1 : 1;
  return [...filtered].sort((a, b) => (a[key] > b[key] ? 1 : -1) * direction);
}

const config = {
  selector: 'cookbook-data-grid-panel-example',
  template: `<kirby-card>
  <kirby-data-grid [table]="table" label="Payments">
    <kirby-data-grid-toolbar>
      <kirby-segmented-control
        mode="chip"
        size="sm"
        [items]="statusItems"
        [selectedIndex]="0"
        (segmentSelect)="onStatusSelect($event)"
      ></kirby-segmented-control>
    </kirby-data-grid-toolbar>
    <table class="kirby-table" kirbyDataGridTable>
      <thead>
        @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
          <tr [kirbyDataGridHeaderRow]="headerGroup">
            @for (header of headerGroup.headers; track header.id) {
              <th [kirbyDataGridHeaderCell]="header">
                <ng-container *flexRenderHeader="header; let value">{{ value }}</ng-container>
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
    <kirby-data-grid-footer>
      {{ selectedCount() }} selected, {{ hiddenSelectedCount() }} not shown
    </kirby-data-grid-footer>
    <kirby-data-grid-panel [(open)]="panelOpen" label="Selected payments" [showCloseButton]="true">
      <h3>Selected payments</h3>
      <p>{{ selectedCount() }} payments, {{ hiddenSelectedCount() }} not shown</p>
      <p>Total: {{ selectedTotal() | number: '1.2-2' }}</p>
      <ul>
        @for (status of selectedByStatus(); track status.status) {
          <li>{{ status.status }}: {{ status.count }}, {{ status.total | number: '1.2-2' }}</li>
        }
      </ul>
    </kirby-data-grid-panel>
  </kirby-data-grid>
</kirby-card>`,
};

@Component({
  selector: config.selector,
  template: config.template,
  imports: [
    CardComponent,
    SegmentedControlComponent,
    DataGridComponent,
    DataGridToolbarComponent,
    DataGridFooterComponent,
    DataGridPanelComponent,
    DataGridTableDirective,
    DataGridHeaderRowDirective,
    DataGridHeaderCellComponent,
    DataGridRowDirective,
    DataGridCellDirective,
    FlexRender,
    DecimalPipe,
  ],
})
export class DataGridPanelExampleComponent {
  template: string = config.template;
  readonly statusItems = statusItems;

  readonly sorting = signal<SortingState>([]);
  readonly columnFilters = signal<ColumnFiltersState>([]);
  readonly rowSelection = signal<RowSelectionState>({});

  readonly page = resource({
    params: () => ({ sorting: this.sorting(), filters: this.columnFilters() }),
    loader: ({ params }) => fetchPayments(params.sorting, params.filters),
  });

  // Keeps showing the previous rows while the next page loads.
  readonly payments = linkedSignal<Payment[] | undefined, Payment[]>({
    source: () => this.page.value(),
    computation: (page, previous) => page ?? previous?.value ?? [],
  });

  readonly table = injectTable(() => ({
    features,
    columns,
    data: this.payments(),
    getRowId: (payment) => payment.id,
    enableRowSelection: (row) => row.original.status !== 'Rejected',
    manualSorting: true,
    manualFiltering: true,
    enableMultiSort: false,
    enableSortingRemoval: false,
    sortDescFirst: false,
    state: {
      sorting: this.sorting(),
      columnFilters: this.columnFilters(),
      rowSelection: this.rowSelection(),
    },
    onSortingChange: (updater) => this.sorting.set(functionalUpdate(updater, this.sorting())),
    onColumnFiltersChange: (updater) =>
      this.columnFilters.set(functionalUpdate(updater, this.columnFilters())),
    onRowSelectionChange: (updater) =>
      this.rowSelection.set(functionalUpdate(updater, this.rowSelection())),
  }));

  // Selection is keyed by row ID, so rows the filter hides stay selected.
  readonly selectedCount = computed(() => Object.keys(this.rowSelection()).length);
  readonly hiddenSelectedCount = computed(() => {
    const shown = new Set(this.payments().map((payment) => payment.id));
    return Object.keys(this.rowSelection()).filter((id) => !shown.has(id)).length;
  });

  // Opens on the first selection and closes when the selection is cleared. A user who closes
  // the panel sees it again on the next selection change. Opening doesn't move focus, so
  // keyboard users can keep selecting rows.
  readonly panelOpen = linkedSignal(() => this.selectedCount() > 0);

  // The selection holds IDs, and filtered-away payments aren't loaded. A real app gets these
  // totals from its own data or the backend; the example looks the payments up in its fake data.
  readonly selectedPayments = computed(() =>
    allPayments.filter((payment) => this.rowSelection()[payment.id])
  );
  readonly selectedTotal = computed(() =>
    this.selectedPayments().reduce((sum, payment) => sum + payment.amount, 0)
  );
  readonly selectedByStatus = computed(() => {
    const byStatus = new Map<string, { status: string; count: number; total: number }>();
    for (const payment of this.selectedPayments()) {
      const entry = byStatus.get(payment.status) ?? { status: payment.status, count: 0, total: 0 };
      entry.count++;
      entry.total += payment.amount;
      byStatus.set(payment.status, entry);
    }
    return [...byStatus.values()];
  });

  onStatusSelect(item: SegmentItem): void {
    this.table.getColumn('status')?.setFilterValue(item.id === ALL ? undefined : item.id);
  }

  dataSnippet = `// Opens on the first selection and closes when the selection is cleared.
readonly panelOpen = linkedSignal(() => this.selectedCount() > 0);

// The selection holds IDs. Get the totals from your own data or the backend.
readonly selectedPayments = computed(() =>
  allPayments.filter((payment) => this.rowSelection()[payment.id])
);
readonly selectedTotal = computed(() =>
  this.selectedPayments().reduce((sum, payment) => sum + payment.amount, 0)
);`;
}
