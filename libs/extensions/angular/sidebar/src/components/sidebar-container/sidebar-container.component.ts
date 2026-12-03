import { Component, computed, signal } from '@angular/core';
import type { SidebarComponent } from '../sidebar';

@Component({
  selector: 'kirby-x-sidebar-container',
  template: '<ng-content></ng-content>',
  styles: `
    :host {
      display: flex;
      min-width: 0;
    }
  `,
})
export class SidebarContainerComponent {
  private readonly sidebars = signal<readonly SidebarComponent[]>([]);

  /**
   * The sidebar that triggers without an explicit target control. Only resolved when the container
   * holds exactly one sidebar, as the target would be ambiguous otherwise.
   */
  readonly defaultSidebar = computed(() => {
    const sidebars = this.sidebars();
    return sidebars.length === 1 ? sidebars[0] : undefined;
  });

  /** @internal Returns a function that unregisters the sidebar again. */
  register(sidebar: SidebarComponent): () => void {
    this.sidebars.update((sidebars) => [...sidebars, sidebar]);
    return () => this.sidebars.update((sidebars) => sidebars.filter((s) => s !== sidebar));
  }
}
