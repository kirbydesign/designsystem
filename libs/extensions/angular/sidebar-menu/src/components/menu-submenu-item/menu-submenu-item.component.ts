import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  Signal,
} from '@angular/core';
import { DividerComponent } from '@kirbydesign/designsystem/divider';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { SubmenuItem } from '../../models';
import { SidebarMenuButtonComponent } from '../../public-components/sidebar-menu-button';
import { SidebarMenuItemComponent } from '../../public-components/sidebar-menu-item';
import { SidebarMenuSubComponent } from '../../public-components/sidebar-menu-sub';
import { SidebarMenuSubContentDirective } from '../../public-directives/sidebar-menu-sub-content';
import { SidebarMenuSubTriggerDirective } from '../../public-directives/sidebar-menu-sub-trigger';
import { MenuAnchorItemComponent } from '../menu-anchor-item';
import { MenuStateService } from '../../services/menu-state';
import { ensureInView } from '../../functions/ensure-in-view';

// Each level of nesting is smaller, and indented more, down to the third.
const SUBMENU_SIZES = ['md', 'sm', 'xs'];

function levelBelow(parent: MenuSubmenuItemComponent | null): number {
  return (parent?.level ?? 0) + 1;
}

type ViewModel = {
  item: Signal<SubmenuItem>;
  isExpanded: Signal<boolean>;
  submenuId: Signal<string>;
  submenuSize: string;
  setExpanded: (expanded: boolean) => void;
  reorderItem: (event: CdkDragDrop<string[]>) => void;
};

/** A submenu item of the sidebar menu, with its children, which are only rendered once expanded. */
@Component({
  selector: 'kirby-x-menu-submenu-item',
  templateUrl: './menu-submenu-item.component.html',
  styleUrls: ['./menu-submenu-item.component.scss'],
  imports: [
    SidebarMenuButtonComponent,
    SidebarMenuItemComponent,
    SidebarMenuSubComponent,
    SidebarMenuSubContentDirective,
    SidebarMenuSubTriggerDirective,
    MenuAnchorItemComponent,
    IconComponent,
    DividerComponent,
    CdkDropList,
    CdkDrag,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class MenuSubmenuItemComponent {
  readonly item = input.required<SubmenuItem>();

  readonly #element = inject(ElementRef).nativeElement as Element;
  readonly #stateService = inject(MenuStateService);

  /** How deeply the item is nested: 1 at the top level, 2 in a submenu, etc. */
  readonly level: number = levelBelow(
    inject(MenuSubmenuItemComponent, { optional: true, skipSelf: true })
  );

  readonly #isExpanded = computed(() => {
    const id = this.item().id;
    const expandedItems = this.#stateService.expandedItems();
    return expandedItems.has(id);
  });

  #setExpanded(expanded: boolean): void {
    const button = this.#element.querySelector('button[kirby-x-sidebar-menu-button]');
    const scrollContainer = this.#element.closest('.sidebar-content');
    if (button && scrollContainer) {
      ensureInView(scrollContainer, button, 400);
    }
    if (expanded) {
      this.#stateService.expandItem(this.item().id);
    } else {
      this.#stateService.collapseItem(this.item().id);
    }
  }

  #reorderItem(event: CdkDragDrop<string[]>): void {
    this.#stateService.reorderItems(
      this.item(),
      event.item.data,
      event.previousIndex,
      event.currentIndex
    );
  }

  readonly vm: ViewModel = {
    item: this.item,
    isExpanded: this.#isExpanded,
    submenuId: computed(() => `item-${this.item().id}-content`),
    submenuSize: SUBMENU_SIZES[Math.min(this.level, SUBMENU_SIZES.length) - 1],
    setExpanded: this.#setExpanded.bind(this),
    reorderItem: this.#reorderItem.bind(this),
  };
}
