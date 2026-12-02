import { Component, computed, input, model } from '@angular/core';
import { SidebarCollapsible } from '../../models';

@Component({
  selector: 'kirby-x-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  host: {
    class: 'kirby-surface-brand',
    '[attr.data-collapsible]': 'collapsible()',
    '[attr.data-state]': 'open() ? "expanded" : "collapsed"',
  },
})
export class SidebarComponent {
  readonly collapsible = input<SidebarCollapsible>('none');
  readonly open = model(true);
  readonly hidden = computed(() => this.collapsible() === 'offcanvas' && !this.open());
}
