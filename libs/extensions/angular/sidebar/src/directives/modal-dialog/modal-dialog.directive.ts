import {
  afterRenderEffect,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { FocusTrapFactory } from '@angular/cdk/a11y';

/**
 * Makes the host behave as a modal dialog while active: focus moves inside and is trapped there,
 * Escape dismisses it, and the page behind it doesn't scroll.
 */
@Directive({
  selector: '[kirbyXModalDialog]',
  host: {
    '[attr.role]': 'active() ? "dialog" : null',
    '[attr.aria-modal]': 'active() ? "true" : null',
    '[attr.tabindex]': 'active() ? -1 : null',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class ModalDialogDirective {
  readonly active = input.required<boolean>({ alias: 'kirbyXModalDialog' });
  readonly dismiss = output<void>();

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly focusTrap = inject(FocusTrapFactory).create(this.element, true);
  private activated = false;
  private previousFocus: HTMLElement | null = null;
  private previousOverflow = '';

  constructor() {
    afterRenderEffect(() => (this.active() ? this.activate() : this.deactivate()));
    inject(DestroyRef).onDestroy(() => {
      this.deactivate();
      this.focusTrap.destroy();
    });
  }

  protected onEscape(event: Event): void {
    // Content inside may have handled Escape already, e.g. to close a dropdown.
    if (!this.active() || event.defaultPrevented) return;
    event.preventDefault();
    this.dismiss.emit();
  }

  private activate(): void {
    if (this.activated) return;
    this.activated = true;

    this.previousFocus = this.document.activeElement as HTMLElement | null;
    this.previousOverflow = this.document.documentElement.style.overflow;
    this.document.documentElement.style.overflow = 'hidden';

    this.focusTrap.attachAnchors();
    this.focusTrap.enabled = true;
    this.focusTrap.focusInitialElementWhenReady().then((focused) => {
      // Without anything focusable inside, focus the dialog itself so focus doesn't stay behind it.
      if (!focused && this.activated) this.element.focus();
    });
  }

  private deactivate(): void {
    if (!this.activated) return;
    this.activated = false;

    this.focusTrap.enabled = false;
    this.document.documentElement.style.overflow = this.previousOverflow;

    // Only return focus when the dialog was hidden, as focus would be lost otherwise. It stays put
    // when the dialog just stops being modal, e.g. when the sidebar stops overlaying on a wider screen.
    if (this.element.hasAttribute('inert')) this.previousFocus?.focus();
    this.previousFocus = null;
  }
}
