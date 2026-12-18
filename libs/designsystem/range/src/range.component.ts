import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  Input,
  OnChanges,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonRange } from '@ionic/angular';
import { forwardAttributes } from '@kirbydesign/designsystem/shared';

export type RangeLowerUpper = { lower: number; upper: number };
export type RangeValue = number | RangeLowerUpper;

function isSameValue(a: RangeValue | undefined, b: RangeValue | undefined): boolean {
  if (typeof a === 'object' && a !== null && typeof b === 'object' && b !== null) {
    return a.lower === b.lower && a.upper === b.upper;
  }
  return a === b;
}

@Component({
  imports: [IonRange],
  selector: 'kirby-range',
  templateUrl: './range.component.html',
  styleUrls: ['./range.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => RangeComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RangeComponent<TValue extends RangeValue = number>
  implements OnChanges, OnInit, ControlValueAccessor, AfterViewInit
{
  @Input() minLabel: string;
  @Input() maxLabel: string;
  @Input() debounce: number;
  @Input() max: number;
  @Input() min: number;
  @Input() pin: boolean;
  @Input() step = 1;
  @Input() ticks: boolean;
  @Input() disabled = false;
  @Input() pinFormatter: (value: number) => string | number = this.defaultPinFormatter;
  @Input() dualKnobs = false;
  @Input()
  set value(value: TValue) {
    if (!isSameValue(value, this.currentValue)) {
      this.currentValue = value;
      this.propagateChange(this.currentValue);
    }
  }

  get value(): TValue {
    return this.currentValue;
  }

  @Output() change = new EventEmitter<TValue>();
  @Output() move = new EventEmitter<TValue>();

  @ViewChild(IonRange, { static: true }) private ionRange: IonRange;

  private currentValue: TValue;
  private _attributesToForward = ['aria-label', 'aria-labelledby'];

  constructor(
    private cdr: ChangeDetectorRef,
    private element: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    this.initializeMoveEventEmitter();
  }

  ngOnChanges() {
    if (!this.ticks) return;

    /*
     * Max 10 ticks are allowed
     */
    const amountOfTicks = (this.max - this.min) / this.step;
    if (amountOfTicks > 9) {
      this.step = (this.max - this.min) / 9;
    }

    const ticks = this.getTicks();
    const snapToNearestTick = (val: number) =>
      ticks.reduce((a, b) => (Math.abs(b - val) < Math.abs(a - val) ? b : a));

    /*
     * Set value to the nearest tick (supports both single and dual knob modes)
     */
    let snappedValue: RangeValue;
    if (this.dualKnobs) {
      const current = (this.currentValue as RangeLowerUpper) ?? {
        lower: this.min,
        upper: this.max,
      };
      snappedValue = {
        lower: snapToNearestTick(current.lower),
        upper: snapToNearestTick(current.upper),
      };
    } else {
      snappedValue = snapToNearestTick(this.currentValue as number);
    }

    // The value setter compares by content, so an unchanged value is not propagated to forms
    this.value = snappedValue as TValue;
  }

  ngAfterViewInit(): void {
    forwardAttributes(
      this.element.nativeElement,
      this._attributesToForward,
      this.renderer,
      this.element.nativeElement.querySelector('ion-range')
    );
  }

  private getTicks() {
    const ticks = [];
    for (let value = Number(this.min); value <= Number(this.max); value += Number(this.step)) {
      ticks.push(value);
    }
    return ticks;
  }

  private initializeMoveEventEmitter() {
    // We subscribe to ionRange's ionInput imperatively instead of in markup
    // to avoid doing work when no-one is listening to the move event.
    if (this.move.observed) {
      this.ionRange.ionInput.subscribe((rangeEvent) => {
        this._onRangeKnobMove(rangeEvent);
      });
    }
  }

  private defaultPinFormatter(value: number): number {
    return value;
  }

  public setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  public _onRangeValueChange($event: any): void {
    this.writeValue($event.detail.value);
    this.change.emit(this.currentValue);
  }

  public _onRangeKnobMove($event: any): void {
    this.writeValue($event.detail.value);
    this.move.emit(this.currentValue);
  }

  public onTouched = () => {};

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public propagateChange = (_: any) => {};

  public writeValue(value: any): void {
    if (value !== undefined) {
      this.value = value;
      this.cdr.markForCheck();
    }
  }

  public registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  public registerOnChange(fn: any): void {
    this.propagateChange = fn;
  }
}
