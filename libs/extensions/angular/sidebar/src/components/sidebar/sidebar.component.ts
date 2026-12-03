import { Component, computed, DestroyRef, inject, input, model } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { DesignTokenHelper, UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';
import { map } from 'rxjs';
import { ModalDialogDirective } from '../../directives/modal-dialog';
import { SidebarCollapsible } from '../../models';
import { SidebarContainerComponent } from '../sidebar-container';

@Component({
  selector: 'kirby-x-sidebar',
  imports: [ModalDialogDirective],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  host: {
    class: 'kirby-surface-brand',
    '[attr.data-collapsible]': 'effectiveCollapsible()',
    '[attr.data-state]': 'expanded() ? "expanded" : "collapsed"',
    '[attr.data-overlay]': 'overlay() ? "" : null',
    // The label is forwarded to the panel, which is the element exposed to assistive technology.
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
  },
})
export class SidebarComponent {
  readonly collapsible = input<SidebarCollapsible>('none');
  /** Open state on desktop, where the sidebar pushes the content. */
  readonly open = model(true);
  /** Open state on mobile, where the sidebar overlays the content. */
  readonly openMobile = model(false);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });

  readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe(`(min-width: ${DesignTokenHelper.breakpoints.medium})`)
      .pipe(map(({ matches }) => !matches)),
    { initialValue: false }
  );

  /** On mobile, collapsible sidebars collapse offcanvas and overlay the content instead of pushing it. */
  protected readonly overlay = computed(() => this.isMobile() && this.collapsible() !== 'none');
  protected readonly effectiveCollapsible = computed(() =>
    this.overlay() ? 'offcanvas' : this.collapsible()
  );

  readonly expanded = computed(() => (this.overlay() ? this.openMobile() : this.open()));
  readonly hidden = computed(() => this.effectiveCollapsible() === 'offcanvas' && !this.expanded());
  readonly panelId = UniqueIdGenerator.scopedTo('kirby-x-sidebar').next();

  constructor() {
    const unregister = inject(SidebarContainerComponent, { optional: true })?.register(this);
    if (unregister) inject(DestroyRef).onDestroy(unregister);
  }

  /** Toggles whichever open state currently applies (`openMobile` on mobile, `open` otherwise). */
  toggle(): void {
    const state = this.overlay() ? this.openMobile : this.open;
    state.update((open) => !open);
  }
}
