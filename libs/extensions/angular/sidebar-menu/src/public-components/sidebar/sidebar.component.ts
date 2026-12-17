import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SidebarPanelComponent } from '../../components/sidebar-panel';

/**
 * A sidebar for the main navigation of an app, which fills the room its parent gives it. It's a
 * complementary landmark, so give it an accessible name with `aria-label`.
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
  imports: [SidebarPanelComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    // A landmark like an aside, but on the sidebar itself, so an aria-label on it names the landmark.
    role: 'complementary',
  },
})
export class SidebarComponent {}
