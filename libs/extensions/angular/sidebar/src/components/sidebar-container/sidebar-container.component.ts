import { afterRenderEffect, Component, computed, DOCUMENT, inject, signal } from '@angular/core';
import { blockScroll } from '../../functions/block-scroll';
import type { SidebarComponent } from '../sidebar';

@Component({
  selector: 'kirby-x-sidebar-container',
  template: `
    <div
      class="backdrop"
      [class.visible]="!!modalSidebar()"
      aria-hidden="true"
      (click)="dismiss()"
    ></div>
    <ng-content></ng-content>
  `,
  styleUrl: './sidebar-container.component.scss',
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

  protected readonly modalSidebar = computed(() => this.sidebars().find((s) => s.modal()));

  constructor() {
    const document = inject(DOCUMENT);

    // While any sidebar is open as an overlay, stop the page behind it from scrolling. Done here
    // rather than per sidebar, so several overlays don't restore each other's scroll state.
    afterRenderEffect({
      write: (onCleanup) => {
        if (this.modalSidebar()) onCleanup(blockScroll(document));
      },
    });
  }

  /** @internal Returns a function that unregisters the sidebar again. */
  register(sidebar: SidebarComponent): () => void {
    this.sidebars.update((sidebars) => [...sidebars, sidebar]);
    return () => this.sidebars.update((sidebars) => sidebars.filter((s) => s !== sidebar));
  }

  protected dismiss(): void {
    this.modalSidebar()?.close();
  }
}
