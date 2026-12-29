import { InjectionToken } from '@angular/core';
import { SidebarMenuItemConfig } from '../models';
import { DEFAULT_SIDEBAR_MENU_ITEM_CONFIG } from '../constants';

export const SIDEBAR_MENU_ITEM_CONFIG = new InjectionToken<SidebarMenuItemConfig>(
  'kirby-x-sidebar-menu-item-config',
  { factory: () => DEFAULT_SIDEBAR_MENU_ITEM_CONFIG }
);
