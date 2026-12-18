/**
 * What a `kirbyXSidebarMenuSubTrigger` does in a `kirby-x-sidebar` collapsed to icons, where its
 * submenu is hidden:
 * - `open-sidebar`: Opens the sidebar, and the submenu in it.
 * - `none`: Nothing, and it leaves `aria-expanded` and `aria-controls` alone, so e.g. a popover
 *   can show the submenu instead.
 */
export type SidebarMenuSubTriggerRailBehavior = 'open-sidebar' | 'none';
