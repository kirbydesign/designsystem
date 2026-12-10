import { SidebarMenuSubTriggerRailBehavior } from './sidebar-menu-sub-trigger-rail-behavior.model';

/**
 * Options for `kirby-x-sidebar-menu-sub` and `kirbyXSidebarMenuSubTrigger`, set with
 * `provideSidebarConfig({ menuSub })`.
 */
export type SidebarMenuSubConfig = {
  /**
   * What triggers do in a `kirby-x-sidebar` collapsed to icons, where their submenus are hidden.
   * Defaults to `open-sidebar`.
   */
  triggerRailBehavior: SidebarMenuSubTriggerRailBehavior;
};
