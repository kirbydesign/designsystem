import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { BadgeComponent } from '@kirbydesign/designsystem/badge';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarMenuButtonComponent,
  SidebarMenuItemComponent,
} from '@kirbydesign/extensions-angular/sidebar-menu';

import { interactionStates, pseudoStatesFor } from 'tools/storybook-config/story-helpers';

const menuStyles = `
  .layout {
    display: grid;
    grid-template-columns: minmax(252px, 328px);
  }

  .menu {
    display: flex;
    flex-direction: column;
    gap: var(--kirby-spacing-xxxs);
    margin: 0;
    padding: var(--kirby-spacing-xs) var(--kirby-spacing-xxs);
    list-style: none;
  }
`;

/**
 * > __Important:__ The design and behavior of this component is still being fine-tuned. <br>
 * > Please consult with Team Kirby before using in production channels.
 *
 * A link or button in a sidebar menu, for building menus yourself, e.g. in a `kirby-x-sidebar`.
 * It looks like the items of `kirby-x-sidebar-menu`, which uses it as well.
 *
 * Put a `kirby-icon` and the text inside. Content with `slot="end"` goes after the text. Without an
 * icon, the text starts where the icon would.
 *
 * ## Badge
 * Add a badge, e.g. a count, by putting a `kirby-badge` inside the button. It goes after the text,
 * and is part of the button's accessible name, e.g. "Inbox 3", so add any context it needs, e.g. as
 * visually hidden text. In a sidebar collapsed to icons, the button shows it as a dot on its icon
 * instead, in its theme color; see `Components/Sidebar/Collapsible`. Only `success`, `warning` and
 * `danger` have theme colors of their own on a badge.
 *
 * Mark the current page with `routerLinkActive` on the button, or with `isActive`, which also sets
 * `aria-current="page"`.
 *
 * In a sidebar collapsed to icons, the button shrinks around its icon, and shows its `tooltip`
 * instead of its text, if it has one; see `Components/Sidebar/Collapsible`. Leave the tooltip out
 * for buttons that show something of their own there, e.g. a menu beside the rail. In a sidebar
 * open as an overlay on mobile, following a link closes the sidebar.
 *
 * ## Styling
 * Style the button with these custom properties. Set them on the button, or higher up to style every
 * button inside, e.g. on a menu or a submenu.
 *
 * | Custom property | Default |
 * | --- | --- |
 * | `--kirby-x-sidebar-menu-button-min-height` | `--kirby-spacing-xl` |
 * | `--kirby-x-sidebar-menu-button-padding-inline` | `--kirby-spacing-xs` |
 * | `--kirby-x-sidebar-menu-button-indent`: extra room before the icon | `0` |
 * | `--kirby-x-sidebar-menu-button-icon-size`: also the room kept for the icon | `--kirby-icon-font-size-sm` |
 * | `--kirby-x-sidebar-menu-button-border-radius` | `--kirby-border-radius-s` |
 * | `--kirby-x-sidebar-menu-button-font-size` | `--kirby-font-size-n` |
 * | `--kirby-x-sidebar-menu-button-line-height` | `--kirby-line-height-m` |
 * | `--kirby-x-sidebar-menu-button-background-color` | `transparent` |
 * | `--kirby-x-sidebar-menu-button-color` | The color of its parent |
 * | `--kirby-x-sidebar-menu-button-background-color-hover`: also while pressed, when set | `--kirby-color-fill-base-hover` |
 * | `--kirby-x-sidebar-menu-button-color-hover`: also while pressed, when set | `--kirby-color-content-base-hover` |
 * | `--kirby-x-sidebar-menu-button-background-color-selected`: the current page | `--kirby-sidebar-color-fill-engaged` |
 * | `--kirby-x-sidebar-menu-button-color-selected` | `--kirby-sidebar-color-content-engaged` |
 * | `--kirby-x-sidebar-menu-button-font-weight-selected` | `--kirby-font-weight-bold` |
 *
 * While pressed, it uses Kirby's colors for that, `--kirby-color-fill-base-active` and
 * `--kirby-color-content-base-active`, unless the hover colors are set. Its border is transparent, so
 * it takes the background of each state, and shows in forced colors mode.
 *
 * The colors fall back to the custom properties of `kirby-x-sidebar-menu` before their defaults, e.g.
 * `--menuitem-selected-background-color`, so they follow a theme set for it.
 */
const meta: Meta<SidebarMenuButtonComponent> = {
  title: 'Components/Sidebar/Menu Button',
  component: SidebarMenuButtonComponent,
  decorators: [
    moduleMetadata({
      imports: [SidebarComponent, SidebarMenuItemComponent, IconComponent, BadgeComponent],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<SidebarMenuButtonComponent>;

/**
 * Links with and without icons, one marked as the current page, one with a badge at the end, and a
 * button.
 */
export const Default: Story = {
  render: () => ({
    template: `
      <div class="layout">
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul class="menu">
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" isActive (click)="$event.preventDefault()">
                  <kirby-icon name="overview"></kirby-icon>
                  Overview
                </a>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="inbox"></kirby-icon>
                  Inbox
                  <kirby-badge themeColor="danger">3</kirby-badge>
                </a>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="payment"></kirby-icon>
                  Payments with a name long enough to be cut off
                </a>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  Without an icon
                </a>
              </li>
              <li kirby-x-sidebar-menu-item>
                <button kirby-x-sidebar-menu-button type="button">
                  <kirby-icon name="cog"></kirby-icon>
                  A button
                </button>
              </li>
            </ul>
          </nav>
        </kirby-x-sidebar>
      </div>
    `,
    styles: [menuStyles],
  }),
};

const buttonStates = [...interactionStates, 'current page'] as const;

/**
 * The menu button in each interaction state, for visual regression testing.
 */
export const InteractionStates: Story = {
  // Visual regression story, so it's left out of the docs page
  tags: ['!autodocs', 'dev'],
  parameters: {
    pseudo: pseudoStatesFor(['menu-button']),
  },
  render: () => ({
    props: { states: buttonStates },
    template: `
      <div class="layout">
        <kirby-x-sidebar aria-label="Sidebar">
          <ul class="menu">
            @for (state of states; track state) {
              <li kirby-x-sidebar-menu-item>
                <a
                  kirby-x-sidebar-menu-button
                  href="#"
                  [id]="'menu-button-' + state"
                  [isActive]="state === 'current page'"
                  (click)="$event.preventDefault()"
                >
                  <kirby-icon name="home"></kirby-icon>
                  {{ state }}
                </a>
              </li>
            }
          </ul>
        </kirby-x-sidebar>
      </div>
    `,
    styles: [menuStyles],
  }),
};
