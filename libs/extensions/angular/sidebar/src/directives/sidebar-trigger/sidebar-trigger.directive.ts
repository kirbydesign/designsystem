import { computed, Directive, ElementRef, inject, input, isDevMode } from '@angular/core';
import { SidebarComponent } from '../../components/sidebar';
import { SidebarContainerComponent } from '../../components/sidebar-container';

@Directive({
  selector: '[kirbyXSidebarTrigger]',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-expanded]': 'sidebar()?.expanded() ?? null',
    '[attr.aria-controls]': 'sidebar()?.panelId ?? null',
  },
})
export class SidebarTriggerDirective {
  /**
   * The sidebar to toggle. When omitted, the trigger targets the sidebar in the surrounding
   * `kirby-x-sidebar-container`, provided it holds exactly one.
   */
  readonly target = input<SidebarComponent | ''>('', { alias: 'kirbyXSidebarTrigger' });

  private readonly container = inject(SidebarContainerComponent, { optional: true });
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly sidebar = computed(() => this.target() || this.container?.defaultSidebar());

  protected toggle(): void {
    const sidebar = this.sidebar();
    if (!sidebar && isDevMode()) {
      throw new Error(
        'kirbyXSidebarTrigger: No sidebar to toggle. Either pass one, e.g. [kirbyXSidebarTrigger]="sidebar", ' +
          'or place the trigger inside a kirby-x-sidebar-container that holds exactly one sidebar.'
      );
    }
    // Safari doesn't focus buttons on click, but the sidebar returns focus to whatever had focus
    // when it opened.
    this.element.focus();
    sidebar?.toggle();
  }
}
