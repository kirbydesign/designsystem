import { Component, signal } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import {
  Column,
  ColumnDef,
  FlexRender,
  injectTable,
  RowData,
  tableFeatures,
  TableFeatures,
} from '@tanstack/angular-table';

import { DataGridCellDirective } from '../../table/data-grid-cell.directive';
import { DataGridHeaderCellComponent } from '../../table/header-cell/data-grid-header-cell.component';
import { DataGridHeaderRowDirective } from '../../table/data-grid-header-row.directive';
import { DataGridRowDirective } from '../../table/data-grid-row.directive';
import { DataGridTableDirective } from '../../table/data-grid-table.directive';
import { DataGridComponent } from '../../data-grid.component';
import {
  columnsToHide,
  DEFAULT_COLUMN_MIN_WIDTH,
  KirbyDataGridColumnWidth,
} from './data-grid-column-priority';

type Payment = { id: string; recipient: string; amount: number; status: string; reference: string };

const features = tableFeatures({});

// At 16px per rem: 200 + 100 + 150 + 120 = 570px in all.
const columns: ColumnDef<typeof features, Payment>[] = [
  { accessorKey: 'recipient', header: 'Recipient', meta: { minWidth: '12.5rem' } },
  { accessorKey: 'amount', header: 'Amount', meta: { minWidth: '6.25rem', priority: 1 } },
  { accessorKey: 'status', header: 'Status', meta: { minWidth: '150px', priority: 2 } },
  { accessorKey: 'reference', header: 'Reference', meta: { priority: 3 } },
];

const payments: Payment[] = [
  { id: 'a', recipient: 'Acme A/S', amount: 12500, status: 'Approved', reference: 'INV-1' },
];

const fakeColumn = (id: string, minWidth?: KirbyDataGridColumnWidth, priority?: number) =>
  ({ id, columnDef: { meta: { minWidth, priority } } }) as unknown as Column<
    TableFeatures,
    RowData,
    unknown
  >;

describe('columnsToHide', () => {
  const rem = 16;
  const all = [fakeColumn('a', '100px'), fakeColumn('b', '100px', 1), fakeColumn('c', '100px', 2)];

  it('should hide nothing when the columns fit', () => {
    expect([...columnsToHide(all, 300, rem)]).toEqual([]);
  });

  it('should hide the highest priority number first', () => {
    expect([...columnsToHide(all, 250, rem)]).toEqual(['c']);
  });

  it('should keep hiding, one priority at a time, until the columns fit', () => {
    expect([...columnsToHide(all, 150, rem)]).toEqual(['c', 'b']);
  });

  it('should never hide columns without a priority', () => {
    expect([...columnsToHide(all, 10, rem)]).toEqual(['c', 'b']);
  });

  it('should hide only as many columns as needed', () => {
    const columns = [
      fakeColumn('a', '100px'),
      fakeColumn('b', '100px', 1),
      fakeColumn('c', '100px', 2),
      fakeColumn('d', '100px', 3),
    ];

    expect([...columnsToHide(columns, 300, rem)]).toEqual(['d']);
    expect([...columnsToHide(columns, 200, rem)]).toEqual(['d', 'c']);
  });

  it('should hide the rightmost first when two columns share a priority', () => {
    const tied = [
      fakeColumn('a', '100px'),
      fakeColumn('b', '100px', 2),
      fakeColumn('c', '100px', 2),
    ];

    expect([...columnsToHide(tied, 250, rem)]).toEqual(['c']);
  });

  it(`should count a column without minWidth as ${DEFAULT_COLUMN_MIN_WIDTH}`, () => {
    const columns = [fakeColumn('a', '100px'), fakeColumn('b', undefined, 1)];

    expect([...columnsToHide(columns, 100 + 7.5 * rem, rem)]).toEqual([]);
    expect([...columnsToHide(columns, 100 + 7.5 * rem - 1, rem)]).toEqual(['b']);
  });

  it('should grow rem widths with the text size, but not px widths', () => {
    const columns = [fakeColumn('a', '10rem'), fakeColumn('b', '100px', 1)];

    expect([...columnsToHide(columns, 260, 16)]).toEqual([]);
    expect([...columnsToHide(columns, 260, 32)]).toEqual(['b']);
  });
});

@Component({
  template: `
    <div [style.width.px]="width()">
      <kirby-data-grid [table]="table" label="Payments" (hiddenColumnsChange)="onHidden($event)">
        <table kirbyDataGridTable>
          <thead>
            @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
              <tr [kirbyDataGridHeaderRow]="headerGroup">
                @for (header of headerGroup.headers; track header.id) {
                  <th [kirbyDataGridHeaderCell]="header" [attr.data-column-id]="header.column.id">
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
                  <td [kirbyDataGridCell]="cell" [attr.data-column-id]="cell.column.id">
                    <ng-container *flexRenderCell="cell; let value">{{ value }}</ng-container>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </kirby-data-grid>
    </div>
  `,
  imports: [
    DataGridComponent,
    DataGridTableDirective,
    DataGridHeaderRowDirective,
    DataGridHeaderCellComponent,
    DataGridRowDirective,
    DataGridCellDirective,
    FlexRender,
  ],
})
class TestHostComponent {
  readonly width = signal(800);
  readonly hidden = signal<string[]>([]);
  readonly table = injectTable(() => ({ features, columns, data: payments }));

  onHidden(columns: Column<TableFeatures, RowData, unknown>[]): void {
    this.hidden.set(columns.map((column) => column.id));
  }
}

describe('DataGridComponent column priority', () => {
  let spectator: Spectator<TestHostComponent>;

  const createHost = createComponentFactory(TestHostComponent);

  const shownColumns = (selector: string) =>
    spectator
      .queryAll(selector)
      .filter((element) => !(element as HTMLElement).hidden)
      .map((element) => element.getAttribute('data-column-id'));

  // ResizeObserver reports after layout, so give it a frame or two.
  const resizeTo = async (width: number) => {
    spectator.component.width.set(width);
    spectator.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 50));
    spectator.detectChanges();
  };

  beforeEach(async () => {
    spectator = createHost();
    await resizeTo(800);
  });

  it('should show every column when they fit', () => {
    expect(shownColumns('th')).toEqual(['recipient', 'amount', 'status', 'reference']);
    expect(spectator.component.hidden()).toEqual([]);
  });

  it('should hide the least important column first, header and cells alike', async () => {
    await resizeTo(500);

    expect(shownColumns('th')).toEqual(['recipient', 'amount', 'status']);
    expect(shownColumns('td')).toEqual(['recipient', 'amount', 'status']);
  });

  it('should hide more columns when the grid gets narrower', async () => {
    await resizeTo(250);

    expect(shownColumns('th')).toEqual(['recipient']);
  });

  it('should show the columns again when the grid gets wider', async () => {
    await resizeTo(250);
    await resizeTo(800);

    expect(shownColumns('th')).toEqual(['recipient', 'amount', 'status', 'reference']);
  });

  it('should emit the hidden columns, for showing their values elsewhere', async () => {
    await resizeTo(500);
    expect(spectator.component.hidden()).toEqual(['reference']);

    await resizeTo(800);
    expect(spectator.component.hidden()).toEqual([]);
  });

  it('should keep the full column count and the original indices for assistive technology', async () => {
    await resizeTo(500);

    expect(spectator.query('table')).toHaveAttribute('aria-colcount', '4');
    expect(spectator.query('th[data-column-id="amount"]')).toHaveAttribute('aria-colindex', '2');
  });

  describe('when the user increases the text size', () => {
    afterEach(() => (document.documentElement.style.fontSize = ''));

    it('should hide columns earlier, as their rem widths grow', async () => {
      document.documentElement.style.fontSize = '32px';
      await resizeTo(800);

      // 400 + 200 + 150 + 240 = 990px: Reference no longer fits.
      expect(shownColumns('th')).toEqual(['recipient', 'amount', 'status']);
    });
  });

  it('should keep a column at least as wide as its minWidth', () => {
    const recipient = spectator.query('th[data-column-id="recipient"]');

    expect(recipient.getBoundingClientRect().width).toBeGreaterThanOrEqual(200);
  });
});
