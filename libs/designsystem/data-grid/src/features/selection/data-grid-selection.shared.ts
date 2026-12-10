import type { rowSelectionFeature, TableFeatures } from '@tanstack/angular-table';

export type SelectionFeatures = TableFeatures & {
  rowSelectionFeature: typeof rowSelectionFeature;
};

// A click on the checkbox itself is handled by kirby-checkbox.
export const isOnCheckbox = (event: MouseEvent) =>
  !!(event.target as Element).closest('kirby-checkbox');
