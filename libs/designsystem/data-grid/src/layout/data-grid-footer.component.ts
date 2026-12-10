import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Content below the table, for example a selection summary. Kirby owns the placement; the app owns the content. */
@Component({
  selector: 'kirby-data-grid-footer',
  template: '<ng-content />',
  styleUrls: ['./data-grid-footer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridFooterComponent {}
