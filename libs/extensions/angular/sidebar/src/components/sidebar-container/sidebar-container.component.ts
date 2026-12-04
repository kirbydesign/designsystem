import {
  afterRenderEffect,
  Component,
  computed,
  DOCUMENT,
  inject,
  isDevMode,
  signal,
} from '@angular/core';
import { blockScroll } from '../../functions/block-scroll';
import type { SidebarComponent } from '../sidebar';

@Component({
  selector: 'kirby-x-sidebar-container',
  template: `
    <div class="backdrop" [class.visible]="modal()" aria-hidden="true" (click)="dismiss()"></div>
    <ng-content></ng-content>
  `,
  styleUrl: './sidebar-container.component.scss',
})
export class SidebarContainerComponent {
  readonly #sidebar = signal<SidebarComponent | undefined>(undefined);

  /**
   * The sidebar in the container, which triggers inside it toggle without an explicit target. Only
   * one sidebar per container is supported for now.
   */
  readonly sidebar = this.#sidebar.asReadonly();

  protected readonly modal = computed(() => !!this.sidebar()?.modal());

  constructor() {
    const document = inject(DOCUMENT);

    // While the sidebar is open as an overlay, stop the page behind it from scrolling.
    afterRenderEffect({
      write: (onCleanup) => {
        if (this.modal()) onCleanup(blockScroll(document));
      },
    });
  }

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

  protected dismiss(): void {
    this.sidebar()?.close();
  }
}
