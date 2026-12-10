import { ChangeDetectionStrategy, Component, forwardRef } from '@angular/core';

import { DataGridToolbarComponent } from '@kirbydesign/designsystem/data-grid';

// #region AUTO-GENERATED - PLEASE DON'T EDIT CONTENT WITHIN!
@Component({
  selector: 'kirby-data-grid-toolbar',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-content></ng-content>',
  host: { mock: 'mock' },
  providers: [
    {
      provide: DataGridToolbarComponent,
      useExisting: forwardRef(() => MockDataGridToolbarComponent),
    },
  ],
})
export class MockDataGridToolbarComponent {}

// #endregion
