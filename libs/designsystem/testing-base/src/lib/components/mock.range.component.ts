import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';

import { RangeComponent, RangeValue } from '@kirbydesign/designsystem/range';

// #region AUTO-GENERATED - PLEASE DON'T EDIT CONTENT WITHIN!
@Component({
  selector: 'kirby-range',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<ng-content></ng-content>',
  host: { mock: 'mock' },
  providers: [
    {
      provide: RangeComponent,
      useExisting: forwardRef(() => MockRangeComponent),
    },
  ],
})
export class MockRangeComponent {
  @Input() minLabel: string;
  @Input() maxLabel: string;
  @Input() debounce: number;
  @Input() max: number;
  @Input() min: number;
  @Input() pin: boolean;
  @Input() step: number;
  @Input() ticks: boolean;
  @Input() disabled: boolean;
  @Input() pinFormatter: (value: number) => string | number;
  @Input() dualKnobs: boolean;
  @Input() value: RangeValue;
  @Output() change = new EventEmitter<RangeValue>();
  @Output() move = new EventEmitter<RangeValue>();

  setDisabledState() {
    // NOOP
  }
  writeValue() {
    // NOOP
  }
  registerOnTouched() {
    // NOOP
  }
  registerOnChange() {
    // NOOP
  }
}

// #endregion
