import { booleanAttribute, Component, input } from '@angular/core';

/**
 * The scrollable content of a `kirby-x-sidebar`, between any fixed header and footer. Keeps the
 * full sidebar width, so it's clipped to the icon rail while collapsed to icons.
 */
@Component({
  selector: 'kirby-x-sidebar-content',
  template: '<ng-content></ng-content>',
  styleUrl: './sidebar-content.component.scss',
  host: {
    '[class.scroll-shadow]': 'scrollShadow()',
  },
})
export class SidebarContentComponent {
  /** Shows shadows at the edges where there's more content to scroll to. */
  readonly scrollShadow = input(false, { transform: booleanAttribute });
}
