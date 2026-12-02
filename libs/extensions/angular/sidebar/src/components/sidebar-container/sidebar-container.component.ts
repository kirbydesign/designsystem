import { Component } from '@angular/core';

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
export class SidebarContainerComponent {}
