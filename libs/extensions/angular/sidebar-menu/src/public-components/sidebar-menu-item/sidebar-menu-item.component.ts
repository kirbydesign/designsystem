import { Component, computed, inject, isDevMode, signal } from '@angular/core';
import { SIDEBAR_MENU_ITEM_CONFIG } from '../../tokens';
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
 * It can hold an action, e.g. a "more" button, with `slot="action"`, at the end of the menu button,
 * as it can't go inside it, e.g. a Kirby button:
 *
 * ```html
 * <li kirby-x-sidebar-menu-item>
 *   <a kirby-x-sidebar-menu-button routerLink="/inbox" routerLinkActive>…</a>
 *   <button
 *     kirby-button
 *     slot="action"
 *     size="xs"
 *     attentionLevel="3"
 *     [noDecoration]="true"
 *     aria-label="More for Inbox"
 *   >
 *     <kirby-icon name="more"></kirby-icon>
 *   </button>
 * </li>
 * ```
 *
 * - It's centered on the row of the menu button, also while a submenu below is expanded, and the
 *   menu button keeps room for it, beside its end content, e.g. a badge.
 * - It has no look of its own. A Kirby button with `size="xs"`, `attentionLevel="3"` and
 *   `[noDecoration]="true"`, or a `kirby-toggle-button` of those, fits the room the menu button keeps
 *   for it. On the current page, it takes the text color of the menu button, as does such a Kirby
 *   button inside it.
 * - With `showActionOnHover: true`, it only shows while the menu button or the action is hovered, or
 *   has the focus from the keyboard, on top of the end content, which fades out meanwhile. On devices
 *   that can't hover, it always shows, beside the end content.
 * - While it's hovered, the menu button is highlighted as on hover, unless `highlightOnActionHover`
 *   is `false`.
 * - It's hidden in a `kirby-x-sidebar` collapsed to icons.
 *
 * Set `showActionOnHover` and `highlightOnActionHover` for the items in the app, or in a part of it,
 * with `provideSidebarConfig({ menuItem })`, e.g. in the providers of a component.
 *
 * Styling:
 * - `--kirby-x-sidebar-menu-action-size`: The room the menu button keeps for the action. Defaults
 *   to `--kirby-icon-font-size-sm`, as much as the end content of a menu button, and a Kirby button
 *   with `size="xs"`.
 */
@Component({
  selector: 'li[kirby-x-sidebar-menu-item]',
  template: `
    <ng-content />
    <span class="action"><ng-content select="[slot='action']" /></span>
  `,
  styleUrl: './sidebar-menu-item.component.scss',
  host: {
    '[class.show-action-on-hover]': 'config.showActionOnHover',
    '[class.highlight-on-action-hover]': 'config.highlightOnActionHover',
  },
})
export class SidebarMenuItemComponent {
  protected readonly config = inject(SIDEBAR_MENU_ITEM_CONFIG);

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
