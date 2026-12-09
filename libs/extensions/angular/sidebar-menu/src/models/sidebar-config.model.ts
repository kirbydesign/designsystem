/** App-wide options for sidebars, set with `provideSidebarConfig`. */
export type SidebarConfig = {
  /**
   * The viewport width below which collapsible sidebars collapse offcanvas and overlay the content,
   * as on mobile. Defaults to Kirby's `medium` breakpoint.
   */
  mobileBreakpoint: string;
};
