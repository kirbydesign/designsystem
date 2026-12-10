import { Component } from '@angular/core';
import { HeaderComponent } from '@kirbydesign/designsystem/header';

const config = {
  selector: 'cookbook-header-example-subtitle-list',
  template: `<kirby-header [title]="'Title'" [subtitle1]="['Mrs. Lady Like Tiff Tuff Escargoon Tokkori', '&', 'Mr. Chef Kawasaki Tokkori']">
</kirby-header>`,
};

@Component({
  selector: config.selector,
  template: config.template,
  styles: [
    `
      :host {
        border: var(--kirby-stroke-xs) dashed var(--kirby-color-border-base-quiet);
        margin: 12px;
        /* white triangle at lower right corner to emphasize drag handle */
        background: linear-gradient(
          135deg,
          transparent 0,
          transparent 95%,
          var(--kirby-color-fill-raised) 96%
        );
        display: block;
        overflow: hidden;
        width: 620px;
        max-width: 100%;
        resize: horizontal;
      }
    `,
  ],
  imports: [HeaderComponent],
})
export class HeaderExampleSubtitleListComponent {
  template: string = config.template;
}
