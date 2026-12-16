import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import type { RowData, Table, TableFeatures } from '@tanstack/angular-table';

@Component({
  selector: 'kirby-data-grid',
  templateUrl: './data-grid.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridComponent<TFeatures extends TableFeatures, TData extends RowData> {
  @Input({ required: true }) table: Table<TFeatures, TData>;
}
