import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { CdkScrollable } from '@angular/cdk/overlay';
import { HeightObserverDirective } from '../../directives/height-observer';
import { SidebarService } from '../../services/sidebar';

type ViewModel = {
  showHeaderBottomBorder: Signal<boolean>;
  showFooterTopBorder: Signal<boolean>;
  setContainerHeight: (height: number) => void;
  setScroll: (scroll: Event) => void;
};

@Component({
  selector: 'div[kirby-x-sidebar-panel]',
  templateUrl: './sidebar-panel.component.html',
  styleUrls: ['./sidebar-panel.component.scss'],
  imports: [HeightObserverDirective, CdkScrollable],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SidebarPanelComponent {
  readonly #sidebarService = inject(SidebarService);

  #setContainerHeight(height: number): void {
    this.#sidebarService.containerHeight = height;
  }

  #setScrollDistance(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (target) {
      this.#sidebarService.scrollDistance = target.scrollTop;
    }
  }

  readonly vm: ViewModel = {
    showHeaderBottomBorder: this.#sidebarService.showHeaderBottomBorder,
    showFooterTopBorder: this.#sidebarService.showFooterTopBorder,
    setContainerHeight: this.#setContainerHeight.bind(this),
    setScroll: this.#setScrollDistance.bind(this),
  };
}
