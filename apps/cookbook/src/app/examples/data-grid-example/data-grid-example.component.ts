import { Component } from '@angular/core';
import { DataGridDefaultExampleComponent } from './examples/default';
import { DataGridSortingExampleComponent } from './examples/sorting';
import { DataGridSelectionExampleComponent } from './examples/selection';
import { DataGridFilteringExampleComponent } from './examples/filtering';
import { DataGridPanelExampleComponent } from './examples/panel';
import { DataGridColumnPriorityExampleComponent } from './examples/column-priority';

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
    DataGridColumnPriorityExampleComponent,
  ],
})
export class DataGridExampleComponent {}
