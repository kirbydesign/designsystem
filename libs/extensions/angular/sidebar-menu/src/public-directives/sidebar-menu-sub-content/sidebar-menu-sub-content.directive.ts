import { Directive, inject, TemplateRef } from '@angular/core';

/**
 * The content of a `ul[kirby-x-sidebar-menu-sub]`, rendered the first time the submenu expands
 * rather than up front, and kept from then on. Use it for large menus:
 *
 * ```html
 * <ul kirby-x-sidebar-menu-sub>
 *   <ng-template kirbyXSidebarMenuSubContent>
 *     <li kirby-x-sidebar-menu-item>…</li>
 *   </ng-template>
 * </ul>
 * ```
 */
@Directive({
  selector: 'ng-template[kirbyXSidebarMenuSubContent]',
})
export class SidebarMenuSubContentDirective {
  /** @internal */
  readonly template = inject(TemplateRef);
}
