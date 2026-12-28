import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarContainerComponent,
  SidebarMenuButtonComponent,
  SidebarMenuItemComponent,
} from '@kirbydesign/extensions-angular/sidebar-menu';

const navItems = [
  { label: 'Overview', icon: 'overview' },
  { label: 'Accounts', icon: 'accounts' },
  { label: 'Payments', icon: 'payment' },
  { label: 'Inbox', icon: 'inbox' },
  { label: 'Settings', icon: 'cog' },
];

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
        IconComponent,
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
    styles: [
      `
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
      `,
    ],
  }),
};
