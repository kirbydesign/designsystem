import {
  AfterViewInit,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  EventEmitter,
  HostBinding,
  inject,
  Input,
  OnDestroy,
  Output,
  signal,
  untracked,
  ViewChild,
} from '@angular/core';
import { Column, RowData, Table, TableFeatures } from '@tanstack/angular-table';

import { columnsToHide } from './features/column-priority/data-grid-column-priority';
import { tableHasColumnVisibility } from './features/data-grid-features';

export type KirbyDataGridSize = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'kirby-data-grid',
  templateUrl: './data-grid.component.html',
  styleUrls: ['./data-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridComponent<TFeatures extends TableFeatures, TData extends RowData>
  implements AfterViewInit, OnDestroy
{
  private readonly _table = signal<Table<TFeatures, TData> | undefined>(undefined);

  @Input({ required: true })
  set table(value: Table<TFeatures, TData>) {
    this._table.set(value);
  }
  get table(): Table<TFeatures, TData> {
    return this._table()!;
  }

  @Input({ required: true })
  label: string;

  @HostBinding('attr.data-size')
  @Input()
  size: KirbyDataGridSize = 'md';

  @ViewChild('tableScroll', { static: true }) private tableScroll: ElementRef<HTMLElement>;
  @ViewChild('remProbe', { static: true }) private remProbe: ElementRef<HTMLElement>;

  private readonly appRef = inject(ApplicationRef);
  private readonly availableWidth = signal(Infinity);
  // The size of 1rem in pixels; it changes when the user changes their text size.
  private readonly remInPixels = signal(16);
  private resizeObserver?: ResizeObserver;

  private readonly hiddenColumns = computed<Column<TFeatures, TData, unknown>[]>(() => {
    const table = this._table();
    if (!table) return [];
    const columns = tableHasColumnVisibility(table)
      ? table.getVisibleLeafColumns()
      : table.getAllLeafColumns();
    const hidden = columnsToHide(columns, this.availableWidth(), this.remInPixels());
    return columns.filter((column) => hidden.has(column.id));
  });

  /**
   * Emits the columns hidden by priority, in column order, whenever they change, so the app can
   * show their data elsewhere. Columns hidden through TanStack's column visibility (the user's
   * choice) are not included.
   */
  @Output() hiddenColumnsChange = new EventEmitter<Column<TFeatures, TData, unknown>[]>();

  constructor() {
    let previousIds = '';
    effect(() => {
      const columns = this.hiddenColumns();
      const ids = columns.map((column) => column.id).join();
      if (ids === previousIds) return;
      previousIds = ids;
      untracked(() => this.hiddenColumnsChange.emit(columns));
    });
  }

  private hiddenColumnIds(): string {
    return this.hiddenColumns()
      .map((column) => column.id)
      .join();
  }

  isColumnHidden(columnId: string): boolean {
    return this.hiddenColumns().some((column) => column.id === columnId);
  }

  ngAfterViewInit(): void {
    const tableScroll = this.tableScroll.nativeElement;
    const remProbe = this.remProbe.nativeElement;
    this.resizeObserver = new ResizeObserver(() => {
      const before = this.hiddenColumnIds();
      this.availableWidth.set(tableScroll.clientWidth);
      this.remInPixels.set(remProbe.getBoundingClientRect().width);
      // Render the change before the browser paints, so the columns never overflow for a frame.
      if (this.hiddenColumnIds() !== before) this.appRef.tick();
    });
    this.resizeObserver.observe(tableScroll);
    // Resizes when the user changes their text size, like Kirby's TextResizeObserverService.
    this.resizeObserver.observe(remProbe);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  // The displayed rows for now; switch to the server's rowCount, a page offset and visible
  // columns when pagination and column visibility are added.

  /** Number of header rows; more than one when columns are grouped. */
  get headerRowCount(): number {
    return this.table.getHeaderGroups().length;
  }

  /** All rows in the grid, header rows included. */
  get totalRowCount(): number {
    return this.headerRowCount + this.table.getRowModel().rows.length;
  }

  /** All leaf columns, i.e. the columns that hold cells. */
  get columnCount(): number {
    return this.table.getAllLeafColumns().length;
  }

  /** 1-based `aria-rowindex` of a body row, counting header rows first. */
  getRowIndex(rowId: string): number {
    const position = this.table.getRowModel().rows.findIndex((row) => row.id === rowId);
    return this.headerRowCount + position + 1;
  }

  /** 1-based `aria-colindex` of a leaf column. */
  getColumnIndex(columnId: string): number {
    return this.table.getAllLeafColumns().findIndex((column) => column.id === columnId) + 1;
  }
}
