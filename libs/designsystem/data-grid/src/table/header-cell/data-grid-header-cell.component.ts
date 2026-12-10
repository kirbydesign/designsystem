import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostBinding,
  HostListener,
  inject,
  Input,
  ViewChild,
} from '@angular/core';
import { Header, RowData, SortDirection, TableFeatures } from '@tanstack/angular-table';
import { IconComponent } from '@kirbydesign/designsystem/icon';

import { DataGridComponent } from '../../data-grid.component';
import { getDeclaredMinWidth } from '../../features/column-priority/data-grid-column-priority';
import { hasSorting } from '../../features/data-grid-features';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'th[kirbyDataGridHeaderCell]',
  templateUrl: './data-grid-header-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, IconComponent],
})
export class DataGridHeaderCellComponent<
  TFeatures extends TableFeatures,
  TData extends RowData,
  TValue,
> implements AfterViewChecked {
  private readonly dataGrid = inject(DataGridComponent);

  @Input({ required: true, alias: 'kirbyDataGridHeaderCell' })
  header: Header<TFeatures, TData, TValue>;

  @ViewChild('label') label?: ElementRef<HTMLElement>;
  @ViewChild('sortButton') sortButton?: ElementRef<HTMLButtonElement>;

  // A grouped header starts at its leftmost leaf column.
  @HostBinding('attr.aria-colindex')
  get colIndex(): number {
    const firstLeaf = this.header.getLeafHeaders()[0];
    return this.dataGrid.getColumnIndex(firstLeaf.column.id);
  }

  // Native colspan, which also gives assistive technology the span. Columns hidden by
  // priority don't count.
  @HostBinding('attr.colspan')
  get colSpan(): number | null {
    const span = this.shownLeafHeaders.length;
    return span > 1 ? span : null;
  }

  @HostBinding('hidden')
  get isHidden(): boolean {
    return this.shownLeafHeaders.length === 0;
  }

  // Keeps the column at least as wide as the width the priority hiding counts on.
  @HostBinding('style.min-width')
  get minWidth(): string | null {
    return this.header.colSpan === 1 ? (getDeclaredMinWidth(this.header.column) ?? null) : null;
  }

  @HostBinding('style.box-sizing')
  get boxSizing(): string | null {
    return this.minWidth === null ? null : 'border-box';
  }

  private get shownLeafHeaders() {
    return this.header
      .getLeafHeaders()
      .filter((leaf) => leaf.subHeaders.length === 0)
      .filter((leaf) => !this.dataGrid.isColumnHidden(leaf.column.id));
  }

  // A placeholder header sits above an ungrouped column in a grouped header row. It shares the
  // column with the real header below, which owns the sorting.
  @HostBinding('class.sortable')
  get canSort(): boolean {
    const column = this.header.column;
    if (this.header.isPlaceholder || !hasSorting(column)) return false;
    return column.getCanSort();
  }

  get sortDirection(): SortDirection | false {
    const column = this.header.column;
    if (this.header.isPlaceholder || !hasSorting(column)) return false;
    return column.getIsSorted();
  }

  @HostBinding('class.active')
  get isSorted(): boolean {
    return !!this.sortDirection;
  }

  @HostBinding('attr.aria-sort')
  get ariaSort(): 'ascending' | 'descending' | null {
    if (!this.sortDirection) return null;
    return this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  // The whole cell sorts, as its hover and active styles suggest. The button keeps sorting
  // keyboard accessible: its click bubbles up to here. Clicks on other controls in the cell,
  // such as a future column menu, are left alone.
  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    const column = this.header.column;
    if (!this.canSort || !hasSorting(column)) return;
    const control = (event.target as Element).closest(
      'button, a, input, select, textarea, [role="button"]'
    );
    if (control && control !== this.sortButton?.nativeElement) return;
    column.getToggleSortingHandler()?.(event);
  }

  // Bold text on the active header must not shift the layout; the global table styles
  // reserve the bold width from data-text. The label element appears when sorting turns on.
  ngAfterViewChecked(): void {
    const label = this.label?.nativeElement;
    if (label && !label.hasAttribute('data-text')) {
      label.setAttribute('data-text', label.textContent ?? '');
    }
  }
}
