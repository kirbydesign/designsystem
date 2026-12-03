import { DestroyRef, ElementRef, inject } from '@angular/core';
import { FocusTrapFactory } from '@angular/cdk/a11y';

/**
 * Creates a focus trap for the host element, destroyed along with it.
 *
 * Must be called in an injection context, e.g. a constructor.
 */
export function injectFocusTrap() {
  const element: HTMLElement = inject(ElementRef).nativeElement;

  const focusTrap = inject(FocusTrapFactory).create(element, true);
  let previousFocus: HTMLElement | null = null;
  inject(DestroyRef).onDestroy(() => focusTrap.destroy());

  return {
    /**
     * Moves focus inside the element and keeps it there. If nothing inside can take focus, the
     * element itself is focused, so it needs `tabindex="-1"`.
     */
    enable(): void {
      previousFocus = element.ownerDocument.activeElement as HTMLElement | null;

      focusTrap.attachAnchors();
      focusTrap.enabled = true;
      focusTrap.focusInitialElementWhenReady().then((focused) => {
        if (!focused && focusTrap.enabled) element.focus();
      });
    },

    /** Lets focus leave the element again, optionally returning it to where it was when enabled. */
    disable({ returnFocus }: { returnFocus: boolean }): void {
      focusTrap.enabled = false;
      if (returnFocus) previousFocus?.focus();
      previousFocus = null;
    },
  };
}
