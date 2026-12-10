import { Component } from '@angular/core';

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
 * It's positioned, so content can be placed over its menu button, e.g. an action at its end.
 */
@Component({
  selector: 'li[kirby-x-sidebar-menu-item]',
  template: '<ng-content />',
  styleUrl: './sidebar-menu-item.component.scss',
})
export class SidebarMenuItemComponent {}
