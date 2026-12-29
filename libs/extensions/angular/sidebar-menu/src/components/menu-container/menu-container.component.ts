import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Signal,
} from '@angular/core';

import { DividerComponent } from '@kirbydesign/designsystem/divider';
import { scrollIntoViewIfNecessary } from '../../functions/scroll-into-view-if-necessary';
import { SidebarMenuItem } from '../../models';
import { SidebarMenuItemComponent } from '../../public-components/sidebar-menu-item';
import { SidebarMenuListComponent } from '../../public-components/sidebar-menu-list';
import { MenuAnchorItemComponent } from '../menu-anchor-item';
import { MenuSubmenuItemComponent } from '../menu-submenu-item';
import { MenuStateService } from '../../services/menu-state';

type ViewModel = {
  items: Signal<SidebarMenuItem[]>;
};

@Component({
  selector: 'kirby-x-menu-container',
  template: `
    <nav aria-label="Sidebar Menu">
      <ul kirby-x-sidebar-menu>
        @for (item of vm.items(); track item.id) {
          @switch (item.type) {
            @case ('divider') {
              <kirby-divider aria-hidden="true"></kirby-divider>
            }
            @case ('submenu') {
              <li kirby-x-sidebar-menu-item>
                <kirby-x-menu-submenu-item [item]="item"></kirby-x-menu-submenu-item>
              </li>
            }
            @default {
              <li kirby-x-sidebar-menu-item>
                <kirby-x-menu-anchor-item [item]="item"></kirby-x-menu-anchor-item>
              </li>
            }
          }
        }
      </ul>
    </nav>
  `,
  // Keeps the room for an icon in buttons without one, so their text lines up, and wraps long titles
  // onto more lines rather than cutting them off, as it always has; inherited by the submenus. Its
  // items aren't spaced.
  styles: `
    nav {
      --kirby-x-internal-sidebar-menu-button-empty-start-display: flex;
      --kirby-x-internal-sidebar-menu-button-white-space: normal;
    }

    ul[kirby-x-sidebar-menu] {
      gap: 0;
    }

    kirby-divider {
      margin: var(--kirby-spacing-xxs) 0;
    }
  `,
  imports: [
    DividerComponent,
    SidebarMenuListComponent,
    SidebarMenuItemComponent,
    MenuAnchorItemComponent,
    MenuSubmenuItemComponent,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MenuContainerComponent {
  readonly #element = inject(ElementRef).nativeElement;
  readonly #stateService = inject(MenuStateService);

  constructor() {
    afterNextRender({
      read: () => this.#scrollSelectedItemIntoView(),
    });
  }

  #scrollSelectedItemIntoView() {
    const selectedItem = this.#element.querySelector('kirby-x-menu-anchor-item.selected');
    const scrollContainer = this.#element.closest('.sidebar-content');
    if (selectedItem && scrollContainer) {
      scrollIntoViewIfNecessary(scrollContainer, selectedItem);
    }
  }

  readonly vm: ViewModel = {
    items: this.#stateService.menuItems,
  };
}
