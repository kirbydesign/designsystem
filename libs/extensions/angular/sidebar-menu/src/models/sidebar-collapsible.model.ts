/**
 * How a sidebar in a `kirby-x-sidebar-container` collapses when it isn't open:
 * - `none`: It doesn't collapse.
 * - `offcanvas`: Out of view.
 * - `icon`: To an icon rail.
 *
 * On mobile, collapsible sidebars always collapse offcanvas.
 */
export type SidebarCollapsible = 'none' | 'offcanvas' | 'icon';
