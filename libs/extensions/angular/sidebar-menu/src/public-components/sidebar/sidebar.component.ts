import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  model,
} from '@angular/core';
import { UniqueIdGenerator } from '@kirbydesign/designsystem/helpers';

import { SidebarPanelComponent } from '../../components/sidebar-panel';
import { SidebarCollapsible, SidebarState } from '../../models';
import { SidebarContainerComponent } from '../sidebar-container';

const COLLAPSED_STATES: Record<SidebarCollapsible, SidebarState> = {
  none: 'expanded',
  offcanvas: 'hidden',
  icon: 'icon',
};

/**
 * A sidebar for the main navigation of an app. By default, it fills the room its parent gives it.
 * It's a complementary landmark, so give it an accessible name with `aria-label`.
 *
 * Placed in a `kirby-x-sidebar-container` next to the content, it fills the height of the
 * container, sets its own width and can collapse out of view or to an icon rail (see
 * `collapsible`). Toggle it with `kirbyXSidebarTrigger`.
 *
 * Styling, in a `kirby-x-sidebar-container`:
 * - `--kirby-x-sidebar-width`, `--kirby-x-sidebar-icon-width`: The expanded and icon rail widths.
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
    // A landmark like an aside, but on the sidebar itself, so an aria-label on it names the landmark.
    role: 'complementary',
    '[attr.id]': 'id()',
    '[attr.inert]': 'state() === "hidden" ? "" : null',
    // Only in a container, where the styles for collapsing apply.
    '[attr.data-state]': 'container ? state() : null',
  },
})
export class SidebarComponent {
  /**
   * How the sidebar collapses when it isn't open. Only applies in a `kirby-x-sidebar-container`,
   * as the sidebar never collapses outside one.
   */
  readonly collapsible = input<SidebarCollapsible>('none');

  /** Whether the sidebar is open, or collapsed as set by `collapsible`. */
  readonly open = model(true);

  /** The element's id, which triggers point `aria-controls` at. Generated unless set. */
  readonly id = input(UniqueIdGenerator.scopedTo('kirby-x-sidebar').next());

  /**
   * What the sidebar currently looks like. In the `icon` state, the content narrows to the icon rail
   * and can adapt to it, e.g. by fading out labels next to icons.
   */
  readonly state = computed<SidebarState>(() => {
    if (this.open()) return 'expanded';
    return COLLAPSED_STATES[this.collapsibleInContainer()];
  });

  /** Whether the sidebar shows its full width. */
  readonly expanded = computed(() => this.state() === 'expanded');

  protected readonly container = inject(SidebarContainerComponent, { optional: true });

  /** The container lays out the sidebar while it collapses, so it never collapses outside one. */
  private readonly collapsibleInContainer = computed<SidebarCollapsible>(() =>
    this.container ? this.collapsible() : 'none'
  );

  constructor() {
    if (this.container) inject(DestroyRef).onDestroy(this.container.register(this));
  }

  /** Toggles whether the sidebar is open. */
  toggle(): void {
    this.open.update((open) => !open);
  }

  /** Closes the sidebar. */
  close(): void {
    this.open.set(false);
  }
}
