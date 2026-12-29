import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { BadgeComponent } from '@kirbydesign/designsystem/badge';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { ToggleButtonComponent } from '@kirbydesign/designsystem/toggle-button';
import {
  provideSidebarConfig,
  SidebarComponent,
  SidebarContainerComponent,
  SidebarMenuButtonComponent,
  SidebarMenuItemComponent,
  SidebarMenuSubComponent,
  SidebarMenuSubTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar-menu';

const navItems = [
  { label: 'Overview', icon: 'overview' },
  { label: 'Accounts', icon: 'accounts' },
  { label: 'Payments', icon: 'payment' },
  { label: 'Inbox', icon: 'inbox' },
  { label: 'Settings', icon: 'cog' },
];

const styles = `
  kirby-x-sidebar-container {
    height: 100dvh;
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
 * An item in a sidebar menu, for building menus yourself, e.g. in a `kirby-x-sidebar`. Put a
 * `kirby-x-sidebar-menu-button` inside it.
 *
 * The item has no list marker, and none of the space Kirby puts between list items. The list is a
 * plain `ul`: remove its margin, padding and list style, and space its items, e.g. with `gap`, as
 * in this example. Inset it by `--kirby-spacing-xxs`, which the icon rail of a collapsible sidebar
 * fits menu buttons with; see `Components/Sidebar/Collapsible`.
 *
 * ## Action
 * An item can have an action, e.g. a "more" button, with `slot="action"`, at the end of its menu
 * button, as it can't go inside it. Give it an accessible name of its own, e.g. "More for Inbox".
 *
 * - It has no look of its own, so use e.g. a `kirby-button` with `size="xs"`, `attentionLevel="3"` and
 *   `[noDecoration]="true"`, or a `kirby-toggle-button` of those, which fit the room the menu button
 *   keeps for it. On the current page, it takes the text color of the menu button, as does such a
 *   Kirby button inside it.
 * - It's centered on the row of the menu button, also while a submenu below is expanded, and the
 *   menu button keeps room for it, beside its end content, e.g. a badge.
 * - With `showActionOnHover: true`, it only shows while the menu button or the action is hovered, or
 *   has the focus from the keyboard, on top of the end content, which fades out meanwhile. On devices
 *   that can't hover, it always shows, beside the end content.
 * - While it's hovered, the menu button is highlighted as on hover, unless `highlightOnActionHover`
 *   is `false`.
 * - It's hidden in a sidebar collapsed to icons.
 *
 * Set `showActionOnHover` and `highlightOnActionHover` for the items in the app, or in a part of it,
 * with `provideSidebarConfig`, e.g. in the providers of a component:
 *
 * ```ts
 * providers: [provideSidebarConfig({ menuItem: { showActionOnHover: true } })]
 * ```
 *
 * Set `--kirby-x-sidebar-menu-action-size` to change the room it takes, which defaults to
 * `--kirby-icon-font-size-sm`, as much as a Kirby button with `size="xs"`.
 */
const meta: Meta<SidebarMenuItemComponent> = {
  title: 'Components/Sidebar/Menu Item',
  component: SidebarMenuItemComponent,
  decorators: [
    moduleMetadata({
      imports: [
        SidebarContainerComponent,
        SidebarComponent,
        SidebarMenuButtonComponent,
        SidebarMenuSubComponent,
        SidebarMenuSubTriggerDirective,
        ButtonComponent,
        ToggleButtonComponent,
        IconComponent,
        BadgeComponent,
      ],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<SidebarMenuItemComponent>;

export const Default: Story = {
  render: () => ({
    props: { navItems },
    template: `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul class="menu">
              @for (item of navItems; track item.label) {
                <li kirby-x-sidebar-menu-item>
                  <a
                    kirby-x-sidebar-menu-button
                    href="#"
                    [isActive]="$first"
                    (click)="$event.preventDefault()"
                  >
                    <kirby-icon [name]="item.icon"></kirby-icon>
                    {{ item.label }}
                  </a>
                </li>
              }
            </ul>
          </nav>
        </kirby-x-sidebar>
      </kirby-x-sidebar-container>
    `,
    styles: [styles],
  }),
};

const actionsTemplate = `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul class="menu">
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="overview"></kirby-icon>
                  Overview with a name long enough to be cut off
                </a>
                <button
                  kirby-button
                  slot="action"
                  size="xs"
                  attentionLevel="3"
                  [noDecoration]="true"
                  aria-label="More for Overview"
                >
                  <kirby-icon name="more"></kirby-icon>
                </button>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="inbox"></kirby-icon>
                  Inbox
                  <kirby-badge themeColor="danger">3</kirby-badge>
                </a>
                <button
                  kirby-button
                  slot="action"
                  size="xs"
                  attentionLevel="3"
                  [noDecoration]="true"
                  aria-label="More for Inbox"
                >
                  <kirby-icon name="more"></kirby-icon>
                </button>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" isActive (click)="$event.preventDefault()">
                  <kirby-icon name="payment"></kirby-icon>
                  Payments
                </a>
                <button
                  kirby-button
                  slot="action"
                  size="xs"
                  attentionLevel="3"
                  [noDecoration]="true"
                  aria-label="Edit Payments"
                >
                  <kirby-icon name="edit"></kirby-icon>
                </button>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="investment"></kirby-icon>
                  Investments
                </a>
                <kirby-toggle-button
                  slot="action"
                  [checked]="favorite"
                  (checkChanged)="favorite = $event"
                >
                  <button
                    kirby-button
                    unchecked
                    size="xs"
                    attentionLevel="3"
                    [noDecoration]="true"
                    aria-label="Add Investments to favorites"
                  >
                    <kirby-icon name="star"></kirby-icon>
                  </button>
                  <button
                    kirby-button
                    checked
                    size="xs"
                    attentionLevel="3"
                    [noDecoration]="true"
                    aria-label="Remove Investments from favorites"
                  >
                    <kirby-icon name="star-fill"></kirby-icon>
                  </button>
                </kirby-toggle-button>
              </li>
              <li kirby-x-sidebar-menu-item>
                <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
                  <kirby-icon name="accounts"></kirby-icon>
                  Accounts
                </button>
                <button
                  kirby-button
                  slot="action"
                  size="xs"
                  attentionLevel="3"
                  [noDecoration]="true"
                  aria-label="Add an account"
                >
                  <kirby-icon name="add"></kirby-icon>
                </button>
                <ul kirby-x-sidebar-menu-sub [open]="true">
                  <li kirby-x-sidebar-menu-item>
                    <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                      Everyday
                    </a>
                  </li>
                  <li kirby-x-sidebar-menu-item>
                    <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                      Savings
                    </a>
                    <button
                      kirby-button
                      slot="action"
                      size="xs"
                      attentionLevel="3"
                      [noDecoration]="true"
                      aria-label="More for Savings"
                    >
                      <kirby-icon name="more"></kirby-icon>
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </kirby-x-sidebar>
      </kirby-x-sidebar-container>
`;

const renderActions = () => ({
  props: { favorite: false },
  template: actionsTemplate,
  styles: [styles],
});

/**
 * - Overview has an action, and a name long enough to be cut off.
 * - Inbox has one beside its badge.
 * - Payments, the current page, has one in its colors.
 * - Investments has a toggle, to mark it as a favorite.
 * - Accounts has one on its row, with its submenu expanded below, where Savings has one as well.
 *
 * Hovering an action highlights its menu button as well.
 */
export const Actions: Story = {
  render: renderActions,
};

/**
 * The same menu, with `provideSidebarConfig({ menuItem: { showActionOnHover: true } })`: the actions
 * only show while their row is hovered, or has the focus from the keyboard. Inbox's shows in place of
 * its badge.
 */
export const ActionsOnHover: Story = {
  render: renderActions,
  decorators: [
    moduleMetadata({
      providers: provideSidebarConfig({ menuItem: { showActionOnHover: true } }),
    }),
  ],
};

/**
 * The same menu, with `provideSidebarConfig({ menuItem: { highlightOnActionHover: false } })`:
 * hovering an action doesn't highlight its menu button.
 */
export const WithoutHighlightOnActionHover: Story = {
  render: renderActions,
  decorators: [
    moduleMetadata({
      providers: provideSidebarConfig({ menuItem: { highlightOnActionHover: false } }),
    }),
  ],
};
