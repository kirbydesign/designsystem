import { fakeAsync, tick } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestHelper } from '@kirbydesign/designsystem/testing';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { ItemModule } from '@kirbydesign/designsystem/item';
import { AutocompleteItemTemplateDirective } from './autocomplete-item-template.directive';
import { AutocompleteComponent } from './autocomplete.component';

type Company = { name: string; cvr: string };

const companies: Company[] = [
  { name: 'Bankdata', cvr: '11111111' },
  { name: 'Bank of Kirby', cvr: '22222222' },
  { name: 'Banking Bros', cvr: '33333333' },
];

describe('AutocompleteComponent', () => {
  let spectator: SpectatorHost<AutocompleteComponent>;
  let input: HTMLInputElement;

  const createHost = createHostFactory({
    component: AutocompleteComponent,
    imports: [
      TestHelper.ionicModuleForTest,
      ReactiveFormsModule,
      ItemModule,
      AutocompleteItemTemplateDirective,
    ],
  });

  const options = () => Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
  const popoverText = () => document.querySelector('kirby-popover')?.textContent ?? '';

  const type = (text: string) => {
    spectator.typeInElement(text, input);
    spectator.detectChanges();
  };

  const keydown = (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    input.dispatchEvent(event);
    spectator.detectChanges();
    return event;
  };

  const blur = () => {
    input.focus();
    input.blur();
    tick();
    spectator.detectChanges();
  };

  const setup = (template: string, hostProps: Record<string, unknown> = {}) => {
    spectator = createHost(template, { hostProps });
    const inputElement = spectator.query<HTMLInputElement>('input[kirby-input]');
    if (!inputElement) throw new Error('Input element not found');
    input = inputElement;
  };

  afterEach(() => {
    jest.restoreAllMocks();
    spectator.component.close();
    document.querySelectorAll('kirby-popover').forEach((el) => el.remove());
  });

  describe('by default', () => {
    let control: FormControl<Company | null>;
    let searchTermChange: jest.Mock;
    let change: jest.Mock;

    beforeEach(() => {
      control = new FormControl<Company | null>(null);
      searchTermChange = jest.fn();
      change = jest.fn();
      setup(
        `<kirby-x-autocomplete
          itemTextProperty="name"
          [items]="items"
          [loading]="loading"
          [minSearchLength]="2"
          [maxResults]="maxResults"
          [formControl]="control"
          (searchTermChange)="searchTermChange($event)"
          (change)="change($event)"
        />`,
        {
          items: companies,
          loading: false,
          maxResults: undefined,
          control,
          searchTermChange,
          change,
        }
      );
    });

    it('should not emit searchTermChange or open before the term reaches minSearchLength', () => {
      type(' b ');

      expect(searchTermChange).not.toHaveBeenCalled();
      expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    it('should emit the trimmed search term and show the items', () => {
      type(' bank ');

      expect(searchTermChange).toHaveBeenCalledWith('bank');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      expect(options()).toHaveLength(3);
      expect(options()[0]).toHaveText('Bankdata');
    });

    it('should show a spinner instead of the items while loading', () => {
      spectator.setHostInput({ loading: true });
      type('bank');

      expect(document.querySelector('kirby-spinner')).not.toBeNull();
      expect(options()).toHaveLength(0);
    });

    it('should limit the number of items shown to maxResults', () => {
      spectator.setHostInput({ maxResults: 2 });
      type('bank');

      expect(options()).toHaveLength(2);
    });

    it('should show the no results text when there are no items', () => {
      spectator.setHostInput({ items: [] });
      type('xyz');

      expect(popoverText()).toContain('No results found.');
    });

    it('should select the focused item with arrow keys and enter', () => {
      type('bank');

      keydown('ArrowDown');
      keydown('ArrowDown');
      expect(input).toHaveAttribute('aria-activedescendant', options()[1].id);

      const enter = keydown('Enter');

      expect(enter.defaultPrevented).toBe(true);
      expect(control.value).toBe(companies[1]);
      expect(change).toHaveBeenCalledWith(companies[1]);
      expect(input.value).toBe('Bank of Kirby');
      expect(input).toHaveAttribute('aria-expanded', 'false');
    });

    it('should not select while composing text with an IME', () => {
      type('bank');
      keydown('ArrowDown');

      keydown('Enter', { isComposing: true });

      expect(control.value).toBeNull();
    });

    it('should select an item on click', () => {
      type('bank');

      options()[2].click();
      spectator.detectChanges();

      expect(control.value).toBe(companies[2]);
      expect(input.value).toBe('Banking Bros');
    });

    it('should revert unselected text to the selected item on blur', fakeAsync(() => {
      type('bank');
      options()[0].click();
      type('Bankd');

      blur();

      expect(input.value).toBe('Bankdata');
      expect(control.value).toBe(companies[0]);
      expect(control.touched).toBe(true);
    }));

    it('should clear the selection when the text is deleted', () => {
      type('bank');
      options()[0].click();

      type('');

      expect(control.value).toBeNull();
      expect(change).toHaveBeenLastCalledWith(null);
    });

    it('should close and revert unselected text when pointing outside', fakeAsync(() => {
      type('bank');
      options()[0].click();
      input.focus();
      type('Bankd');

      document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      tick();
      spectator.detectChanges();

      expect(document.activeElement).not.toBe(input);
      expect(input).toHaveAttribute('aria-expanded', 'false');
      expect(input.value).toBe('Bankdata');
      expect(control.touched).toBe(true);
    }));

    it('should keep focus when pointing at the results', () => {
      input.focus();
      type('bank');

      options()[0].dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));

      expect(document.activeElement).toBe(input);
    });

    it('should clear the text and selection with the clear button', () => {
      expect(spectator.query('.clear-button')).toBeNull();
      type('bank');
      options()[0].click();
      spectator.detectChanges();

      spectator.click('.clear-button');

      expect(input.value).toBe('');
      expect(control.value).toBeNull();
      expect(change).toHaveBeenLastCalledWith(null);
      expect(document.activeElement).toBe(input);
      expect(spectator.query('.clear-button')).toBeNull();
    });

    describe('when opening', () => {
      const card = () => document.querySelector<HTMLElement>('kirby-card');
      const placeInput = (top: number, bottom: number) => {
        const wrapper = spectator.query<HTMLElement>('.input-wrapper');
        if (!wrapper) throw new Error('Input wrapper not found');
        jest.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect);
      };

      it('should open below when there is room for the full list', () => {
        placeInput(100, 140);
        type('bank');

        expect(card()?.style.maxHeight).toBe('0px');
        expect(card()?.style.getPropertyValue('--kirby-x-autocomplete-max-height')).toBe('352px');
      });

      it('should open above when there is only room for the full list above', () => {
        placeInput(window.innerHeight - 100, window.innerHeight - 60);
        type('bank');

        expect(card()?.style.minHeight).toBe('100vh');
        expect(card()?.style.getPropertyValue('--kirby-x-autocomplete-max-height')).toBe('352px');
      });

      it('should open a smaller list below when there is room for the full list in neither direction', () => {
        const spaceBelow = 100;
        placeInput(200, window.innerHeight - spaceBelow);
        type('bank');

        expect(card()?.style.maxHeight).toBe('0px');
        expect(card()?.style.getPropertyValue('--kirby-x-autocomplete-max-height')).toBe(
          `${spaceBelow - 12}px`
        );
      });

      it('should limit the height of the list to maxVisibleResults', () => {
        spectator.component.maxVisibleResults = 3;
        placeInput(100, 140);
        type('bank');

        expect(card()?.style.getPropertyValue('--kirby-x-autocomplete-max-height')).toBe('132px');
      });
    });

    it('should display the text of a value written by the form', () => {
      control.setValue(companies[2]);

      expect(input.value).toBe('Banking Bros');
    });

    it('should disable the input when the form control is disabled', () => {
      control.disable();
      spectator.detectChanges();

      expect(input.disabled).toBe(true);
    });
  });

  describe('when not clearable', () => {
    it('should not show the clear button', () => {
      setup(`<kirby-x-autocomplete [clearable]="false" />`);

      type('bank');

      expect(spectator.query('.clear-button')).toBeNull();
    });
  });

  describe('with custom texts', () => {
    it('should use the provided texts', fakeAsync(() => {
      spectator = createHost(
        `<kirby-x-autocomplete
          [items]="items"
          placeholder="Søg..."
          noSearchResultsText="Ingen resultater"
          resultsAnnouncement="Tilgængelige resultater:"
          clearButtonLabel="Ryd"
        />`,
        { hostProps: { items: [] } }
      );
      input = spectator.query<HTMLInputElement>('input[kirby-input]') as HTMLInputElement;

      type('a');

      expect(input.placeholder).toBe('Søg...');
      expect(popoverText()).toContain('Ingen resultater');
      expect(spectator.query('.clear-button')).toHaveAttribute('aria-label', 'Ryd');

      spectator.setHostInput({ items: [{ text: 'A' }, { text: 'B' }] });
      tick(100);
      spectator.detectChanges();

      expect(spectator.query('[aria-live]')).toHaveText('Tilgængelige resultater: 2');
    }));
  });

  describe('with allowFreeText', () => {
    it('should use the typed text as value and keep it on blur', fakeAsync(() => {
      const control = new FormControl<string | null>(null);
      setup(`<kirby-x-autocomplete [allowFreeText]="true" [formControl]="control" />`, {
        control,
      });

      type('Some company');
      blur();

      expect(control.value).toBe('Some company');
      expect(input.value).toBe('Some company');
    }));
  });

  describe('with custom item template', () => {
    beforeEach(() => {
      setup(
        `<kirby-x-autocomplete [items]="items">
          <kirby-item *kirbyXAutocompleteItemTemplate="let item; let focused = focused" [class.focused]="focused">
            <p class="custom">{{ item.cvr }}</p>
          </kirby-item>
        </kirby-x-autocomplete>`,
        { items: companies }
      );
      type('bank');
    });

    it('should render the template inside each option', () => {
      expect(options()[1].querySelector('.custom')).toHaveText('22222222');
    });

    it('should pass the focused state to the template', () => {
      keydown('ArrowDown');

      expect(options()[0].querySelector('kirby-item')).toHaveClass('focused');
    });

    it('should select an item on click', () => {
      options()[1].querySelector<HTMLElement>('.custom')?.click();
      spectator.detectChanges();

      expect(spectator.component.value).toBe(companies[1]);
    });
  });
});
