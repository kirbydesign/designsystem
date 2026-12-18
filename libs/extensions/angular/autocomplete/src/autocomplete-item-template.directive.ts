import { Directive } from '@angular/core';

/**
 * Marks a `kirby-item` as a custom template for each result in `kirby-x-autocomplete`.
 */
@Directive({
  selector: '[kirbyXAutocompleteItemTemplate]',
  standalone: true,
})
export class AutocompleteItemTemplateDirective {}
