import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';
import { map } from 'rxjs';

import { SidebarPanelComponent } from '../../components/sidebar-panel';
import { injectFocusTrap } from '../../functions/focus-trap';
import { SidebarCollapsible, SidebarState } from '../../models';
import { SIDEBAR_CONFIG } from '../../tokens';
import { SidebarContainerComponent } from '../sidebar-container';

/** Lets the pointer pass over the sidebar on its way to the content without peeking it open. */
const PEEK_OPEN_DELAY = 120;
const PEEK_CLOSE_DELAY = 100;

const COLLAPSED_STATES: Record<SidebarCollapsible, SidebarState> = {
  none: 'expanded',
  offcanvas: 'hidden',
  icon: 'icon',
};

/**
 * A sidebar for the main navigation of an app. By default, it fills the room its parent gives it.
 * It's a complementary landmark, and a modal dialog while open as an overlay, so give it an
 * accessible name with `aria-label`.
 *
 * Placed in a `kirby-x-sidebar-container` next to the content, it fills the height of the
 * container, sets its own width and can collapse out of view or to an icon rail on desktop, and
 * overlays the content as a modal dialog on mobile (see `collapsible`). Toggle it with
 * `kirbyXSidebarTrigger`.
 *
 * Styling, in a `kirby-x-sidebar-container`:
 * - `--kirby-x-sidebar-width`, `--kirby-x-sidebar-icon-width`: The expanded and icon rail widths.
 * - `--kirby-x-sidebar-z-index`: The stacking level while covering the content.
 * - `data-state`: Reflects `state`, for content to adapt to, e.g. `[data-state='icon']`.
 */
@Component({
  selector: 'kirby-x-sidebar',
  template: `
    <div kirby-x-sidebar-panel class="kirby-surface-brand">
      <ng-content select="kirby-x-sidebar-header" slot="header"></ng-content>
      <ng-content slot="content"></ng-content>
      <ng-content select="kirby-x-sidebar-footer" slot="footer"></ng-content>
    </div>
  `,
  styleUrl: './sidebar.component.scss',
  imports: [SidebarPanelComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[attr.id]': 'id()',
    '[attr.inert]': 'state() === "hidden" ? "" : null',
    // Only in a container, where the styles for collapsing apply.
    '[attr.data-state]': 'container ? state() : null',
    '[attr.data-overlay]': 'overlay() ? "" : null',
    '[attr.data-expand-on-hover]': 'canPeek() ? "" : null',
    // A landmark like an aside, but a custom element, as an aside can't be a dialog.
    '[attr.role]': 'modal() ? "dialog" : "complementary"',
    '[attr.aria-modal]': 'modal() ? "true" : null',
    '[attr.tabindex]': 'modal() ? -1 : null',
    '(keydown.escape)': 'onEscape($event)',
    '(document:keydown.escape)': 'onDocumentEscape($event)',
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave()',
    '(focusin)': 'onFocusIn($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class SidebarComponent {
  /**
   * How the sidebar collapses when it isn't open. Only applies in a `kirby-x-sidebar-container`,
   * as the sidebar never collapses outside one.
   */
  readonly collapsible = input<SidebarCollapsible>('none');

  /** Open state on desktop, where the sidebar pushes the content. */
  readonly open = model(true);

  /** Open state on mobile, where the sidebar overlays the content. */
  readonly openMobile = model(false);

  /**
   * Expands a sidebar collapsed to icons while it's hovered or has keyboard focus. It expands over
   * the content instead of pushing it, until it's opened for good. Only applies on desktop.
   */
  readonly expandOnHover = input(false, { transform: booleanAttribute });

  /** The element's id, which triggers point `aria-controls` at. Generated unless set. */
  readonly id = input(UniqueIdGenerator.scopedTo('kirby-x-sidebar').next());

  /** Whether the viewport is narrower than the mobile breakpoint (see `provideSidebarConfig`). */
  readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe(`(min-width: ${inject(SIDEBAR_CONFIG).mobileBreakpoint})`)
      .pipe(map(({ matches }) => !matches)),
    { requireSync: true }
  );

  /**
   * What the sidebar currently looks like. In the `icon` state, the content narrows to the icon rail
   * and can adapt to it, e.g. by fading out labels next to icons.
   */
  readonly state = computed<SidebarState>(() => {
    if (this.isOpen()) return 'expanded';
    if (this.peeking()) return 'peek';
    return this.overlay() ? 'hidden' : COLLAPSED_STATES[this.collapsibleInContainer()];
  });

  /** Whether the sidebar shows its full width, including while peeking. */
  readonly expanded = computed(() => this.state() === 'expanded' || this.state() === 'peek');

  /** Whether the sidebar is an open overlay, which behaves as a modal dialog. */
  readonly modal = computed(() => this.overlay() && this.state() === 'expanded');

  protected readonly container = inject(SidebarContainerComponent, { optional: true });

  /** On mobile, collapsible sidebars collapse offcanvas and overlay the content instead of pushing it. */
  protected readonly overlay = computed(
    () => this.isMobile() && this.collapsibleInContainer() !== 'none'
  );
  protected readonly canPeek = computed(
    () => this.expandOnHover() && this.collapsibleInContainer() === 'icon' && !this.overlay()
  );

  /** The container lays out the sidebar while it collapses, so it never collapses outside one. */
  private readonly collapsibleInContainer = computed<SidebarCollapsible>(() =>
    this.container ? this.collapsible() : 'none'
  );
  private readonly openState = computed(() => (this.overlay() ? this.openMobile : this.open));
  private readonly isOpen = computed(() => this.openState()());
  private readonly hovered = signal(false);
  private readonly focused = signal(false);
  /** Set by Escape, which keeps the sidebar from peeking until both pointer and focus have left. */
  private readonly dismissed = signal(false);
  /** Follows hover and focus after a delay. */
  private readonly peekRequested = signal(false);
  private readonly peeking = computed(
    () => this.canPeek() && this.peekRequested() && !this.dismissed()
  );

  constructor() {
    if (this.container) inject(DestroyRef).onDestroy(this.container.register(this));

    effect((onCleanup) => {
      const peek = this.canPeek() && (this.hovered() || this.focused()) && !this.dismissed();
      if (peek === untracked(this.peekRequested)) return;

      const timeout = setTimeout(
        () => this.peekRequested.set(peek),
        peek ? PEEK_OPEN_DELAY : PEEK_CLOSE_DELAY
      );
      onCleanup(() => clearTimeout(timeout));
    });

    const focusTrap = injectFocusTrap();

    // Moving focus also reads layout, hence the mixed phase. Page scroll is blocked by the container.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        if (!this.modal()) return;

        focusTrap.enable();
        // Only return focus when the sidebar was hidden, as focus would be lost otherwise. It
        // stays put when the sidebar just stops overlaying, e.g. on a wider screen.
        onCleanup(() => focusTrap.disable({ returnFocus: this.state() === 'hidden' }));
      },
    });
  }

  /** Toggles the open state that applies: `openMobile` on mobile, `open` otherwise. */
  toggle(): void {
    this.openState().update((open) => !open);
  }

  /** Closes the open state that applies: `openMobile` on mobile, `open` otherwise. */
  close(): void {
    this.openState().set(false);
  }

  protected onEscape(event: Event): void {
    // Content inside may have handled Escape already, e.g. to close a dropdown.
    if (event.defaultPrevented || !this.modal()) return;

    event.preventDefault();
    this.close();
  }

  // Peeking follows the pointer rather than focus, so Escape closes it wherever focus is.
  protected onDocumentEscape(event: Event): void {
    if (event.defaultPrevented || this.state() !== 'peek') return;

    event.preventDefault();
    this.dismissed.set(true);
  }

  protected onPointerEnter(event: PointerEvent): void {
    // Touch has no hover, so a tap would leave the sidebar peeking.
    if (event.pointerType !== 'touch') this.hovered.set(true);
  }

  protected onPointerLeave(): void {
    this.hovered.set(false);
    this.resetDismissed();
  }

  protected onFocusIn(event: FocusEvent): void {
    // Only keyboard focus, as focus stays on a clicked link, which would keep the sidebar peeking
    // after the pointer has left.
    if ((event.target as Element).matches(':focus-visible')) this.focused.set(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    const host = event.currentTarget as Element;
    if (host.contains(event.relatedTarget as Node | null)) return;

    this.focused.set(false);
    this.resetDismissed();
  }

  private resetDismissed(): void {
    if (!this.hovered() && !this.focused()) this.dismissed.set(false);
  }
}
