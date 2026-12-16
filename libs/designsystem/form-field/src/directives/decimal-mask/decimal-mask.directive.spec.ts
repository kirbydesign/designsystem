import { registerLocaleData } from '@angular/common';
import localeDa from '@angular/common/locales/da';
import { Component, LOCALE_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { disabled, form, FormField, max, min } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { createDirectiveFactory, SpectatorDirective } from '@ngneat/spectator';

import { InputComponent } from '../../input/input.component';

import { DecimalMaskDirective } from './decimal-mask.directive';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'numeric-input-host',
  template: '',
  standalone: false,
})
class NumericInputHostComponent {
  // Initialize with null to simulate real-world scenario where form control starts empty
  numericInput = new UntypedFormControl(null);
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'signal-form-unconstrained-host',
  imports: [FormField, InputComponent, DecimalMaskDirective],
  template: `
    <input kirby-input kirby-decimal-mask type="number" [formField]="amountForm.amount" />
  `,
})
class SignalFormUnconstrainedHostComponent {
  model = signal<{ amount: number | null }>({ amount: null });
  amountForm = form(this.model);
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'signal-form-constrained-host',
  imports: [FormField, InputComponent, DecimalMaskDirective],
  template: `
    <input kirby-input kirby-decimal-mask type="number" [formField]="amountForm.amount" />
  `,
})
class SignalFormConstrainedHostComponent {
  model = signal<{ amount: number | null }>({ amount: null });
  amountForm = form(this.model, (path) => {
    min(path.amount, 0);
    max(path.amount, 100);
  });
}

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'signal-form-disabled-host',
  imports: [FormField, InputComponent, DecimalMaskDirective],
  template: `
    <input kirby-input kirby-decimal-mask type="number" [formField]="amountForm.amount" />
  `,
})
class SignalFormDisabledHostComponent {
  model = signal<{ amount: number | null }>({ amount: null });
  amountForm = form(this.model, (path) => disabled(path.amount));
}

describe('NumberInputDirective', () => {
  let locale: 'da' | 'en-GB' = 'en-GB';
  let spectator: SpectatorDirective<DecimalMaskDirective>;

  registerLocaleData(localeDa);

  const createDirective = createDirectiveFactory({
    directive: DecimalMaskDirective,
    host: NumericInputHostComponent,
    imports: [ReactiveFormsModule, InputComponent],
    providers: [
      {
        provide: LOCALE_ID,
        useFactory: () => {
          return locale;
        },
      },
    ],
  });

  it('should get the instance', () => {
    spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
    const instance = spectator.directive;
    expect(instance).toBeDefined();
  });

  it('should format one-time string initialization correctly for DA locale', () => {
    locale = 'da';
    spectator = createDirective(
      `<input kirby-input kirby-decimal-mask value="1000.00" type="number" />`
    );
    expect(spectator.element).toHaveValue('1.000,00');
  });

  it('should format one-time string initialization correctly for EN locale', () => {
    locale = 'en-GB';
    spectator = createDirective(
      `<input kirby-input kirby-decimal-mask value="1000.00" type="number" />`
    );
    expect(spectator.element).toHaveValue('1,000.00');
  });

  describe('grouping seperator', () => {
    it('should be "," if locale is EN', () => {
      locale = 'en-GB';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      spectator.typeInElement('1000', spectator.element);
      expect(spectator.element).toHaveValue('1,000');
    });

    it('should be "." if locale is DA', () => {
      locale = 'da';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      spectator.typeInElement('1000', spectator.element);
      expect(spectator.element).toHaveValue('1.000');
    });

    it('should be disabled when [disableGroupSeperator] is added wihtout a value', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" disableGroupSeperator />`
      );
      spectator.typeInElement('1000', spectator.element);
      expect(spectator.element).toHaveValue('1000');
    });

    it('should be disabled when [disableGroupSeperator="true"] is added', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" disableGroupSeperator="true" />`
      );
      spectator.typeInElement('1000', spectator.element);
      expect(spectator.element).toHaveValue('1000');
    });

    it('should be not be disabled when [disableGroupSeperator="false"] is added', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" disableGroupSeperator="false" />`
      );
      spectator.typeInElement('1000', spectator.element);
      expect(spectator.element).toHaveValue('1,000');
    });
  });

  describe('radix point', () => {
    it('should be "." if locale is EN', () => {
      locale = 'en-GB';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      expect(spectator.directive.radixPoint).toEqual('.');
    });

    it('should be "," if locale is DA', () => {
      locale = 'da';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      expect(spectator.directive.radixPoint).toEqual(',');
    });

    it('should add leading zero, if user just types radix point symbol', () => {
      locale = 'en-GB';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      spectator.typeInElement('.1', spectator.element);
      expect(spectator.element).toHaveValue('0.1');
    });
  });

  describe('fractional digits', () => {
    it('should be 2 as default', () => {
      locale = 'en-GB';
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      spectator.typeInElement('0.123', spectator.element);
      expect(spectator.element).toHaveValue('0.12');
    });

    it('should be possible to configure desired amount of fractions digits', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" precision="3" />`
      );
      spectator.typeInElement('0,123', spectator.element);
      expect(spectator.element).toHaveValue('0,123');
    });

    it('should be possible to disallow fractional digits', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" precision="0" />`
      );
      spectator.typeInElement('0.123', spectator.element);
      expect(spectator.element).toHaveValue('0');
    });

    describe('with padPrecisionDigits', () => {
      describe('and en-GB locale', () => {
        it('should not pad fractional digits when padPrecisionDigits is not set', () => {
          locale = 'en-GB';
          spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
          spectator.typeInElement('0.1', spectator.element);
          expect(spectator.element).toHaveValue('0.1');
        });

        it('should pad to the default precision when padPrecisionDigits is true', () => {
          locale = 'en-GB';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" />`
          );
          spectator.typeInElement('0.1', spectator.element);
          expect(spectator.element).toHaveValue('0.10');
        });

        it('should correctly pad input value to the specified precision', () => {
          locale = 'en-GB';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" precision="3" />`
          );
          spectator.typeInElement('0.1', spectator.element);
          expect(spectator.element).toHaveValue('0.100');
        });

        it('should pad fractional digits when none are entered', () => {
          locale = 'en-GB';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" precision="2" />`
          );

          spectator.typeInElement('1', spectator.element);

          expect(spectator.element).toHaveValue('1.00');
        });

        it('should correctly set value programmatically with precision 2', () => {
          locale = 'en-GB';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" [padPrecisionDigits]="true" precision="2" />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          expect(numericInput.value).toBeNull();
          expect(spectator.element).toHaveValue('');

          numericInput.setValue(1);

          expect(spectator.element).toHaveValue('1.00');
        });

        it('should correctly set value programmatically with precision 4', () => {
          locale = 'en-GB';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" [padPrecisionDigits]="true" precision="4" />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          expect(spectator.element).toHaveValue('');

          numericInput.setValue(1);

          expect(spectator.element).toHaveValue('1.0000');
        });
      });

      describe('and DA locale', () => {
        it('should not pad fractional digits when padPrecisionDigits is not set', () => {
          locale = 'da';
          spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
          spectator.typeInElement('0,1', spectator.element);

          expect(spectator.element).toHaveValue('0,1');
        });

        it('should pad to the default precision when padPrecisionDigits is true', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" />`
          );
          spectator.typeInElement('0,1', spectator.element);
          expect(spectator.element).toHaveValue('0,10');
        });

        it('should correctly pad input value to the specified precision', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" precision="3" />`
          );
          spectator.typeInElement('0,1', spectator.element);
          expect(spectator.element).toHaveValue('0,100');
        });

        it('should pad fractional digits when none are entered', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [padPrecisionDigits]="true" precision="2" />`
          );

          spectator.typeInElement('1', spectator.element);

          expect(spectator.element).toHaveValue('1,00');
        });

        it('should correctly set value programmatically with precision 2', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" [padPrecisionDigits]="true" precision="2" />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          expect(spectator.element).toHaveValue('');

          numericInput.setValue(1);

          expect(spectator.element).toHaveValue('1,00');
        });

        it('should correctly set value programmatically with precision 4', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" [padPrecisionDigits]="true" precision="4" />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          expect(spectator.element).toHaveValue('');

          numericInput.setValue(1);

          expect(spectator.element).toHaveValue('1,0000');
        });

        it('should correctly set value programmatically after clearing a previous value', () => {
          locale = 'da';
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" [padPrecisionDigits]="true" precision="4" />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          numericInput.setValue(5);

          expect(spectator.element).toHaveValue('5,0000');

          numericInput.setValue(null);

          expect(spectator.element).toHaveValue('');

          numericInput.setValue(4);

          expect(spectator.element).toHaveValue('4,0000');
        });
      });
    });
  });

  describe('when pasting', () => {
    const pasteIntoElement = (element: HTMLInputElement, text: string) => {
      element.focus();
      element.setSelectionRange(0, element.value.length);
      const dataTransfer = new DataTransfer();
      dataTransfer.setData('text/plain', text);
      element.dispatchEvent(
        new ClipboardEvent('paste', {
          clipboardData: dataTransfer,
          bubbles: true,
          cancelable: true,
        })
      );
    };

    const cases: {
      description: string;
      locale: 'da' | 'en-GB';
      padPrecisionDigits: boolean;
      pasted: string;
      displayValue: string;
      controlValue: string;
    }[] = [
      {
        description: 'pad a pasted integer to the precision (DA locale)',
        locale: 'da',
        padPrecisionDigits: true,
        pasted: '10',
        displayValue: '10,00',
        controlValue: '10.00',
      },
      {
        description: 'pad a pasted integer to the precision (en-GB locale)',
        locale: 'en-GB',
        padPrecisionDigits: true,
        pasted: '10',
        displayValue: '10.00',
        controlValue: '10.00',
      },
      {
        description: 'keep the radix point for a pasted decimal (DA locale)',
        locale: 'da',
        padPrecisionDigits: true,
        pasted: '5,5',
        displayValue: '5,50',
        controlValue: '5.50',
      },
      {
        description: 'apply the group separator to a large pasted integer (DA locale)',
        locale: 'da',
        padPrecisionDigits: true,
        pasted: '1000',
        displayValue: '1.000,00',
        controlValue: '1000.00',
      },
      {
        description: 'format a pasted decimal with grouping (DA locale)',
        locale: 'da',
        padPrecisionDigits: true,
        pasted: '1234,56',
        displayValue: '1.234,56',
        controlValue: '1234.56',
      },
      {
        description: 'keep the radix point for a pasted decimal without padding (DA locale)',
        locale: 'da',
        padPrecisionDigits: false,
        pasted: '1234,56',
        displayValue: '1.234,56',
        controlValue: '1234.56',
      },
    ];

    cases.forEach(
      ({
        description,
        locale: testLocale,
        padPrecisionDigits,
        pasted,
        displayValue,
        controlValue,
      }) => {
        it(`should ${description}`, () => {
          locale = testLocale;
          spectator = createDirective(
            `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput"${
              padPrecisionDigits ? ' [padPrecisionDigits]="true"' : ''
            } />`
          );
          const numericInput = spectator.hostComponent['numericInput'];

          pasteIntoElement(spectator.element as HTMLInputElement, pasted);

          expect(spectator.element).toHaveValue(displayValue);
          expect(numericInput.value).toEqual(controlValue);
        });
      }
    );
  });

  describe('reactive form', () => {
    it('should format initial value correctly for DA locale', () => {
      locale = 'da';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask [formControl]="numericInput" type="number" />`,
        {
          hostProps: {
            numericInput: new FormControl(1000.12),
          },
        }
      );
      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      expect(spectator.element).toHaveValue('1.000,12');
    });

    it('should format initial value correctly for EN locale', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask [formControl]="numericInput" type="number" />`,
        {
          hostProps: {
            numericInput: new FormControl(1000.12),
          },
        }
      );
      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      expect(spectator.element).toHaveValue('1,000.12');
    });

    it('should be able to receive value with locale radix point from form-control', () => {
      locale = 'da';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );
      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      numericInput.setValue('1000,12');
      expect(numericInput.value).toEqual('1000.12');
    });

    it('should be able to receive value as number from form-control', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );
      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      numericInput.setValue('1000.12');
      expect(numericInput.value).toEqual('1000.12');
    });

    it('should replace radix point recieved from form-control to locale radix point', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );
      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      numericInput.setValue('1000.12');
      expect(numericInput.value).toEqual('1000.12');
    });

    it('should update form value, on change', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );
      spectator.typeInElement('1,000.12', spectator.element);

      // @ts-ignore
      const numericInput = spectator.hostComponent.numericInput;
      expect(numericInput.value).toEqual('1000.12');
    });

    it('should update display value when form control value is set programmatically', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );
      const numericInput = spectator.hostComponent['numericInput'];

      numericInput.setValue(1000.12);

      expect(spectator.element).toHaveValue('1,000.12');
    });

    it('should format display value with EN locale group separator when typing', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );

      spectator.typeInElement('1000.12', spectator.element);

      expect(spectator.element).toHaveValue('1,000.12');
    });

    it('should format display value with DA locale group separator when typing', () => {
      locale = 'da';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [formControl]="numericInput" />`
      );

      spectator.typeInElement('1000,12', spectator.element);

      expect(spectator.element).toHaveValue('1.000,12');
    });
  });

  describe('negative numbers', () => {
    it('should not allow negative numbers as default', () => {
      spectator = createDirective(`<input kirby-input kirby-decimal-mask type="number" />`);
      spectator.typeInElement('-', spectator.element);
      expect(spectator.element).toHaveValue('');
    });

    it('should not allow negative numbers if "allowMinus" is set to false', () => {
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [allowMinus]="false" />`
      );
      spectator.typeInElement('-', spectator.element);
      expect(spectator.element).toHaveValue('');
    });

    it('should allow negative numbers, if min. is a negative number, even though allowMinus is set to false', () => {
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" min="-100" [allowMinus]="false" />`
      );
      spectator.typeInElement('-', spectator.element);
      expect(spectator.element).toHaveValue('-');
    });

    it('should allow negative numbers, if "allowMinus" is set to true', () => {
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" [allowMinus]="true" />`
      );
      spectator.typeInElement('-', spectator.element);
      expect(spectator.element).toHaveValue('-');
    });
  });

  describe('maxlength', () => {
    it('should restrict input according to maxlength', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" maxlength="4" precision="0" />`
      );
      spectator.typeInElement('10000', spectator.element);
      expect(spectator.element).toHaveValue('9,999');
    });

    it('should disable fractional digits', () => {
      locale = 'en-GB';
      spectator = createDirective(
        `<input kirby-input kirby-decimal-mask type="number" maxlength="4" />`
      );
      spectator.typeInElement('10000.88', spectator.element);
      expect(spectator.element).toHaveValue('9,999');
    });
  });

  describe('signal form', () => {
    function createSignalFormHost<T>(host: new () => T, hostLocale: 'da' | 'en-GB' = 'en-GB') {
      TestBed.configureTestingModule({
        providers: [{ provide: LOCALE_ID, useValue: hostLocale }],
      });
      const fixture = TestBed.createComponent(host);
      fixture.detectChanges();
      const debugElement = fixture.debugElement.query(By.directive(DecimalMaskDirective));
      return {
        fixture,
        host: fixture.componentInstance,
        element: debugElement.nativeElement as HTMLInputElement,
        directive: debugElement.injector.get(DecimalMaskDirective),
      };
    }

    function typeInElement(element: HTMLInputElement, value: string) {
      element.focus();
      element.value = value;
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }

    describe('when the field has no min or max constraint', () => {
      it('should bind min and max as undefined', () => {
        const { directive } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
        expect(directive.min).toBeUndefined();
        expect(directive.max).toBeUndefined();
      });
    });

    describe('when the field has min and max constraints', () => {
      it('should bind min and max from the field', () => {
        const { directive } = createSignalFormHost(SignalFormConstrainedHostComponent);
        expect(directive.min).toBe(0);
        expect(directive.max).toBe(100);
      });
    });

    describe('when typing', () => {
      it('should update the model with a number for EN locale', () => {
        const { host, element } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
        typeInElement(element, '1000.5');
        expect(element.value).toBe('1,000.5');
        expect(host.model().amount).toBe(1000.5);
      });

      it('should update the model with a number for DA locale', () => {
        const { host, element } = createSignalFormHost(SignalFormUnconstrainedHostComponent, 'da');
        typeInElement(element, '1000,5');
        expect(element.value).toBe('1.000,5');
        expect(host.model().amount).toBe(1000.5);
      });

      it('should update the model with null when the input is cleared', () => {
        const { host, element } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
        typeInElement(element, '1000');
        typeInElement(element, '');
        expect(host.model().amount).toBeNull();
      });

      it('should not have parse errors', () => {
        const { host, element } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
        typeInElement(element, '1000.5');
        expect(host.amountForm.amount().errors()).toEqual([]);
      });
    });

    describe('when the model is set programmatically', () => {
      it('should format the value for EN locale', () => {
        const { fixture, host, element } = createSignalFormHost(
          SignalFormUnconstrainedHostComponent
        );
        host.model.set({ amount: 2345.67 });
        fixture.detectChanges();
        expect(element.value).toBe('2,345.67');
        expect(host.model().amount).toBe(2345.67);
      });

      it('should format the value for DA locale', () => {
        const { fixture, host, element } = createSignalFormHost(
          SignalFormUnconstrainedHostComponent,
          'da'
        );
        host.model.set({ amount: 2345.67 });
        fixture.detectChanges();
        expect(element.value).toBe('2.345,67');
        expect(host.model().amount).toBe(2345.67);
      });

      it('should not mark the field as dirty', () => {
        const { fixture, host } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
        host.model.set({ amount: 2345.67 });
        fixture.detectChanges();
        expect(host.amountForm.amount().dirty()).toBeFalse();
      });
    });

    it('should mark the field as touched on blur', () => {
      const { host, element } = createSignalFormHost(SignalFormUnconstrainedHostComponent);
      element.dispatchEvent(new Event('blur'));
      expect(host.amountForm.amount().touched()).toBeTrue();
    });

    it('should disable the input when the field is disabled', () => {
      const { element } = createSignalFormHost(SignalFormDisabledHostComponent);
      expect(element.disabled).toBeTrue();
    });
  });
});
