import { Component } from '@angular/core';
import { ExampleViewerComponent } from '../../shared/example-viewer/example-viewer.component';
import { DataGridDefaultExampleComponent } from '../../examples/data-grid-example/examples/default';
import { DataGridSortingExampleComponent } from '../../examples/data-grid-example/examples/sorting';
import { DataGridSelectionExampleComponent } from '../../examples/data-grid-example/examples/selection';
import { DataGridFilteringExampleComponent } from '../../examples/data-grid-example/examples/filtering';
import { DataGridPanelExampleComponent } from '../../examples/data-grid-example/examples/panel';
import { DataGridPanelHeightExampleComponent } from '../../examples/data-grid-example/examples/panel-height';
import { DataGridColumnPriorityExampleComponent } from '../../examples/data-grid-example/examples/column-priority';
import { DataGridColumnMenuExampleComponent } from '../../examples/data-grid-example/examples/column-menu';
import { ImportViewerComponent } from '~/app/shared/import-code-viewer/import-code-viewer.component';

@Component({
  selector: 'cookbook-data-grid-showcase',
  templateUrl: './data-grid-showcase.component.html',
  styleUrls: ['./data-grid-showcase.component.scss'],
  imports: [
    ExampleViewerComponent,
    ImportViewerComponent,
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
export class DataGridShowcaseComponent {}
