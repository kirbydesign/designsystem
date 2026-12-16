import { getLocaleNumberSymbol, NumberSymbol } from '@angular/common';
import {
  Directive,
  ElementRef,
  forwardRef,
  HostListener,
  Inject,
  Injector,
  Input,
  LOCALE_ID,
  OnInit,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FORM_FIELD } from '@angular/forms/signals';
import Inputmask from 'inputmask';

interface InputMask {
  unmaskedvalue: () => string;
  setValue: (val: string) => void;
}

@Directive({
  // eslint-disable-next-line
  selector: '[kirby-decimal-mask]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DecimalMaskDirective),
      multi: true,
    },
  ],
})
export class DecimalMaskDirective implements OnInit, ControlValueAccessor {
  @Input() min: number | undefined;
  @Input() max: number | undefined;
  @Input() precision = 2;
  @Input() setMaxOnOverflow = false;
  @Input() alignment: 'left' | 'right' = 'right';
  @Input() padPrecisionDigits: boolean = false;

  @Input() set allowMinus(allowMinus: boolean) {
    this._allowMinus = allowMinus || (this.min || 0) < 0;
  }

  @Input() set disableGroupSeperator(disabled: string) {
    this._groupSeperatorDisabled = String(disabled) === '' || String(disabled) === 'true';
  }

  @Input() set maxlength(maxlength: number) {
    this._maxlength = maxlength;

    const maxlengthValue = parseInt('9'.repeat(maxlength));
    this.max = this.getMax(maxlengthValue);
    this.min = this.getMin(maxlengthValue);
  }

  groupSeparator = getLocaleNumberSymbol(this.locale, NumberSymbol.Group);
  radixPoint = getLocaleNumberSymbol(this.locale, NumberSymbol.Decimal);
  inputmask: InputMask;

  _allowMinus = false;
  _maxlength: number;
  _groupSeperatorDisabled: boolean;

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};
  private isWritingValue = false;

  private _isSignalFormField: boolean | undefined;

  constructor(
    private elementRef: ElementRef,
    @Inject(LOCALE_ID) private locale: string,
    private injector: Injector
  ) {}

  // Signal Forms ([formField]) gets `number | null`, while other forms APIs get a normalized string.
  // Resolved lazily, as FormField injects this directive as its value accessor.
  private get isSignalFormField(): boolean {
    this._isSignalFormField ??= !!this.injector.get(FORM_FIELD, null, { self: true });
    return this._isSignalFormField;
  }

  writeValue(value: unknown): void {
    const localeValue = value == null ? '' : this.toLocaleRadixPoint(String(value));
    if (!this.inputmask) {
      // The mask is initialized in ngOnInit, which formats the element value
      this.elementRef.nativeElement.value = localeValue;
      return;
    }
    this.isWritingValue = true;
    try {
      this.inputmask.setValue(localeValue);
    } finally {
      this.isWritingValue = false;
    }

    // Report back when the mask normalized the written value, e.g. '1000,12' -> '1000.12'
    const normalizedValue = this.getNormalizedValue();
    if (value != null && String(normalizedValue) !== String(value)) {
      this.onChange(normalizedValue);
    }
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.elementRef.nativeElement.disabled = isDisabled;
  }

  @HostListener('input')
  _onInput(): void {
    if (this.isWritingValue || !this.inputmask) return;
    this.onChange(this.getNormalizedValue());
  }

  private getNormalizedValue(): string | number | null {
    const value = this.toStandardRadixPoint(this.inputmask.unmaskedvalue());
    if (!this.isSignalFormField) return value;
    const number = parseFloat(value);
    return Number.isNaN(number) ? null : number;
  }

  @HostListener('blur')
  _onBlur(): void {
    this.onTouched();
  }

  ngOnInit(): void {
    const element = this.elementRef.nativeElement;
    // Set type="text", because functionality like 'setSelectionRange' are not supported on type="number"
    element.setAttribute('type', 'text');

    // Remove maxlength as this is handled by the mask
    element.removeAttribute('maxlength');

    if (element.value) {
      element.value = this.toLocaleRadixPoint(element.value);
    }

    this.initMask();
  }

  private initMask(): void {
    const element: HTMLInputElement & { inputmask?: InputMask } = this.elementRef.nativeElement;

    new Inputmask('decimal', {
      groupSeparator: this._groupSeperatorDisabled ? '' : this.groupSeparator,
      radixPoint: this.radixPoint,
      digits: this._maxlength ? 0 : this.precision,
      digitsOptional: !this.padPrecisionDigits,
      min: this.min,
      max: this.max,
      allowMinus: this._allowMinus,
      negationSymbol: {
        front: getLocaleNumberSymbol(this.locale, NumberSymbol.MinusSign),
        back: '',
      },
      SetMaxOnOverflow: this.setMaxOnOverflow,
      showMaskOnFocus: false,
      showMaskOnHover: false,
      placeholder: this.padPrecisionDigits ? undefined : '',
      rightAlign: this.alignment === 'right',
      onBeforeWrite: () => {
        if (!this.inputmask) return;
      },
      onBeforePaste: (
        value: string,
        options: { onBeforeMask: (value: string, options: object) => string }
      ) => {
        const replacesValue =
          element.selectionStart === 0 && element.selectionEnd === element.value.length;

        if (!this.padPrecisionDigits || !replacesValue) {
          return options.onBeforeMask(value, options);
        }

        element.value = value;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        return false;
      },
    }).mask(element);
    this.inputmask = element.inputmask!;
  }

  private getMax(maxlengthValue: number): number {
    return this.max === undefined ? maxlengthValue : Math.min(this.max, maxlengthValue);
  }

  private getMin(maxlengthValue: number): number {
    if (!this.allowMinus) return;
    maxlengthValue = -Math.abs(maxlengthValue);
    return this.min === undefined ? maxlengthValue : -Math.abs(Math.max(this.min, maxlengthValue));
  }

  private toLocaleRadixPoint(value: string): string {
    return value.replace('.', this.radixPoint);
  }

  private toStandardRadixPoint(value: string): string {
    return value.replace(this.radixPoint, '.');
  }
}
