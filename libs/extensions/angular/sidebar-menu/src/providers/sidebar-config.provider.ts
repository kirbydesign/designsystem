import { inject, InjectionToken, Provider } from '@angular/core';
import { SidebarConfig, SidebarMenuItemConfig, SidebarMenuSubConfig } from '../models';
import {
  DEFAULT_SIDEBAR_CONFIG,
  DEFAULT_SIDEBAR_MENU_ITEM_CONFIG,
  DEFAULT_SIDEBAR_MENU_SUB_CONFIG,
} from '../constants';
import { SIDEBAR_CONFIG, SIDEBAR_MENU_ITEM_CONFIG, SIDEBAR_MENU_SUB_CONFIG } from '../tokens';

/**
 * Configures the sidebars in the app, or in a part of it when provided by a component or route, and
 * the components in them: `menuItem` for `kirby-x-sidebar-menu-item`, and `menuSub` for
 * `kirby-x-sidebar-menu-sub`. Options left out keep what's provided higher up, or their defaults.
 */
export function provideSidebarConfig(
  config: Partial<SidebarConfig> & {
    menuItem?: Partial<SidebarMenuItemConfig>;
    menuSub?: Partial<SidebarMenuSubConfig>;
  }
): Provider[] {
  const { menuItem, menuSub, ...sidebar } = config;
  return [
    provideMerged(SIDEBAR_CONFIG, DEFAULT_SIDEBAR_CONFIG, sidebar),
    provideMerged(SIDEBAR_MENU_ITEM_CONFIG, DEFAULT_SIDEBAR_MENU_ITEM_CONFIG, menuItem),
    provideMerged(SIDEBAR_MENU_SUB_CONFIG, DEFAULT_SIDEBAR_MENU_SUB_CONFIG, menuSub),
  ];
}

function provideMerged<T extends object>(
  token: InjectionToken<T>,
  defaults: T,
  config: Partial<T> = {}
): Provider {
  return {
    provide: token,
    useFactory: () => ({
      ...defaults,
      ...inject(token, { skipSelf: true, optional: true }),
      ...config,
    }),
  };
}
