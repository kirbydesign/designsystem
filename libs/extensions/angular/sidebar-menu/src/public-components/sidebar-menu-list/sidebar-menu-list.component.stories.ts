import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarContainerComponent,
  SidebarMenuButtonComponent,
  SidebarMenuItemComponent,
  SidebarMenuListComponent,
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
 * A sidebar menu, for building menus yourself, e.g. in a `kirby-x-sidebar`: a `ul` with
 * `kirby-x-sidebar-menu`, with a `kirby-x-sidebar-menu-item` for each item. Put it in a `nav` with an
 * accessible name of its own, e.g. "Main".
 *
 * It puts its items in a column, spaced by `--kirby-spacing-xxxs`, without the margin, padding and
 * markers of a list. It insets them by `--kirby-spacing-xxs`, which the icon rail of a collapsible
 * sidebar fits menu buttons with, so their icons stay in the middle of the rail; see
 * `Components/Sidebar/Collapsible`. It has no space above or below, so space it from what's around
 * it yourself, e.g. with padding on the `nav`, as here.
 *
 * Not to be confused with the `kirby-x-sidebar-menu` element, which builds a whole menu from data;
 * see `Components/Sidebar`.
 */
const meta: Meta<SidebarMenuListComponent> = {
  title: 'Components/Sidebar/Menu',
  component: SidebarMenuListComponent,
  decorators: [
    moduleMetadata({
      imports: [
        SidebarContainerComponent,
        SidebarComponent,
        SidebarMenuItemComponent,
        SidebarMenuButtonComponent,
        IconComponent,
      ],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<SidebarMenuListComponent>;

export const Default: Story = {
  render: () => ({
    props: { navItems },
    template: `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul kirby-x-sidebar-menu>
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

        nav {
          padding-block: var(--kirby-spacing-xs);
        }
      `,
    ],
  }),
};
