import { Component, computed, isDevMode, signal } from '@angular/core';
import type { SidebarMenuSubComponent } from '../sidebar-menu-sub';

/**
 * An item in a sidebar menu. Put it in a list, with a `kirby-x-sidebar-menu-button` inside:
 *
 * ```html
 * <ul class="menu">
 *   <li kirby-x-sidebar-menu-item>
 *     <a kirby-x-sidebar-menu-button routerLink="/inbox" routerLinkActive>
 *       <kirby-icon name="inbox"></kirby-icon>
 *       Inbox
 *     </a>
 *   </li>
 * </ul>
 * ```
 *
 * It has no list marker, and none of the space Kirby puts between list items, so space the items with
 * the list instead, e.g. with `gap`. The list is a plain `ul`; remove its margin, padding and list
 * style. Inset it by `--kirby-spacing-xxs`, which the icon rail of a `kirby-x-sidebar` fits menu
 * buttons with.
 *
 * It can hold a submenu, a `ul[kirby-x-sidebar-menu-sub]` after the menu button, which
 * `kirbyXSidebarMenuSubTrigger` inside the item toggles by default.
 *
 * It's positioned, so content can be placed over its menu button, e.g. an action at its end.
 */
@Component({
  selector: 'li[kirby-x-sidebar-menu-item]',
  template: '<ng-content />',
  styleUrl: './sidebar-menu-item.component.scss',
})
export class SidebarMenuItemComponent {
  /** The submenu in the item. Only one submenu per item is supported. */
  readonly submenu = computed(() => this.#submenu());

  readonly #submenu = signal<SidebarMenuSubComponent | undefined>(undefined);

  /** @internal Returns a function that unregisters the submenu again. */
  register(submenu: SidebarMenuSubComponent): () => void {
    if (this.#submenu()) {
      if (isDevMode()) {
        throw new Error(
          'kirby-x-sidebar-menu-item: Only one kirby-x-sidebar-menu-sub per item is supported.'
        );
      }
      return () => undefined;
    }

    this.#submenu.set(submenu);
    return () => this.#submenu.set(undefined);
  }
}
