import { booleanAttribute, Component, inject, input } from '@angular/core';
import { SidebarComponent } from '../sidebar';

@Component({
  selector: 'kirby-x-sidebar-content',
  template: '<ng-content></ng-content>',
  styleUrl: './sidebar-content.component.scss',
  host: {
    '[class.scroll-shadow]': 'scrollShadow()',
    '[class.collapsed-to-icons]': 'sidebar?.collapsedToIcons()',
  },
})
export class SidebarContentComponent {
  readonly scrollShadow = input(false, { transform: booleanAttribute });

  protected readonly sidebar = inject(SidebarComponent, { optional: true });
}
