import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';

import { DataGridPanelComponent } from '@kirbydesign/designsystem/data-grid';

// #region AUTO-GENERATED - PLEASE DON'T EDIT CONTENT WITHIN!
@Component({
  selector: 'kirby-data-grid-panel',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-content></ng-content>',
  host: { mock: 'mock' },
  providers: [
    {
      provide: DataGridPanelComponent,
      useExisting: forwardRef(() => MockDataGridPanelComponent),
    },
  ],
})
export class MockDataGridPanelComponent {
  @Input() label: string;
  @Input() open: boolean;
  @Output() openChange = new EventEmitter<boolean>();
  @Input() showCloseButton: boolean;
  @Input() animated: boolean;
  @Input() sticky: boolean;

  show() {
    // NOOP
  }
  hide() {
    // NOOP
  }
  toggle() {
    // NOOP
  }
  focus() {
    // NOOP
  }
}

// #endregion
