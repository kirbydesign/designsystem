import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarContainerComponent,
  SidebarTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar-menu';

const navItems = [
  { label: 'Overview', icon: 'overview' },
  { label: 'Accounts', icon: 'accounts' },
  { label: 'Payments', icon: 'payment' },
  { label: 'Inbox', icon: 'inbox' },
  { label: 'Investments', icon: 'investment' },
  { label: 'Pension', icon: 'pension' },
  { label: 'Settings', icon: 'cog' },
];

const paragraphs = Array.from(
  { length: 12 },
  () =>
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ' +
    'ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ' +
    'ullamco laboris nisi ut aliquip ex ea commodo consequat.'
);

/**
 * > __Important:__ The design and behavior of this component is still being fine-tuned. <br>
 * > Please consult with Team Kirby before using in production channels.
 *
 * ## Collapsing
 * To let the sidebar collapse, place it next to the page content in a `kirby-x-sidebar-container`,
 * and set `collapsible` to `icon` or `offcanvas`. Outside a container, the sidebar never collapses.
 *
 * In a container, the sidebar sets its own width, which is between 252px and 328px by default. Set
 * `--kirby-x-sidebar-width` and `--kirby-x-sidebar-icon-width` to change the expanded and icon rail
 * widths.
 *
 * The container fills the height of its parent, e.g. `kirby-app`, which sets the height of the app.
 * Elsewhere, set its height yourself, as these examples do with `height: 100dvh`. The sidebar fills
 * the height of the container.
 *
 * ## Toggling
 * Toggle the sidebar with a button with `kirbyXSidebarTrigger`, which also sets `aria-expanded` and
 * `aria-controls` on it. Inside the container, it toggles the sidebar there. Elsewhere, e.g. in a
 * page header, pass the sidebar to it: `[kirbyXSidebarTrigger]="sidebar"`. Two-way bind `[(open)]`
 * to keep the state, e.g. in local storage.
 *
 * ## Icon rail
 * When collapsed to icons, the content narrows to the icon rail. The rail still scrolls, but hides
 * its scrollbar, which would take room from the icons. Adapt the content to the rail with
 * `kirby-x-sidebar[data-state='icon']`, e.g. by keeping labels next to icons on one line and fading
 * them out, as in these examples.
 *
 * ## Mobile
 * Below the mobile breakpoint, a collapsible sidebar is hidden instead, and opens over the page as a
 * modal dialog with a backdrop. Its open state there is `openMobile`, separate from `open`. Set the
 * breakpoint with `provideSidebarConfig({ mobileBreakpoint })`; it defaults to Kirby's `medium`.
 */
const meta: Meta<SidebarComponent> = {
  title: 'Components/Sidebar/Collapsible',
  component: SidebarComponent,
  decorators: [
    moduleMetadata({
      imports: [SidebarContainerComponent, SidebarTriggerDirective, ButtonComponent, IconComponent],
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    controls: { include: ['collapsible', 'expandOnHover', 'open'] },
  },
  argTypes: {
    collapsible: {
      description:
        'How the sidebar collapses when it is not open. Only applies in a `kirby-x-sidebar-container`.',
      control: 'inline-radio',
      options: ['none', 'icon', 'offcanvas'],
    },
    expandOnHover: {
      description:
        'Expands a sidebar collapsed to icons over the content while it is hovered or has keyboard focus.',
      control: 'boolean',
    },
    open: {
      description: 'Whether the sidebar is open on desktop. Can be two-way bound.',
      control: 'boolean',
    },
  },
  args: {
    collapsible: 'icon',
    expandOnHover: false,
    open: true,
  },
  render: ({ collapsible, expandOnHover, open }) => ({
    props: { collapsible, expandOnHover, open, navItems, paragraphs },
    template: `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar
          #sidebar
          aria-label="Sidebar"
          [collapsible]="collapsible"
          [expandOnHover]="expandOnHover"
          [(open)]="open"
        >
          <div class="brand">
            <span class="item-icon"><kirby-icon name="kirby"></kirby-icon></span>
            <span class="label">Kirby Bank</span>
          </div>

          <nav aria-label="Main">
            @for (item of navItems; track item.label) {
              <a
                href="#"
                class="item"
                [title]="item.label"
                [attr.aria-current]="$first ? 'page' : null"
                (click)="$event.preventDefault()"
              >
                <span class="item-icon"><kirby-icon [name]="item.icon"></kirby-icon></span>
                <span class="label">{{ item.label }}</span>
              </a>
            }
          </nav>

          <button class="item pin" kirbyXSidebarTrigger [title]="sidebar.open() ? 'Collapse sidebar' : 'Keep sidebar open'">
            <span class="item-icon"><kirby-icon name="menu-no-decoration"></kirby-icon></span>
            <span class="label">{{ sidebar.open() ? 'Collapse sidebar' : 'Keep sidebar open' }}</span>
          </button>
        </kirby-x-sidebar>

        <main>
          <header class="toolbar">
            <button kirby-button attentionLevel="3" size="sm" kirbyXSidebarTrigger aria-label="Toggle sidebar">
              <kirby-icon name="menu-no-decoration"></kirby-icon>
            </button>
            <h1>Overview</h1>
            <span class="status" aria-live="polite">Sidebar: {{ sidebar.state() }}</span>
          </header>

          <div class="page">
            @for (paragraph of paragraphs; track $index) {
              <p>{{ paragraph }} <a href="#" (click)="$event.preventDefault()">Read more</a></p>
            }
          </div>
        </main>
      </kirby-x-sidebar-container>
    `,
    styles: [
      `
        kirby-x-sidebar-container {
          height: 100dvh;
        }

        /* Sidebar, where everything is projected into the scrollable content area */

        .brand,
        nav,
        .pin {
          margin: var(--kirby-spacing-xs);
        }

        .brand {
          display: flex;
          align-items: center;
          min-height: 48px;
          margin-block-end: 0;
          font-weight: var(--kirby-font-weight-bold);
          white-space: nowrap;
        }

        .brand .item-icon {
          margin-inline-start: var(--kirby-spacing-xxs);
        }

        nav {
          display: flex;
          flex-direction: column;
          gap: var(--kirby-spacing-xxxs);
        }

        /* Keeps the toggle at the bottom of the sidebar. */
        .pin {
          margin-block-start: auto;
        }

        .item {
          display: flex;
          align-items: center;
          box-sizing: border-box;
          min-height: 40px;
          max-width: 100%;
          padding-inline: var(--kirby-spacing-xxs);
          border: none;
          border-radius: var(--kirby-border-radius-s);
          background: none;
          color: inherit;
          font: inherit;
          text-align: start;
          text-decoration: none;
          white-space: nowrap;
          overflow: hidden;
          cursor: pointer;
          transition: max-width var(--kirby-transition-duration-short) ease;
        }

        .item:hover {
          background: var(--kirby-color-fill-base-hover);
        }

        .item:focus-visible {
          outline: none;
          box-shadow: var(--kirby-focus-ring-md-inset);
        }

        .item[aria-current='page'] {
          background: var(--kirby-color-fill-base-active);
          font-weight: var(--kirby-font-weight-bold);
        }

        /*
         * Keeps the icons in place as the sidebar expands, centred in the 64px icon rail: the 12px
         * inset and the item's 8px padding plus half the icon (12px) make half the rail.
         */
        .item-icon {
          display: flex;
          flex: none;
          justify-content: center;
          width: 24px;
          margin-inline-end: var(--kirby-spacing-s);
        }

        /* Labels fade out, but stay as the accessible names of the icons. */
        .label {
          transition: opacity var(--kirby-transition-duration-short) ease;
        }

        kirby-x-sidebar[data-state='icon'] .label {
          opacity: 0;
        }

        /* Page */

        main {
          flex: 1;
          min-width: 0;
          overflow: auto;
        }

        /* Sticky, to show that the sidebar covers sticky content while peeking. */
        .toolbar {
          position: sticky;
          top: 0;
          z-index: var(--kirby-z-index-sticky-content);
          display: flex;
          align-items: center;
          gap: var(--kirby-spacing-s);
          padding: var(--kirby-spacing-s) var(--kirby-spacing-m);
          border-block-end: 1px solid var(--kirby-color-border-base-quiet);
          background: var(--kirby-color-fill-base);
        }

        .toolbar h1 {
          flex: 1;
          margin: 0;
          font-size: var(--kirby-font-size-l);
        }

        .status {
          font-size: var(--kirby-font-size-s);
          color: var(--kirby-color-content-base-quiet);
        }

        .page {
          max-width: 72ch;
          padding: var(--kirby-spacing-m);
        }
      `,
    ],
  }),
};

export default meta;
type Story = StoryObj<SidebarComponent>;

/**
 * With `collapsible="icon"`, the sidebar collapses to an icon rail, which stays reachable.
 */
export const ToIcons: Story = {
  args: { collapsible: 'icon', open: false },
};

/**
 * With `collapsible="offcanvas"`, the sidebar slides out of view when collapsed, and the page takes
 * up the room it leaves.
 */
export const Offcanvas: Story = {
  args: { collapsible: 'offcanvas', open: false },
};

/**
 * With `expandOnHover`, a sidebar collapsed to icons expands over the page, without moving it,
 * after the pointer has rested on it for a moment, or while it has keyboard focus. It collapses again
 * when the pointer or focus leaves, or on Escape. Opening it, e.g. with the toggle at the bottom,
 * keeps it expanded, so it pushes the page instead.
 */
export const ExpandOnHover: Story = {
  args: { expandOnHover: true, open: false },
};
