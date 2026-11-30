import { ChangeDetectionStrategy, Component, forwardRef } from '@angular/core';

import { DataGridFooterComponent } from '@kirbydesign/designsystem/data-grid';

// #region AUTO-GENERATED - PLEASE DON'T EDIT CONTENT WITHIN!
@Component({
  selector: 'kirby-data-grid-footer',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-content></ng-content>',
  host: { mock: 'mock' },
  providers: [
    {
      provide: DataGridFooterComponent,
      useExisting: forwardRef(() => MockDataGridFooterComponent),
    },
  ],
})
export class MockDataGridFooterComponent {}

// #endregion
