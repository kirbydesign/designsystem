import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Content above the table, for example filter controls. Kirby owns the placement; the app owns the content. */
@Component({
  selector: 'kirby-data-grid-toolbar',
  template: '<ng-content />',
  // Temporary until the design for the toolbar is ready.
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--kirby-spacing-s);
      padding: var(--kirby-spacing-s);
      border-bottom: var(--kirby-stroke-xs) solid var(--kirby-color-border-base-quiet);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataGridToolbarComponent {}
