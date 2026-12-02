import { argsToTemplate, type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';

import { NotificationColor } from '@kirbydesign/core';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { CardComponent } from '@kirbydesign/designsystem/card';
import { ToggleButtonComponent } from '@kirbydesign/designsystem/toggle-button';

// eslint-disable-next-line no-restricted-imports
import {
  idsOnSurfaces,
  interactionStates,
  pseudoStatesFor,
  renderOnSurfaces,
} from '../../.storybook/story-helpers';
import { ToggleButtonExampleComponent } from '~/app/examples/toggle-button-example/toggle-button-example.component';

const meta: Meta<ToggleButtonComponent> = {
  component: ToggleButtonComponent,
  title: 'Components / ToggleButton',
  decorators: [
    moduleMetadata({
      imports: [ButtonComponent, CardComponent, ToggleButtonExampleComponent],
    }),
  ],
};
export default meta;
type Story = StoryObj<ToggleButtonComponent>;

export const ToggleButton: Story = {
  args: {
    checked: false,
  },
  render: (args) => ({
    props: args,
    template: `<kirby-toggle-button ${argsToTemplate(args)}>
    <button kirby-button unchecked>Deactivated</button>
    <button kirby-button checked>Activated</button>
  </kirby-toggle-button>`,
  }),
};

export const CookbookExample: Story = {
  render: () => ({
    template: `<cookbook-toggle-button-example></cookbook-toggle-button-example>`,
  }),
};

const toggleButtonVariants: {
  id: string;
  label: string;
  checked: boolean;
  themeColor?: NotificationColor;
  noDecoration?: boolean;
}[] = [
  { id: 'unchecked', label: 'Unchecked', checked: false },
  { id: 'checked', label: 'Checked', checked: true },
  {
    id: 'unchecked-no-decoration',
    label: 'Unchecked, no decoration',
    checked: false,
    noDecoration: true,
  },
  {
    id: 'checked-no-decoration',
    label: 'Checked, no decoration',
    checked: true,
    noDecoration: true,
  },
  { id: 'checked-success', label: 'Checked, success', checked: true, themeColor: 'success' },
  { id: 'checked-warning', label: 'Checked, warning', checked: true, themeColor: 'warning' },
  { id: 'checked-danger', label: 'Checked, danger', checked: true, themeColor: 'danger' },
];

// Disabled buttons can't be interacted with, so disabled is shown as a state of its own
const toggleButtonStates = [...interactionStates, 'disabled'] as const;

export const InteractionStates: Story = {
  parameters: {
    pseudo: pseudoStatesFor(
      idsOnSurfaces(
        'toggle-button',
        toggleButtonVariants.map((variant) => variant.id)
      ),
      'button'
    ),
  },
  render: renderOnSurfaces(
    `
    <p class="kirby-text-normal-bold">{{ surface }}</p>
    @for (variant of variants; track variant.id) {
      <p class="kirby-text-small-light">{{ variant.label }}</p>
      <div class="row">
        @for (state of states; track state) {
          <kirby-toggle-button
            [attr.id]="'toggle-button-' + surface + '-' + variant.id + '-' + state"
            [checked]="variant.checked"
          >
            <button
              kirby-button
              unchecked
              [noDecoration]="variant.noDecoration"
              [disabled]="state === 'disabled'"
            >
              {{ state }}
            </button>
            <button
              kirby-button
              checked
              [themeColor]="variant.themeColor"
              [noDecoration]="variant.noDecoration"
              [disabled]="state === 'disabled'"
            >
              {{ state }}
            </button>
          </kirby-toggle-button>
        }
      </div>
    }
  `,
    'max-content',
    { variants: toggleButtonVariants, states: toggleButtonStates },
    { stacked: true }
  ),
};
