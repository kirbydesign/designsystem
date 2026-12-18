import { DestroyRef, ElementRef, inject } from '@angular/core';
import { FocusTrapFactory } from '@angular/cdk/a11y';

export function injectFocusTrap() {
  const element: HTMLElement = inject(ElementRef).nativeElement;

  const focusTrap = inject(FocusTrapFactory).create(element, true);
  let previousFocus: HTMLElement | null = null;
  inject(DestroyRef).onDestroy(() => focusTrap.destroy());

  return {
    /** If nothing inside can take focus, the element itself is focused, so it needs `tabindex="-1"`. */
    enable(): void {
      previousFocus = element.ownerDocument.activeElement as HTMLElement | null;

      focusTrap.attachAnchors();
      focusTrap.enabled = true;
      focusTrap.focusInitialElementWhenReady().then((focused) => {
        if (!focused && focusTrap.enabled) element.focus();
      });
    },

    disable({ returnFocus }: { returnFocus: boolean }): void {
      focusTrap.enabled = false;
      if (returnFocus) previousFocus?.focus();
      previousFocus = null;
    },
  };
}
