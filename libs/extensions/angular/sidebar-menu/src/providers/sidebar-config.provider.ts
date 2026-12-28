import { Provider } from '@angular/core';
import { SidebarConfig } from '../models';
import { DEFAULT_SIDEBAR_CONFIG } from '../constants';
import { SIDEBAR_CONFIG } from '../tokens';

/**
 * Configures the sidebars in the app, or in a part of it when provided by a component or route.
 * Options left out keep their defaults.
 */
export function provideSidebarConfig(config: Partial<SidebarConfig>): Provider {
  return { provide: SIDEBAR_CONFIG, useValue: { ...DEFAULT_SIDEBAR_CONFIG, ...config } };
}
