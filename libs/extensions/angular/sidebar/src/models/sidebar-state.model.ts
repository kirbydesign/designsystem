/**
 * What the sidebar currently looks like:
 * - `expanded`: Full width.
 * - `peek`: Full width over the content, while hovered or focused (see `expandOnHover`).
 * - `icon`: Collapsed to its icon rail.
 * - `hidden`: Collapsed out of view.
 */
export type SidebarState = 'expanded' | 'peek' | 'icon' | 'hidden';
