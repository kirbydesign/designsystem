import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { HeaderContext, injectFlexRenderContext, RowData } from '@tanstack/angular-table';
import { CheckboxComponent } from '@kirbydesign/designsystem/checkbox';
import { TranslationService } from '@kirbydesign/designsystem/shared';

import { isOnCheckbox, SelectionFeatures } from './data-grid-selection.shared';

/** Internal: the select-all checkbox in the selection column's header. */
@Component({
  selector: 'kirby-data-grid-select-all-checkbox',
  host: { class: 'kirby-data-grid-selection-checkbox' },
  templateUrl: './data-grid-select-all-checkbox.component.html',
  styleUrls: ['./data-grid-selection-checkbox.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckboxComponent],
})
export class DataGridSelectAllCheckboxComponent {
  private readonly context = injectFlexRenderContext<HeaderContext<SelectionFeatures, RowData>>();
  readonly table = this.context.table;
  readonly label = inject(TranslationService).get('selectAllRows');

  @HostListener('click', ['$event'])
  onCellClick(event: MouseEvent): void {
    if (isOnCheckbox(event) || this.table.getRowModel().rows.length === 0) return;
    this.table.toggleAllRowsSelected(!this.table.getIsAllRowsSelected());
  }
}
