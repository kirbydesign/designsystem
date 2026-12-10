import { ChangeDetectionStrategy, Component, forwardRef, input, Signal } from '@angular/core';
import { DividerComponent } from '@kirbydesign/designsystem/divider';
import { SidebarMenuItem } from '../../models';
import { SidebarMenuItemComponent } from '../../public-components/sidebar-menu-item';
import { MenuAnchorItemComponent } from '../menu-anchor-item';
import { MenuSubmenuItemComponent } from '../menu-submenu-item';

type ViewModel = {
  items: Signal<SidebarMenuItem[]>;
};

/** The top level of the sidebar menu. Submenus render their own items. */
@Component({
  selector: 'ul[kirby-x-menu-item-list]',
  templateUrl: './menu-item-list.component.html',
  styleUrls: ['./menu-item-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DividerComponent,
    SidebarMenuItemComponent,
    MenuAnchorItemComponent,
    forwardRef(() => MenuSubmenuItemComponent),
  ],
})
export class MenuItemListComponent {
  readonly items = input.required<SidebarMenuItem[]>();

  readonly vm: ViewModel = {
    items: this.items,
  };
}
