import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostBinding,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  Renderer2,
  RendererStyleFlags2,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardComponent } from '@kirbydesign/designsystem/card';
import { InputComponent, InputSize } from '@kirbydesign/designsystem/form-field';
import { UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { ItemComponent } from '@kirbydesign/designsystem/item';
import { PopoverComponent } from '@kirbydesign/designsystem/popover';
import { forwardAttributes, ResizeObserverService } from '@kirbydesign/designsystem/shared';
import { SpinnerComponent } from '@kirbydesign/designsystem/spinner';
import { FORM_FIELD_CONTROL, FormFieldControl } from '@kirbydesign/designsystem/types';
import { AutocompleteItemTemplateDirective } from './autocomplete-item-template.directive';

@Component({
  selector: 'kirby-x-autocomplete',
  templateUrl: './autocomplete.component.html',
  styleUrls: ['./autocomplete.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true,
    },
    {
      provide: FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => AutocompleteComponent),
    },
  ],
  imports: [
    NgTemplateOutlet,
    InputComponent,
    ButtonComponent,
    IconComponent,
    PopoverComponent,
    CardComponent,
    ItemComponent,
    SpinnerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocompleteComponent
  implements OnChanges, AfterViewInit, OnDestroy, ControlValueAccessor, FormFieldControl
{
  private static readonly ITEM_HEIGHT = 44; // Height of a standard kirby-item
  private static readonly VIEWPORT_PADDING = 12; // Same as the popover

  /**
   * The results for the current search term. Update them when `searchTermChange` emits.
   */
  @Input()
  public items: unknown[] | null | undefined = [];

  /**
   * When `true`, a loading indicator is shown instead of the items, e.g. while fetching results.
   */
  @Input()
  public loading = false;

  /**
   * The minimum number of characters required before `searchTermChange` emits and results are shown.
   */
  @Input()
  public minSearchLength = 1;

  /**
   * The maximum number of results to show. Shows all items when not set.
   */
  @Input()
  public maxResults?: number;

  /**
   * The maximum number of results visible at a time, before the list scrolls.
   * Based on the height of a standard `kirby-item`.
   * Fewer results are visible when there isn't enough room in the viewport.
   */
  @Input()
  public maxVisibleResults = 8;

  /**
   * The name of the property to use as the display text, when items are objects.
   */
  @Input()
  public itemTextProperty = 'text';

  /**
   * When `true`, any typed text is accepted as the value.
   * When `false`, the value can only be set by selecting an item, and unselected text is reverted on blur.
   */
  @Input()
  public allowFreeText = false;

  /**
   * When `true`, a button for clearing the text and selection is shown when the input has text.
   */
  @Input()
  public clearable = true;

  /**
   * The accessible label of the clear button.
   */
  @Input()
  public clearButtonLabel = 'Clear';

  /**
   * The placeholder text to display in the input when it is empty.
   */
  @Input()
  public placeholder = 'Please search...';

  /**
   * The text to display when there are no results.
   */
  @Input()
  public noSearchResultsText = 'No results found.';

  /**
   * The text announced by screen readers when results are shown, followed by the number of results.
   */
  @Input()
  public resultsAnnouncement = 'Results available:';

  /**
   * The size of the input element.
   */
  @Input()
  public size: InputSize | `${InputSize}` = InputSize.medium;

  /**
   * When `true`, the user cannot interact with the autocomplete.
   */
  @Input()
  public disabled = false;

  /**
   * Will emit the new value when error changes.
   */
  @Output()
  public hasErrorChange = new EventEmitter<boolean>();
  private _hasError = false;

  /**
   * When `true`, the autocomplete will be styled with error styles.
   */
  @Input()
  public get hasError(): boolean {
    return this._hasError;
  }

  public set hasError(value: boolean) {
    if (this._hasError !== value) {
      this._hasError = value;
      this.hasErrorChange.emit(value);
    }
  }

  /**
   * Emits the trimmed search term when the user types, once it has `minSearchLength` characters.
   */
  @Output()
  public searchTermChange = new EventEmitter<string>();

  /**
   * Emits the item when the user selects one, and `null` when the selection is cleared.
   */
  @Output()
  public change = new EventEmitter<unknown>();

  @HostBinding('attr.disabled')
  public get _isDisabled(): 'disabled' | null {
    return this.disabled ? 'disabled' : null;
  }

  // Prevent Ionic blur on scroll
  @HostBinding('attr.no-blur')
  public readonly _noBlurOnScroll = true;

  @ContentChild(AutocompleteItemTemplateDirective, { read: TemplateRef })
  public itemTemplate?: TemplateRef<unknown>;

  @ViewChild(PopoverComponent)
  private popover?: PopoverComponent;

  @ViewChild(CardComponent, { read: ElementRef })
  private cardElement?: ElementRef<HTMLElement>;

  @ViewChild('rootElement', { static: true })
  private rootElement!: ElementRef<HTMLElement>;

  @ViewChild(InputComponent, { static: true, read: ElementRef })
  private textInput!: ElementRef<HTMLInputElement>;

  public get interactiveElement(): HTMLElement {
    return this.textInput.nativeElement;
  }

  public isOpen = false;
  public value: unknown = null;

  protected listboxId = UniqueIdGenerator.scopedTo('kirby-x-autocomplete').next();
  protected results: unknown[] = [];
  protected focusedIndex = -1;
  protected liveRegionText = '';
  protected hasText = false;

  private selectedItem: unknown = null;
  private disposePointerDownListener?: () => void;
  private announceTimeout: ReturnType<typeof setTimeout> | undefined;
  private onChange: (value: unknown) => void = () => {
    /* empty */
  };
  private onTouched: () => void = () => {
    /* empty */
  };

  public constructor(
    private renderer: Renderer2,
    private elementRef: ElementRef<HTMLElement>,
    private cdr: ChangeDetectorRef,
    private resizeObserverService: ResizeObserverService
  ) {}

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] || changes['maxResults']) {
      const items = this.items ?? [];
      this.results = this.maxResults === undefined ? items : items.slice(0, this.maxResults);
      this.focusedIndex = -1;
    }
    if ((changes['items'] || changes['loading']) && this.isOpen && !this.loading) {
      this.announce(
        this.results.length
          ? `${this.resultsAnnouncement} ${this.results.length}`
          : this.noSearchResultsText
      );
    }
  }

  public ngAfterViewInit(): void {
    forwardAttributes(
      this.elementRef.nativeElement,
      ['aria-label', 'aria-labelledby'],
      this.renderer,
      this.textInput.nativeElement
    );

    this.resizeObserverService.observe(this.elementRef, (entry) => {
      const card = this.cardElement?.nativeElement;
      if (card && entry.contentRect.width > 0) {
        const width = `${entry.contentRect.width}px`;
        this.renderer.setStyle(card, '--kirby-card-width', width, RendererStyleFlags2.DashCase);
      }
    });
  }

  public ngOnDestroy(): void {
    clearTimeout(this.announceTimeout);
    this.disposePointerDownListener?.();
    this.resizeObserverService.unobserve(this.elementRef);
  }

  public writeValue(value: unknown): void {
    this.value = value ?? null;
    this.selectedItem = this.value;
    this.setText(this.getItemText(this.value));
  }

  public registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  public setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (isDisabled) {
      this.close();
    }
    this.cdr.markForCheck();
  }

  public close(): void {
    if (!this.isOpen) return;
    // Emits willHide, which updates the state
    this.popover?.hide();
  }

  /**
   * Clears the text and the selected item, and moves focus to the input.
   */
  public clear(): void {
    this.setText('');
    this.close();
    if (this.allowFreeText) {
      this.updateValue(null);
    }
    this.clearSelection();
    this.textInput.nativeElement.focus();
  }

  public getItemText(item: unknown): string {
    if (typeof item === 'string') return item;
    if (typeof item === 'object' && item !== null) {
      const text: unknown = Reflect.get(item, this.itemTextProperty);
      return typeof text === 'string' ? text : '';
    }
    return '';
  }

  protected getItemId(index: number): string {
    return `${this.listboxId}-item-${index}`;
  }

  protected onInput(): void {
    const text = this.textInput.nativeElement.value;
    this.hasText = !!text;
    if (this.allowFreeText) {
      this.selectedItem = null;
      this.updateValue(text || null);
    } else if (!text) {
      this.clearSelection();
    }

    const searchTerm = text.trim();
    if (searchTerm.length < this.minSearchLength) {
      this.close();
      return;
    }
    this.searchTermChange.emit(searchTerm);
    this.open();
  }

  protected onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        this.moveFocus(event.key === 'ArrowDown' ? 1 : -1);
        break;
      case 'Enter':
        this.onEnter(event);
        break;
      case 'Escape':
        if (this.isOpen) {
          event.stopPropagation();
          this.close();
        }
        break;
    }
  }

  protected onItemSelect(item: unknown): void {
    this.selectedItem = item;
    this.setText(this.getItemText(item));
    this.close();
    this.updateValue(item);
    this.change.emit(item);
  }

  protected onPopoverWillHide(): void {
    this.isOpen = false;
    this.disposePointerDownListener?.();
    this.disposePointerDownListener = undefined;
    this.cdr.markForCheck();
  }

  @HostListener('focusout')
  public onFocusOut(): void {
    // Wait for focus to settle, as it stays on the input when the window loses focus
    setTimeout(() => {
      const host = this.elementRef.nativeElement;
      if (host.contains(host.ownerDocument.activeElement)) return;

      this.close();
      if (!this.allowFreeText) {
        this.setText(this.getItemText(this.selectedItem));
      }
      this.onTouched();
    });
  }

  private open(): void {
    if (this.isOpen || this.disabled) return;
    this.isOpen = true;
    this.popover?.show();
    this.placeResults();
    // Pointer events pass through the popover backdrop, but iOS doesn't blur the input when tapping outside
    this.disposePointerDownListener = this.renderer.listen('document', 'pointerdown', (event) =>
      this.onDocumentPointerDown(event)
    );
    this.cdr.markForCheck();
  }

  private onDocumentPointerDown(event: PointerEvent): void {
    const target = event.target as Node | null;
    const isInside =
      this.elementRef.nativeElement.contains(target) ||
      this.cardElement?.nativeElement.contains(target);
    if (!isInside) {
      this.textInput.nativeElement.blur();
    }
  }

  /**
   * The results open below the input, or above when only the space above fits the full list.
   * When neither fits the full list, a smaller list opens below.
   */
  private placeResults(): void {
    const card = this.cardElement?.nativeElement;
    if (!card) return;

    // The visual viewport excludes the on-screen keyboard on mobile devices
    const viewport = window.visualViewport;
    const viewportTop = viewport?.offsetTop ?? 0;
    const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
    const { top, bottom } = this.rootElement.nativeElement.getBoundingClientRect();
    const spaceBelow = viewportBottom - bottom - AutocompleteComponent.VIEWPORT_PADDING;
    const spaceAbove = top - viewportTop - AutocompleteComponent.VIEWPORT_PADDING;
    const maxHeight = this.maxVisibleResults * AutocompleteComponent.ITEM_HEIGHT;
    const opensUpwards = spaceBelow < maxHeight && spaceAbove >= maxHeight;

    this.renderer.setStyle(
      card,
      '--kirby-x-autocomplete-max-height',
      `${Math.min(maxHeight, opensUpwards ? spaceAbove : spaceBelow)}px`,
      RendererStyleFlags2.DashCase
    );

    // The popover positions itself from the height of its content in the animation frame after `show()`,
    // before the results are known. Size the card until then, to make it open in the chosen direction.
    const [property, value] = opensUpwards ? ['min-height', '100vh'] : ['max-height', '0px'];
    this.renderer.setStyle(card, property, value);
    requestAnimationFrame(() => this.renderer.removeStyle(card, property));
  }

  private onEnter(event: KeyboardEvent): void {
    // Enter confirms the text composition when typing with an Input Method Editor (IME)
    if (event.isComposing || !this.isOpen) return;

    const focusedItem = this.loading ? undefined : this.results[this.focusedIndex];
    if (focusedItem === undefined) {
      this.close();
      return;
    }
    // Prevent submitting a surrounding form
    event.preventDefault();
    this.onItemSelect(focusedItem);
  }

  private moveFocus(direction: 1 | -1): void {
    if (!this.isOpen) {
      if (this.textInput.nativeElement.value.trim().length >= this.minSearchLength) {
        this.open();
      }
      return;
    }

    const lastIndex = this.results.length - 1;
    if (this.loading || lastIndex < 0) return;

    const next =
      this.focusedIndex === -1 && direction === -1 ? lastIndex : this.focusedIndex + direction;
    this.focusedIndex = Math.min(lastIndex, Math.max(0, next));
    this.cdr.markForCheck();

    const id = this.getItemId(this.focusedIndex);
    this.cardElement?.nativeElement.querySelector(`#${id}`)?.scrollIntoView?.({ block: 'nearest' });
  }

  private clearSelection(): void {
    if (this.selectedItem === null) return;
    this.selectedItem = null;
    this.updateValue(null);
    this.change.emit(null);
  }

  private updateValue(value: unknown): void {
    if (value === this.value) return;
    this.value = value;
    this.onChange(value);
  }

  private setText(text: string): void {
    this.textInput.nativeElement.value = text;
    this.hasText = !!text;
    this.cdr.markForCheck();
  }

  private announce(message: string): void {
    clearTimeout(this.announceTimeout);
    this.liveRegionText = '';
    // Reset after a short delay, so the same message can be announced again
    this.announceTimeout = setTimeout(() => {
      this.liveRegionText = message;
      this.cdr.markForCheck();
    }, 100);
  }
}
