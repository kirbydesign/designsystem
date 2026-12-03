import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  model,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { DesignTokenHelper, UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';
import { map } from 'rxjs';

import { injectFocusTrap } from '../../functions/focus-trap';
import { SidebarCollapsible } from '../../models';
import { SidebarContainerComponent } from '../sidebar-container';

@Component({
  selector: 'aside[kirby-x-sidebar]',
  template: '<ng-content></ng-content>',
  styleUrl: './sidebar.component.scss',
  host: {
    class: 'kirby-surface-brand',
    '[attr.id]': 'id()',
    '[attr.inert]': 'hidden() ? "" : null',
    '[attr.data-collapsible]': 'effectiveCollapsible()',
    '[attr.data-state]': 'expanded() ? "expanded" : "collapsed"',
    '[attr.data-overlay]': 'overlay() ? "" : null',
    '[attr.role]': 'modal() ? "dialog" : null',
    '[attr.aria-modal]': 'modal() ? "true" : null',
    '[attr.tabindex]': 'modal() ? -1 : null',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class SidebarComponent {
  readonly collapsible = input<SidebarCollapsible>('none');
  /** Open state on desktop, where the sidebar pushes the content. */
  readonly open = model(true);
  /** Open state on mobile, where the sidebar overlays the content. */
  readonly openMobile = model(false);
  readonly id = input(UniqueIdGenerator.scopedTo('kirby-x-sidebar').next());

  readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe(`(min-width: ${DesignTokenHelper.breakpoints.medium})`)
      .pipe(map(({ matches }) => !matches)),
    { requireSync: true }
  );

  /** On mobile, collapsible sidebars collapse offcanvas and overlay the content instead of pushing it. */
  protected readonly overlay = computed(() => this.isMobile() && this.collapsible() !== 'none');
  protected readonly effectiveCollapsible = computed(() =>
    this.overlay() ? 'offcanvas' : this.collapsible()
  );

  readonly expanded = computed(() => (this.overlay() ? this.openMobile() : this.open()));
  readonly hidden = computed(() => this.effectiveCollapsible() === 'offcanvas' && !this.expanded());
  /** Whether the sidebar is an open overlay, which behaves as a modal dialog. */
  readonly modal = computed(() => this.overlay() && this.expanded());
  /**
   * Whether the sidebar is collapsed to its icon rail. Content that can't be shown as icons should
   * hide itself, like `kirby-x-sidebar-content` does.
   */
  readonly collapsedToIcons = computed(
    () => this.effectiveCollapsible() === 'icon' && !this.expanded()
  );

  private readonly openState = computed(() => (this.overlay() ? this.openMobile : this.open));

  constructor() {
    const container = inject(SidebarContainerComponent, { optional: true });
    if (container) inject(DestroyRef).onDestroy(container.register(this));

    const focusTrap = injectFocusTrap();

    // While open as an overlay, keep focus inside it. Moving focus also reads layout, hence the
    // mixed phase. Page scroll is blocked by the container.
    afterRenderEffect({
      mixedReadWrite: (onCleanup) => {
        if (!this.modal()) return;

        focusTrap.enable();
        // Only return focus when the sidebar was hidden, as focus would be lost otherwise. It
        // stays put when the sidebar just stops overlaying, e.g. on a wider screen.
        onCleanup(() => focusTrap.disable({ returnFocus: this.hidden() }));
      },
    });
  }

  /** Toggles whichever open state currently applies (`openMobile` on mobile, `open` otherwise). */
  toggle(): void {
    this.openState().update((open) => !open);
  }

  /** Closes whichever open state currently applies (`openMobile` on mobile, `open` otherwise). */
  close(): void {
    this.openState().set(false);
  }

  protected onEscape(event: Event): void {
    // Content inside may have handled Escape already, e.g. to close a dropdown.
    if (!this.modal() || event.defaultPrevented) return;
    event.preventDefault();
    this.close();
  }
}
