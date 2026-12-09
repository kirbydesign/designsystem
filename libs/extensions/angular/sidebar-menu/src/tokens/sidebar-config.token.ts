import { InjectionToken } from '@angular/core';
import { SidebarConfig } from '../models';
import { DEFAULT_SIDEBAR_CONFIG } from '../constants';

export const SIDEBAR_CONFIG = new InjectionToken<SidebarConfig>('kirby-x-sidebar-config', {
  factory: () => DEFAULT_SIDEBAR_CONFIG,
});
