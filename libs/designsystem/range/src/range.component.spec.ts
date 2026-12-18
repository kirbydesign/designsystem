import { createHostFactory, SpectatorHost } from '@ngneat/spectator';
import { TestHelper } from '@kirbydesign/designsystem/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RangeComponent, RangeValue } from './range.component';

@Component({
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class OnPushHostComponent {}

describe('RangeComponent', () => {
  let spectator: SpectatorHost<RangeComponent<RangeValue>>;

  const createHost = createHostFactory({
    component: RangeComponent,
    imports: [TestHelper.ionicModuleForTest],
  });

  describe('default', () => {
    beforeEach(() => {
      spectator = createHost('<kirby-range></kirby-range>');
    });

    it('should create', () => {
      expect(spectator.component).toBeTruthy();
    });

    it('should always have a pinFormatter function when pin is set', () => {
      spectator.setHostInput('pin', true);
      expect(spectator.component.pinFormatter).toBeDefined();
    });

    it('should have a knob touch target of at least the fat finger size', async () => {
      const ionRange = spectator.query('ion-range');
      await TestHelper.whenReady(ionRange);
      const knobHandle = ionRange.shadowRoot.querySelector<HTMLElement>('[part~="knob-handle"]');
      const fatFingerSize = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--kirby-size-fat-finger')
      );

      const { width, height } = knobHandle.getBoundingClientRect();

      expect(width).toBeGreaterThanOrEqual(fatFingerSize);
      expect(height).toBeGreaterThanOrEqual(fatFingerSize);
    });
  });

  describe('with attributes', () => {
    it('should set aria-label attribute on ion-range', () => {
      spectator = createHost('<kirby-range aria-label="aria-test" ></kirby-range>');
      const ionRangeElement = spectator.query('ion-range');
      expect(ionRangeElement.getAttribute('aria-label')).toEqual('aria-test');
      expect(spectator.element.getAttribute('aria-label')).toBeNull();
    });

    it('should set aria-labelledby attribute on ion-range', () => {
      spectator = createHost('<kirby-range aria-labelledby="aria-test" ></kirby-range>');
      const ionRangeElement = spectator.query('ion-range');
      expect(ionRangeElement.getAttribute('aria-labelledby')).toEqual('aria-test');
      expect(spectator.element.getAttribute('aria-labelledby')).toBeNull();
    });
  });

  describe('when inside host component with ChangeDetectionStrategy.OnPush', () => {
    let spectator: SpectatorHost<RangeComponent<RangeValue>, OnPushHostComponent>;
    let formControl: FormControl;
    let ionRange: HTMLIonRangeElement;

    const createHost = createHostFactory({
      component: RangeComponent,
      host: OnPushHostComponent,
      imports: [TestHelper.ionicModuleForTest, ReactiveFormsModule],
    });

    beforeEach(async () => {
      formControl = new FormControl(25);
      spectator = createHost(
        '<kirby-range [formControl]="formControl" [min]="0" [max]="100"></kirby-range>',
        {
          hostProps: {
            formControl,
          },
        }
      );
      ionRange = spectator.query('ion-range');
      await TestHelper.whenReady(ionRange);
    });

    it('should update value when form control value changes', () => {
      expect(spectator.component.value).toBe(25);

      formControl.setValue(75);
      spectator.detectChanges();

      expect(spectator.component.value).toBe(75);
      expect(ionRange.value).toBe(75);
    });

    it('should update disabled state when form control is disabled', () => {
      expect(spectator.component.disabled).toBeFalsy();

      formControl.disable();
      spectator.detectChanges();

      expect(spectator.component.disabled).toBeTruthy();
      expect(ionRange.disabled).toBeTruthy();
    });

    it('should update disabled state when form control is enabled', () => {
      formControl.disable();
      spectator.detectChanges();
      expect(spectator.component.disabled).toBeTruthy();

      formControl.enable();
      spectator.detectChanges();

      expect(spectator.component.disabled).toBeFalsy();
      expect(ionRange.disabled).toBeFalsy();
    });

    it('should mark component for check when value is written', () => {
      const cdr = spectator.component['cdr'];
      spyOn(cdr, 'markForCheck');

      spectator.component.writeValue(10);

      expect(cdr.markForCheck).toHaveBeenCalledTimes(1);
    });

    describe('setDisabledState()', () => {
      it('should mark component for check when disabled state is set to true', () => {
        const cdr = spectator.component['cdr'];
        spyOn(cdr, 'markForCheck');

        spectator.component.setDisabledState(true);

        expect(cdr.markForCheck).toHaveBeenCalledTimes(1);
      });

      it('should mark component for check when disabled state is set to false', () => {
        const cdr = spectator.component['cdr'];
        spectator.component.disabled = true;
        spyOn(cdr, 'markForCheck');

        spectator.component.setDisabledState(false);

        expect(cdr.markForCheck).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('dual knobs', () => {
    let spectator: SpectatorHost<RangeComponent<RangeValue>, OnPushHostComponent>;
    let formControl: FormControl;
    let ionRange: HTMLIonRangeElement;

    const createHost = createHostFactory({
      component: RangeComponent,
      host: OnPushHostComponent,
      imports: [TestHelper.ionicModuleForTest, ReactiveFormsModule],
    });

    beforeEach(async () => {
      formControl = new FormControl({ lower: 20, upper: 80 });
      spectator = createHost(
        '<kirby-range [formControl]="formControl" [min]="0" [max]="100" [dualKnobs]="true"></kirby-range>',
        { hostProps: { formControl } }
      );
      ionRange = spectator.query('ion-range');
      await TestHelper.whenReady(ionRange);
    });

    it('should create with dualKnobs enabled', () => {
      expect(spectator.component.dualKnobs).toBeTrue();
    });

    it('should accept an object value with lower and upper', () => {
      expect(spectator.component.value).toEqual({ lower: 20, upper: 80 });
    });

    it('should update value when form control value changes', () => {
      formControl.setValue({ lower: 10, upper: 90 });
      spectator.detectChanges();

      expect(spectator.component.value).toEqual({ lower: 10, upper: 90 });
    });

    it('should emit change event with lower/upper object on value change', () => {
      const changeSpy = jasmine.createSpy('change');
      spectator.component.change.subscribe(changeSpy);

      spectator.component._onRangeValueChange({ detail: { value: { lower: 30, upper: 70 } } });

      expect(changeSpy).toHaveBeenCalledWith({ lower: 30, upper: 70 });
    });

    it('should emit move event with lower/upper object on knob move', () => {
      const moveSpy = jasmine.createSpy('move');
      spectator.component.move.subscribe(moveSpy);

      spectator.component._onRangeKnobMove({ detail: { value: { lower: 15, upper: 85 } } });

      expect(moveSpy).toHaveBeenCalledWith({ lower: 15, upper: 85 });
    });

    it('should mark component for check when dual-knob value is written', () => {
      const cdr = spectator.component['cdr'];
      spyOn(cdr, 'markForCheck');

      spectator.component.writeValue({ lower: 5, upper: 95 });

      expect(cdr.markForCheck).toHaveBeenCalledTimes(1);
    });

    describe('with ticks', () => {
      beforeEach(() => {
        spectator.component.ticks = true;
        spectator.component.step = 20;
        spectator.component.value = { lower: 20, upper: 80 };
      });

      it('should not propagate a value change when the value is already on a tick', () => {
        const propagateSpy = spyOn(spectator.component, 'propagateChange');

        spectator.component.ngOnChanges();

        expect(propagateSpy).not.toHaveBeenCalled();
      });

      it('should snap and propagate when the value is not on a tick', () => {
        const propagateSpy = spyOn(spectator.component, 'propagateChange');
        spectator.component.value = { lower: 24, upper: 76 };
        propagateSpy.calls.reset();

        spectator.component.ngOnChanges();

        expect(propagateSpy).toHaveBeenCalledOnceWith({ lower: 20, upper: 80 });
      });
    });

    it('should only apply the hover state to the hovered knob', async () => {
      const handleA = ionRange.shadowRoot.querySelector('.range-knob-handle-a');
      const knobA = handleA.querySelector('.range-knob');
      const knobB = ionRange.shadowRoot.querySelector('.range-knob-handle-b .range-knob');
      const idleKnobBackground = TestHelper.getCssProperty(knobA, '--knob-background');

      handleA.dispatchEvent(new MouseEvent('mouseenter'));
      await TestHelper.whenTrue(() => knobA.getAttribute('part').includes('hover'));

      expect(TestHelper.getCssProperty(knobA, '--knob-background')).not.toEqual(idleKnobBackground);
      expect(TestHelper.getCssProperty(knobB, '--knob-background')).toEqual(idleKnobBackground);
    });
  });
});
