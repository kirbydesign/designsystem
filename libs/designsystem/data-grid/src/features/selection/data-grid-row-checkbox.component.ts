import { ChangeDetectionStrategy, Component, HostListener, inject, Input } from '@angular/core';
import { CellContext, injectFlexRenderContext, RowData } from '@tanstack/angular-table';
import { CheckboxComponent } from '@kirbydesign/designsystem/checkbox';
import { TranslationService } from '@kirbydesign/designsystem/shared';

import { isOnCheckbox, SelectionFeatures } from './data-grid-selection.shared';

/** Internal: the checkbox in each row of the selection column. */
@Component({
  selector: 'kirby-data-grid-row-checkbox',
  host: { class: 'kirby-data-grid-selection-checkbox' },
  templateUrl: './data-grid-row-checkbox.component.html',
  styleUrls: ['./data-grid-selection-checkbox.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckboxComponent],
})
export class DataGridRowCheckboxComponent {
  private readonly translations = inject(TranslationService);
  private readonly context = injectFlexRenderContext<CellContext<SelectionFeatures, RowData>>();
  readonly row = this.context.row;

  @Input({ required: true }) label: string;

  @HostListener('click', ['$event'])
  onCellClick(event: MouseEvent): void {
    if (isOnCheckbox(event) || !this.row.getCanSelect()) return;
    this.row.toggleSelected(!this.row.getIsSelected());
  }

  get accessibleName(): string {
    // A replacer function, so `$&` and similar patterns in the label are kept as text.
    return this.translations.get('selectRow').replace('{label}', () => this.label);
  }
}
