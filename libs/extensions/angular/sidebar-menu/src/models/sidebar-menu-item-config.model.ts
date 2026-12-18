/**
 * Defaults for `kirby-x-sidebar-menu-item`, set with `provideSidebarConfig({ menuItem })`. The inputs
 * of the same names override them for a single item.
 */
export type SidebarMenuItemConfig = {
  /**
   * Whether actions only show while the menu button or the action is hovered, or has the focus from
   * the keyboard. Defaults to `false`.
   */
  showActionOnHover: boolean;

  /**
   * Whether the menu button is highlighted, as on hover, while its action is hovered. Defaults to
   * `true`.
   */
  highlightOnActionHover: boolean;
};
