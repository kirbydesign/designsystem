import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Content below the table, for example a selection summary. Kirby owns the placement; the app owns the content. */
@Component({
  selector: 'kirby-data-grid-footer',
  template: '<ng-content />',
  // Temporary until the design for the footer is ready.
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--kirby-spacing-s);
      padding: var(--kirby-spacing-s);
      border-top: var(--kirby-stroke-xs) solid var(--kirby-color-border-base-quiet);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridFooterComponent {}
