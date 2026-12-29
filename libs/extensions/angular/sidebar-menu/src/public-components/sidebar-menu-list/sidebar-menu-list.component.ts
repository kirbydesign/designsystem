import { Component } from '@angular/core';

/**
 * A sidebar menu: the list of the top-level `kirby-x-sidebar-menu-item`s, e.g. in a `nav`:
 *
 * ```html
 * <nav aria-label="Main">
 *   <ul kirby-x-sidebar-menu>
 *     <li kirby-x-sidebar-menu-item>
 *       <a kirby-x-sidebar-menu-button routerLink="/inbox" routerLinkActive>
 *         <kirby-icon name="inbox"></kirby-icon>
 *         Inbox
 *       </a>
 *     </li>
 *   </ul>
 * </nav>
 * ```
 *
 * It puts its items in a column, spaced by `--kirby-spacing-xxxs`, without the margin, padding and
 * markers of a list. It insets them by `--kirby-spacing-xxs`, which the icon rail of a
 * `kirby-x-sidebar` fits menu buttons with, so their icons stay in the middle of the rail. It has no
 * space above or below, so space it from what's around it yourself, e.g. with padding on the `nav`.
 *
 * Not to be confused with the `kirby-x-sidebar-menu` element, which builds a whole menu from data.
 */
@Component({
  selector: 'ul[kirby-x-sidebar-menu]',
  template: '<ng-content />',
  styleUrl: './sidebar-menu-list.component.scss',
})
export class SidebarMenuListComponent {}
