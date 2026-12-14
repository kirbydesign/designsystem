import { Component, computed, Input, signal } from '@angular/core';
import { ColumnDef, FlexRender, injectTable, tableFeatures } from '@tanstack/angular-table';

import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardComponent } from '@kirbydesign/designsystem/card';
import {
  DataGridCellDirective,
  DataGridComponent,
  DataGridHeaderCellComponent,
  DataGridHeaderRowDirective,
  DataGridPanelComponent,
  DataGridRowDirective,
  DataGridTableDirective,
  DataGridToolbarComponent,
} from '@kirbydesign/designsystem/data-grid';
import {
  SegmentedControlComponent,
  SegmentItem,
} from '@kirbydesign/designsystem/segmented-control';

type Payment = { id: string; recipient: string; status: string; amount: number };

const features = tableFeatures({});

const columns: ColumnDef<typeof features, Payment>[] = [
  { accessorKey: 'recipient', header: 'Recipient' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'amount', header: 'Amount' },
];

const recipients = ['Acme A/S', 'Nordic Supplies ApS', 'Jensen & Co', 'Bager Hansen'];

// 40 payments: "All" gives a long grid, the other filters give 2 or 3 rows.
const allPayments: Payment[] = Array.from({ length: 40 }, (_, index) => ({
  id: String(index + 1),
  recipient: recipients[index % recipients.length],
  status: index % 13 === 0 ? 'Awaiting approval' : index % 17 === 5 ? 'Rejected' : 'Approved',
  amount: ((index * 7919) % 25000) + 50,
}));

const ALL = 'all';

const statusItems: SegmentItem[] = [
  { id: ALL, text: 'All' },
  { id: 'Awaiting approval', text: 'Awaiting approval' },
  { id: 'Rejected', text: 'Rejected' },
];

// Long enough to need more room than a grid with a few rows has.
const activityLog = Array.from({ length: 25 }, (_, index) => ({
  id: index,
  text: `${index % 2 ? 'Approved by' : 'Changed by'} user ${index + 1}`,
}));

const config = {
  selector: 'cookbook-data-grid-panel-height-example',
  template: `<kirby-card [class.sticky-panel]="sticky">
  <kirby-data-grid [table]="table" label="Payments">
    <kirby-data-grid-toolbar>
      <kirby-segmented-control
        mode="chip"
        size="sm"
        [items]="statusItems"
        [selectedIndex]="0"
        (segmentSelect)="status.set($event.id)"
      ></kirby-segmented-control>
      <button kirby-button attentionLevel="3" size="sm" (click)="panel.toggle()">
        Activity log
      </button>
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
    <kirby-data-grid-panel
      #panel
      label="Activity log"
      [showCloseButton]="true"
      [sticky]="sticky"
    >
      <h3>Activity log</h3>
      <ol>
        @for (entry of activityLog; track entry.id) {
          <li>{{ entry.text }}</li>
        }
      </ol>
    </kirby-data-grid-panel>
  </kirby-data-grid>
</kirby-card>`,
};

@Component({
  selector: config.selector,
  template: config.template,
  // The minimum height keeps room for the panel when a filter leaves few rows. The card clips
  // with \`hidden\`, which makes sticky content stick to the card instead of the page; \`clip\`
  // clips the same way without that.
  styles: `
    kirby-data-grid {
      --kirby-data-grid-min-height: 400px;
    }

    kirby-card.sticky-panel {
      overflow: clip;
    }
  `,
  imports: [
    ButtonComponent,
    CardComponent,
    SegmentedControlComponent,
    DataGridComponent,
    DataGridToolbarComponent,
    DataGridPanelComponent,
    DataGridTableDirective,
    DataGridHeaderRowDirective,
    DataGridHeaderCellComponent,
    DataGridRowDirective,
    DataGridCellDirective,
    FlexRender,
  ],
})
export class DataGridPanelHeightExampleComponent {
  template: string = config.template;
  readonly statusItems = statusItems;
  readonly activityLog = activityLog;

  @Input() sticky = false;

  readonly status = signal<string>(ALL);

  readonly payments = computed(() =>
    this.status() === ALL
      ? allPayments
      : allPayments.filter((payment) => payment.status === this.status())
  );

  readonly table = injectTable(() => ({
    features,
    columns,
    data: this.payments(),
    getRowId: (payment) => payment.id,
  }));

  dataSnippet = `kirby-data-grid {
  --kirby-data-grid-min-height: 400px;
}

// Only with [sticky]="true": the card's overflow: hidden would make the content
// stick to the card instead of the page.
kirby-card {
  overflow: clip;
}`;
}
