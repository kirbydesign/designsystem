import { DecimalPipe } from '@angular/common';
import { Component, computed, linkedSignal, signal } from '@angular/core';
import {
  Column,
  ColumnDef,
  FlexRender,
  functionalUpdate,
  injectTable,
  rowSelectionFeature,
  RowSelectionState,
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
  kirbyDataGridSelectionColumn,
} from '@kirbydesign/designsystem/data-grid';

type Payment = {
  id: string;
  recipient: string;
  amount: number;
  status: string;
  date: string;
  reference: string;
};

const features = tableFeatures({ rowSelectionFeature });

// Each column has its own priority; 1 is the most important. Columns without a priority, like
// Recipient and the selection column, are never hidden. Widths in rem grow with the text size.
const columns: ColumnDef<typeof features, Payment>[] = [
  kirbyDataGridSelectionColumn({ rowLabel: (payment: Payment) => payment.recipient }),
  { accessorKey: 'recipient', header: 'Recipient', meta: { minWidth: '14rem' } },
  { accessorKey: 'amount', header: 'Amount', meta: { minWidth: '9rem', priority: 1 } },
  { accessorKey: 'status', header: 'Status', meta: { minWidth: '11rem', priority: 2 } },
  { accessorKey: 'date', header: 'Date', meta: { minWidth: '9rem', priority: 3 } },
  { accessorKey: 'reference', header: 'Reference', meta: { minWidth: '10rem', priority: 4 } },
];

const payments: Payment[] = [
  {
    id: '1',
    recipient: 'Acme A/S',
    amount: 12500,
    status: 'Awaiting approval',
    date: '2026-12-01',
    reference: 'INV-1042',
  },
  {
    id: '2',
    recipient: 'Nordic Supplies ApS',
    amount: 3200.5,
    status: 'Approved',
    date: '2026-12-02',
    reference: 'INV-1043',
  },
  {
    id: '3',
    recipient: 'Jensen & Co',
    amount: 87,
    status: 'Rejected',
    date: '2026-12-03',
    reference: 'INV-1044',
  },
];

const config = {
  selector: 'cookbook-data-grid-column-priority-example',
  template: `<kirby-card>
  <kirby-data-grid
    [table]="table"
    label="Payments"
    (hiddenColumnsChange)="hiddenColumns.set($event)"
  >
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
      @if (hiddenColumns().length) {
        Hidden columns:
        @for (column of hiddenColumns(); track column.id; let last = $last) {
          {{ column.columnDef.header }}{{ last ? '' : ',' }}
        }
      } @else {
        All columns are shown
      }
    </kirby-data-grid-footer>
    <kirby-data-grid-panel [(open)]="panelOpen" label="Selected payments" [showCloseButton]="true">
      <h3>Selected payments</h3>
      <p>{{ selectedPayments().length }} payments</p>
      <p>Total: {{ selectedTotal() | number: '1.2-2' }}</p>
    </kirby-data-grid-panel>
  </kirby-data-grid>
</kirby-card>`,
};

@Component({
  selector: config.selector,
  template: config.template,
  imports: [
    CardComponent,
    DataGridComponent,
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
export class DataGridColumnPriorityExampleComponent {
  template: string = config.template;

  readonly rowSelection = signal<RowSelectionState>({});

  // The columns hidden because they don't fit, for showing their data elsewhere.
  readonly hiddenColumns = signal<Column<typeof features, Payment, unknown>[]>([]);

  readonly selectedPayments = computed(() =>
    payments.filter((payment) => this.rowSelection()[payment.id])
  );
  readonly selectedTotal = computed(() =>
    this.selectedPayments().reduce((sum, payment) => sum + payment.amount, 0)
  );

  // Selecting a row opens the panel, which narrows the grid, so columns give way.
  readonly panelOpen = linkedSignal(() => this.selectedPayments().length > 0);

  readonly table = injectTable(() => ({
    features,
    columns,
    data: payments,
    getRowId: (payment) => payment.id,
    state: { rowSelection: this.rowSelection() },
    onRowSelectionChange: (updater) =>
      this.rowSelection.set(functionalUpdate(updater, this.rowSelection())),
  }));

  dataSnippet = `// Each column has its own priority; 1 is the most important. Columns without a priority, like
// Recipient and the selection column, are never hidden. Widths in rem grow with the text size.
const columns: ColumnDef<typeof features, Payment>[] = [
  kirbyDataGridSelectionColumn({ rowLabel: (payment: Payment) => payment.recipient }),
  { accessorKey: 'recipient', header: 'Recipient', meta: { minWidth: '14rem' } },
  { accessorKey: 'amount', header: 'Amount', meta: { minWidth: '9rem', priority: 1 } },
  { accessorKey: 'status', header: 'Status', meta: { minWidth: '11rem', priority: 2 } },
  { accessorKey: 'date', header: 'Date', meta: { minWidth: '9rem', priority: 3 } },
  { accessorKey: 'reference', header: 'Reference', meta: { minWidth: '10rem', priority: 4 } },
];

// The columns hidden because they don't fit, for showing their data elsewhere:
// <kirby-data-grid … (hiddenColumnsChange)="hiddenColumns.set($event)">
readonly hiddenColumns = signal<Column<typeof features, Payment, unknown>[]>([]);

// Selecting a row opens the panel, which narrows the grid, so columns give way.
readonly panelOpen = linkedSignal(() => this.selectedPayments().length > 0);`;
}
