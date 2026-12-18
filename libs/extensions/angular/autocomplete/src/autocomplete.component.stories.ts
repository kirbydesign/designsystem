import { argsToTemplate, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { JsonPipe } from '@angular/common';
import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { delay, of, Subscription } from 'rxjs';
import {
  AutocompleteComponent,
  AutocompleteItemTemplateDirective,
} from '@kirbydesign/extensions-angular/autocomplete';
import { FormFieldComponent, InputSize } from '@kirbydesign/designsystem/form-field';
import { ItemModule } from '@kirbydesign/designsystem/item';
import { AvatarComponent } from '@kirbydesign/designsystem/avatar';

type Company = { name: string; cvr: string; city: string };

const companyNames = [
  'Bankdata',
  'Nordic Bank',
  'Kirby Design',
  'Jutland Savings',
  'Fjord Finance',
  'Harbour Holding',
  'Aarhus Analytics',
  'Fredericia Freight',
  'Copenhagen Consulting',
  'Odense Organics',
  'Silkeborg Software',
  'Viborg Ventures',
];
const cities = ['Fredericia', 'Aarhus', 'Copenhagen', 'Odense', 'Aalborg'];

// Simulates a large server-side data set, which is never loaded in full by the client
const companies: Company[] = Array.from({ length: 500 }, (_, i) => ({
  name: `${companyNames[i % companyNames.length]}${i < companyNames.length ? '' : ` ${i}`}`,
  cvr: `${10000000 + i * 7919}`,
  city: cities[i % cities.length],
}));

/**
 * Simulates searching an API with network latency.
 * In an application, this would typically be an `rxResource`, a store or an HTTP request.
 */
const createCompanySearch = (limit = 10) => {
  const items = signal<Company[]>([]);
  const loading = signal(false);
  let request: Subscription | undefined;

  const search = (term: string) => {
    request?.unsubscribe();
    loading.set(true);
    const lowerTerm = term.toLowerCase();
    const results = companies
      .filter((c) => c.name.toLowerCase().includes(lowerTerm) || c.cvr.startsWith(term))
      .slice(0, limit);
    request = of(results)
      .pipe(delay(600))
      .subscribe((results) => {
        items.set(results);
        loading.set(false);
      });
  };

  return { items, loading, search };
};

/**
 * The Autocomplete is a text input showing suggestions based on what the user types.
 * Unlike the Combobox, it does not need the full list of items up front:
 * listen to `searchTermChange` to fetch matching items, e.g. from an API, and supply them through `items`.
 * Set `loading` to `true` while fetching, to show a loading indicator.
 *
 * Debouncing and cancelling outdated requests is up to the consumer, e.g. by using `rxResource` or RxJS operators.
 * The Autocomplete integrates with Angular forms and `kirby-form-field`.
 */
const meta: Meta<AutocompleteComponent> = {
  component: AutocompleteComponent,
  title: 'Components/Autocomplete',
  decorators: [
    moduleMetadata({
      imports: [
        AutocompleteComponent,
        AutocompleteItemTemplateDirective,
        FormFieldComponent,
        ItemModule,
        AvatarComponent,
        ReactiveFormsModule,
        JsonPipe,
      ],
    }),
  ],
  parameters: {
    actions: { handles: ['change', 'searchTermChange'] },
    controls: {
      include: [
        'items',
        'loading',
        'minSearchLength',
        'maxResults',
        'maxVisibleResults',
        'itemTextProperty',
        'allowFreeText',
        'clearable',
        'clearButtonLabel',
        'placeholder',
        'noSearchResultsText',
        'resultsAnnouncement',
        'size',
        'disabled',
        'hasError',
        'hasErrorChange',
        'searchTermChange',
        'change',
      ],
    },
  },
  argTypes: {
    items: { control: false },
    loading: { control: false },
    hasErrorChange: { control: false },
    searchTermChange: { control: false },
    change: { control: false },
    minSearchLength: { control: 'number' },
    maxResults: { control: 'number' },
    maxVisibleResults: { control: 'number' },
    itemTextProperty: { control: 'text' },
    allowFreeText: { control: 'boolean' },
    clearable: { control: 'boolean' },
    clearButtonLabel: { control: 'text' },
    placeholder: { control: 'text' },
    noSearchResultsText: { control: 'text' },
    resultsAnnouncement: { control: 'text' },
    disabled: { control: 'boolean' },
    hasError: { control: 'boolean' },
    size: {
      control: 'select',
      options: Object.values(InputSize),
    },
  },
};
export default meta;

type Story = StoryObj<AutocompleteComponent>;

/**
 * Try searching for a company name or CVR number, e.g. "bank" or "1000".
 * The text and selection can be cleared with the clear button, or by deleting the text.
 *
 * The default texts are in English, and can be overridden with
 * `placeholder`, `noSearchResultsText`, `resultsAnnouncement` and `clearButtonLabel`.
 */
export const Default: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    minSearchLength: 1,
    allowFreeText: false,
    clearable: true,
    disabled: false,
    hasError: false,
    size: InputSize.medium,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch() },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};

/**
 * `minSearchLength` sets the number of characters required before `searchTermChange` emits.
 */
export const MinSearchLength: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Type at least 3 characters',
    minSearchLength: 3,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch() },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};

/**
 * `maxResults` limits the number of items shown, regardless of how many are supplied.
 * Here the search returns up to 50 items, but only 5 are shown.
 */
export const MaxResults: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    maxResults: 5,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch(50) },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};

/**
 * `maxVisibleResults` limits the height of the list, so only that many items are visible before it scrolls.
 * It doesn't limit the number of results, unlike `maxResults`.
 */
export const MaxVisibleResults: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    maxVisibleResults: 4,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch(50) },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};

/**
 * Items can be simple strings, and can be searched without fetching.
 */
export const StringItems: Story = {
  args: {
    placeholder: 'Search for a company',
  },
  render: (args) => {
    const items = signal<string[]>([]);
    return {
      props: {
        ...args,
        items,
        search: (term: string) =>
          items.set(companyNames.filter((name) => name.toLowerCase().includes(term.toLowerCase()))),
      },
      template: `
        <kirby-x-autocomplete
          ${argsToTemplate(args)}
          [items]="items()"
          (searchTermChange)="search($event)"
        />
      `,
    };
  },
};

/**
 * Apply the `*kirbyXAutocompleteItemTemplate` directive to a `kirby-item` to customize each item.
 * The template context provides the `item` and whether it is `focused` by keyboard navigation.
 * Selection and accessibility are still handled by the Autocomplete.
 */
export const WithTemplate: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch() },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      >
        <kirby-item
          *kirbyXAutocompleteItemTemplate="let company; let focused = focused"
          [selectable]="true"
          [class.keyboard-focused]="focused"
        >
          <kirby-avatar slot="start" [text]="company.name.charAt(0)" size="sm"></kirby-avatar>
          <kirby-label>
            <p class="kirby-item-title">{{ company.name }}</p>
            <p class="kirby-item-detail">CVR {{ company.cvr }} · {{ company.city }}</p>
          </kirby-label>
        </kirby-item>
      </kirby-x-autocomplete>
    `,
  }),
};

/**
 * By default, the value can only be set by selecting an item, and unselected text is reverted when the input loses focus.
 * With `allowFreeText`, any typed text is accepted as the value, and items act as suggestions.
 */
export const AllowFreeText: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    allowFreeText: true,
  },
  render: (args) => ({
    props: {
      ...args,
      ...createCompanySearch(),
      control: new FormControl<Company | string | null>(null),
    },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
        [formControl]="control"
      />
      <p>Value: {{ control.value | json }}</p>
    `,
  }),
};

/**
 * The Autocomplete integrates with Angular forms and `kirby-form-field`, which provides the label and message.
 * The form value is the selected item.
 */
export const FormField: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
  },
  render: (args) => ({
    props: {
      ...args,
      ...createCompanySearch(),
      control: new FormControl<Company | null>(null, Validators.required),
    },
    template: `
      <kirby-form-field
        label="Company"
        [message]="control.touched && control.invalid ? 'Please select a company' : 'Search by name or CVR'"
      >
        <kirby-x-autocomplete
          ${argsToTemplate(args)}
          [items]="items()"
          [loading]="loading()"
          (searchTermChange)="search($event)"
          [formControl]="control"
          [hasError]="control.touched && control.invalid"
        />
      </kirby-form-field>
      <p>Value: {{ control.value | json }}</p>
    `,
  }),
};

export const Disabled: Story = {
  args: {
    placeholder: 'Search for a company',
    disabled: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <kirby-x-autocomplete ${argsToTemplate(args)} />
    `,
  }),
};

export const HasError: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    hasError: true,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch() },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};

export const LargeSize: Story = {
  args: {
    itemTextProperty: 'name',
    placeholder: 'Search for a company',
    size: InputSize.large,
  },
  render: (args) => ({
    props: { ...args, ...createCompanySearch() },
    template: `
      <kirby-x-autocomplete
        ${argsToTemplate(args)}
        [items]="items()"
        [loading]="loading()"
        (searchTermChange)="search($event)"
      />
    `,
  }),
};
