import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  input,
  Signal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLinkActive } from '@angular/router';
import { BadgeComponent } from '@kirbydesign/designsystem/badge';
import { ThemeColorDirective } from '@kirbydesign/designsystem/shared';
import { SidebarComponent } from '../sidebar';

/**
 * A link or button in a sidebar menu. Put a `kirby-icon` and the text inside:
 *
 * ```html
 * <a kirby-x-sidebar-menu-button routerLink="/inbox" routerLinkActive>
 *   <kirby-icon name="inbox"></kirby-icon>
 *   Inbox
 * </a>
 * ```
 *
 * - `kirby-icon` (without a `slot`) and `slot="start"` content go before the text, in a room the size
 *   of an icon (see `--kirby-x-sidebar-menu-button-icon-size`). Without any, the text starts there.
 * - `slot="end"` content goes after it, as does a `kirby-badge` (without a `slot`), e.g. a count. As
 *   it's inside the button, the badge is part of its accessible name, e.g. "Inbox 3", so add any
 *   context it needs.
 *
 * The text stays on one line, and is cut off with an ellipsis if it doesn't fit, so it doesn't wrap
 * while the sidebar collapses or expands.
 *
 * It's marked as the current page with `isActive`, or by `routerLinkActive` on the same element.
 *
 * In a menu item with an action (`slot="action"`), it keeps room for the action at its end.
 *
 * With `kirbyXSidebarMenuSubTrigger`, it toggles a submenu. Show that it does with an icon of your
 * own, e.g. an `arrow-more` with `slot="end"`, rotated while the button has `aria-expanded="true"`.
 *
 * In a `kirby-x-sidebar` collapsed to icons, it shrinks around its icon, which stays in place. The
 * text fades out, but stays its accessible name. Set `tooltip` to show the text another way there.
 * A badge is shown as a dot on the icon there instead, in its theme color.
 * The icon rail fits buttons inset by `--kirby-spacing-xxs` exactly, with their icons in the middle.
 * In a sidebar that's open as an overlay on mobile, following a link closes the sidebar, so the page
 * can be seen.
 *
 * Styling, with custom properties, set on the button or higher up, e.g. on the whole menu. See the
 * Menu Button stories for the full list:
 * - Size: `--kirby-x-sidebar-menu-button-min-height`, `-padding-inline`, `-indent` (extra room before
 *   the icon), `-icon-size` (also the room kept for the icon), `-border-radius`, `-font-size` and
 *   `-line-height`.
 * - Colors: `--kirby-x-sidebar-menu-button-background-color` and `-color`, also with `-hover` and
 *   `-selected` (the current page) at the end, e.g. `--kirby-x-sidebar-menu-button-color-hover`, which
 *   also apply while pressed; and `-font-weight-selected`. They fall back to the custom properties of
 *   `kirby-x-sidebar-menu`, e.g. `--menuitem-selected-background-color`.
 */
@Component({
  selector: 'a[kirby-x-sidebar-menu-button], button[kirby-x-sidebar-menu-button]',
  templateUrl: './sidebar-menu-button.component.html',
  styleUrl: './sidebar-menu-button.component.scss',
  imports: [BadgeComponent],
  host: {
    '[class.rail]': 'rail()',
    '[attr.data-active]': 'active() ? "" : null',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.title]': 'title() ?? titleFallback()',
    '(click)': 'onClick()',
  },
})
export class SidebarMenuButtonComponent {
  /** Marks the button as the current page. `routerLinkActive` on the button does it as well. */
  readonly isActive = input(false, { transform: booleanAttribute });

  /**
   * The tooltip while the sidebar is collapsed to icons, where the text of the button is hidden,
   * usually that same text. Leave it out for no tooltip, e.g. for a button that opens a menu of its
   * own beside the rail.
   */
  readonly tooltip = input<string>();

  /**
   * The tooltip, as on any other element, shown whether or not the sidebar is collapsed. Avoid
   * setting it together with `tooltip`, which may not be shown alongside it.
   */
  readonly title = input<string>();

  protected readonly active = computed(() => this.isActive() || this.routerLinkActive());
  protected readonly rail = computed(() => this.sidebar?.state() === 'icon');
  protected readonly badge = contentChild(BadgeComponent, { read: ThemeColorDirective });

  // A native tooltip for now, meant to be replaced by Kirby's tooltip once it's available.
  protected readonly titleFallback = computed(() =>
    this.rail() ? (this.tooltip() ?? null) : null
  );

  private readonly sidebar = inject(SidebarComponent, { optional: true });
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly routerLinkActive = this.injectRouterLinkActive();

  protected onClick(): void {
    if (this.element.tagName === 'A' && this.sidebar?.modal()) this.sidebar.close();
  }

  // The badge's own theme colors, which other theme colors look like the default of.
  protected dotColor(badge: ThemeColorDirective): 'danger' | 'warning' | 'success' | undefined {
    if (badge.isDanger) return 'danger';
    if (badge.isWarning) return 'warning';
    if (badge.isSuccess) return 'success';
    return undefined;
  }

  private injectRouterLinkActive(): Signal<boolean> {
    const routerLinkActive = inject(RouterLinkActive, { optional: true, self: true });
    return routerLinkActive
      ? toSignal(routerLinkActive.isActiveChange, { initialValue: false })
      : signal(false).asReadonly();
  }
}
