import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Content above the table, for example filter controls. Kirby owns the placement; the app owns the content. */
@Component({
  selector: 'kirby-data-grid-toolbar',
  template: '<ng-content />',
  styleUrls: ['./data-grid-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridToolbarComponent {}
