import { InjectionToken } from '@angular/core';
import { SidebarMenuSubConfig } from '../models';
import { DEFAULT_SIDEBAR_MENU_SUB_CONFIG } from '../constants';

export const SIDEBAR_MENU_SUB_CONFIG = new InjectionToken<SidebarMenuSubConfig>(
  'kirby-x-sidebar-menu-sub-config',
  { factory: () => DEFAULT_SIDEBAR_MENU_SUB_CONFIG }
);
