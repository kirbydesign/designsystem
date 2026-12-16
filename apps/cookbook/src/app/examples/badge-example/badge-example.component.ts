import { Component } from '@angular/core';
import { BadgeExampleNumberComponent } from './examples/number';
import { BadgeExampleTextComponent } from './examples/text';
import { BadgeExampleIconComponent } from './examples/icon';
import { BadgeExampleSmallComponent } from './examples/small';

@Component({
  selector: 'cookbook-badge-example',
  templateUrl: './badge-example.component.html',
  styleUrls: ['./badge-example.component.scss'],
  imports: [
    BadgeExampleNumberComponent,
    BadgeExampleTextComponent,
    BadgeExampleIconComponent,
    BadgeExampleSmallComponent,
  ],
})
export class BadgeExampleComponent {}
