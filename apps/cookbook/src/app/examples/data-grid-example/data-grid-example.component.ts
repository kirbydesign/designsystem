import { Component } from '@angular/core';
import { DataGridDefaultExampleComponent } from './examples/default';
import { DataGridSortingExampleComponent } from './examples/sorting';
import { DataGridSelectionExampleComponent } from './examples/selection';
import { DataGridFilteringExampleComponent } from './examples/filtering';
import { DataGridPanelExampleComponent } from './examples/panel';
import { DataGridPanelHeightExampleComponent } from './examples/panel-height';
import { DataGridColumnPriorityExampleComponent } from './examples/column-priority';
import { DataGridColumnMenuExampleComponent } from './examples/column-menu';

@Component({
  selector: 'cookbook-data-grid-example',
  templateUrl: './data-grid-example.component.html',
  styleUrls: ['../_examples.shared.scss'],
  imports: [
    DataGridDefaultExampleComponent,
    DataGridSortingExampleComponent,
    DataGridSelectionExampleComponent,
    DataGridFilteringExampleComponent,
    DataGridPanelExampleComponent,
    DataGridPanelHeightExampleComponent,
    DataGridColumnPriorityExampleComponent,
    DataGridColumnMenuExampleComponent,
  ],
})
export class DataGridExampleComponent {}
