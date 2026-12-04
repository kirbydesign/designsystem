import { booleanAttribute, Component, input } from '@angular/core';

@Component({
  selector: 'kirby-x-sidebar-content',
  template: '<ng-content></ng-content>',
  styleUrl: './sidebar-content.component.scss',
  host: {
    '[class.scroll-shadow]': 'scrollShadow()',
  },
})
export class SidebarContentComponent {
  readonly scrollShadow = input(false, { transform: booleanAttribute });
}
