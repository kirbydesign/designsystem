import { Component, computed, isDevMode, signal } from '@angular/core';
import type { SidebarComponent } from '../sidebar';

/**
 * Lays out a `kirby-x-sidebar` next to the content, which lets the sidebar collapse. Holds one
 * sidebar, which triggers inside it toggle by default.
 *
 * It fills the height of its parent, so place it in an element with a set height, e.g. `kirby-app`.
 * Elsewhere, set the height on the container itself, e.g. `height: 100dvh`. The sidebar fills the
 * height of the container.
 */
@Component({
  selector: 'kirby-x-sidebar-container',
  template: '<ng-content></ng-content>',
  styleUrl: './sidebar-container.component.scss',
})
export class SidebarContainerComponent {
  /** The sidebar in the container. Only one sidebar per container is supported for now. */
  readonly sidebar = computed(() => this.#sidebar());

  readonly #sidebar = signal<SidebarComponent | undefined>(undefined);

  /** @internal Returns a function that unregisters the sidebar again. */
  register(sidebar: SidebarComponent): () => void {
    if (this.#sidebar()) {
      if (isDevMode()) {
        throw new Error(
          'kirby-x-sidebar-container: Only one kirby-x-sidebar per container is supported.'
        );
      }
      return () => undefined;
    }

    this.#sidebar.set(sidebar);
    return () => this.#sidebar.set(undefined);
  }
}
