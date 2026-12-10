import { computed, Directive, ElementRef, inject, input, isDevMode } from '@angular/core';
import { SidebarComponent } from '../../public-components/sidebar';
import { SidebarContainerComponent } from '../../public-components/sidebar-container';

/**
 * Toggles a `kirby-x-sidebar` on click, and reflects its state in `aria-expanded` and
 * `aria-controls`.
 */
@Directive({
  selector: '[kirbyXSidebarTrigger]',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-expanded]': 'sidebar()?.expanded() ?? null',
    '[attr.aria-controls]': 'sidebar()?.id() ?? null',
  },
})
export class SidebarTriggerDirective {
  /**
   * The sidebar to toggle. When omitted, the trigger targets the sidebar in the surrounding
   * `kirby-x-sidebar-container`.
   */
  readonly target = input<SidebarComponent | ''>('', { alias: 'kirbyXSidebarTrigger' });

  protected readonly sidebar = computed(() => this.target() || this.container?.sidebar());

  private readonly container = inject(SidebarContainerComponent, { optional: true });
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected toggle(): void {
    const sidebar = this.sidebar();
    if (!sidebar && isDevMode()) {
      throw new Error(
        'kirbyXSidebarTrigger: No sidebar to toggle. Either pass one, e.g. [kirbyXSidebarTrigger]="sidebar", ' +
          'or place the trigger inside a kirby-x-sidebar-container with a sidebar.'
      );
    }
    // Safari doesn't focus buttons on click, but the sidebar returns focus to whatever had focus
    // when it opened.
    this.element.focus();
    sidebar?.toggle();
  }
}
