import { computed, Directive, inject, input, isDevMode } from '@angular/core';
import { SidebarComponent } from '../../public-components/sidebar';
import { SidebarMenuItemComponent } from '../../public-components/sidebar-menu-item';
import { SidebarMenuSubComponent } from '../../public-components/sidebar-menu-sub';
import { SIDEBAR_MENU_SUB_CONFIG } from '../../tokens';

/**
 * Toggles a `ul[kirby-x-sidebar-menu-sub]` on click, and reflects its state in `aria-expanded` and
 * `aria-controls`. Style an indicator, e.g. an arrow, with `[aria-expanded='true']`, or export the
 * trigger to follow its state in a template:
 *
 * ```html
 * <button kirby-x-sidebar-menu-button kirbyXSidebarMenuSubTrigger #trigger="kirbyXSidebarMenuSubTrigger">
 *   <kirby-icon [name]="trigger.expanded() ? 'arrow-down' : 'arrow-more'"></kirby-icon>
 *   Accounts
 * </button>
 * ```
 *
 * In a `kirby-x-sidebar` collapsed to icons, where the submenu is hidden, it opens the sidebar and the
 * submenu, unless set otherwise with `provideSidebarConfig({ menuSub: { triggerRailBehavior } })`.
 */
@Directive({
  selector: '[kirbyXSidebarMenuSubTrigger]',
  exportAs: 'kirbyXSidebarMenuSubTrigger',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-expanded]': 'passive() ? null : (submenu()?.expanded() ?? null)',
    '[attr.aria-controls]': 'passive() ? null : (submenu()?.id() ?? null)',
  },
})
export class SidebarMenuSubTriggerDirective {
  /**
   * The submenu to toggle. When omitted, the trigger targets the submenu in the surrounding
   * `kirby-x-sidebar-menu-item`.
   */
  readonly target = input<SidebarMenuSubComponent | ''>('', {
    alias: 'kirbyXSidebarMenuSubTrigger',
  });

  /** Whether the submenu shows, as far as the trigger is concerned. */
  readonly expanded = computed(() => !this.passive() && !!this.submenu()?.expanded());

  protected readonly submenu = computed(() => this.target() || this.item?.submenu());
  protected readonly passive = computed(
    () => this.inRail() && this.config.triggerRailBehavior === 'none'
  );

  private readonly config = inject(SIDEBAR_MENU_SUB_CONFIG);

  private readonly item = inject(SidebarMenuItemComponent, { optional: true });
  private readonly sidebar = inject(SidebarComponent, { optional: true });
  private readonly inRail = computed(() => this.sidebar?.state() === 'icon');

  protected toggle(): void {
    if (this.passive()) return;

    const submenu = this.submenu();
    if (!submenu) {
      if (isDevMode()) {
        throw new Error(
          'kirbyXSidebarMenuSubTrigger: No submenu to toggle. Either pass one, e.g. ' +
            '[kirbyXSidebarMenuSubTrigger]="submenu", or place the trigger inside a ' +
            'kirby-x-sidebar-menu-item with a kirby-x-sidebar-menu-sub.'
        );
      }
      return;
    }

    if (this.inRail()) {
      this.sidebar?.open.set(true);
      submenu.open.set(true);
    } else {
      submenu.toggle();
    }
  }
}
