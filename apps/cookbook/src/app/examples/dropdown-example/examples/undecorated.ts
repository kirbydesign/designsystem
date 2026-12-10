import { Component } from '@angular/core';
import { DropdownComponent } from '@kirbydesign/designsystem/dropdown';

const config = {
  selector: 'cookbook-dropdown-example-undecorated',
  template: `<kirby-dropdown
  [noDecoration]="true"
  aria-label="Choose your favorite fruit"
  placeholder="Choose your favorite fruit"
  [items]="[
    'Apple',
    'Banana',
    'Blackberry',
    'Blueberry',
    'Grapes',
    ]"
></kirby-dropdown>
`,
};

@Component({
  selector: config.selector,
  template: config.template,
  imports: [DropdownComponent],
})
export class DropdownExampleUndecoratedComponent {
  template: string = config.template;
}
