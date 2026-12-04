import { Component, input, model, signal } from '@angular/core';
import { Meta, StoryObj } from '@storybook/angular';
import {
  type SidebarCollapsible,
  SidebarComponent,
  SidebarContainerComponent,
  SidebarContentComponent,
  SidebarTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar';
import { ButtonComponent } from '@kirbydesign/designsystem/button';
import { IconComponent } from '@kirbydesign/designsystem/icon';

interface NavItem {
  label: string;
  icon: string;
}

@Component({
  selector: 'demo-sidebar',
  imports: [
    SidebarComponent,
    SidebarContainerComponent,
    SidebarContentComponent,
    SidebarTriggerDirective,
    ButtonComponent,
    IconComponent,
  ],
  template: `
    <kirby-x-sidebar-container>
      <aside
        kirby-x-sidebar
        #sidebar
        aria-label="Sidebar"
        [collapsible]="collapsible()"
        [expandOnHover]="expandOnHover()"
        [(open)]="open"
        [class.collapsed]="sidebar.state() === 'icon'"
      >
        <div class="brand">
          <span class="item-icon"><kirby-icon name="kirby"></kirby-icon></span>
          <span class="label">Kirby Bank</span>
        </div>

        <kirby-x-sidebar-content scrollShadow>
          <nav aria-label="Main">
            @for (item of navItems; track item.label) {
              <a
                href="#"
                class="item"
                [title]="item.label"
                [attr.aria-current]="item === current() ? 'page' : null"
                (click)="$event.preventDefault(); current.set(item)"
              >
                <span class="item-icon"><kirby-icon [name]="item.icon"></kirby-icon></span>
                <span class="label">{{ item.label }}</span>
              </a>
            }
          </nav>

          <h2 id="recent-heading" class="heading label">Recent</h2>
          <nav aria-labelledby="recent-heading">
            @for (item of recentItems; track item.label) {
              <a href="#" class="item" [title]="item.label" (click)="$event.preventDefault()">
                <span class="item-icon"><kirby-icon [name]="item.icon"></kirby-icon></span>
                <span class="label">{{ item.label }}</span>
              </a>
            }
          </nav>
        </kirby-x-sidebar-content>

        <button class="item pin" kirbyXSidebarTrigger [title]="pinLabel(sidebar)">
          <span class="item-icon"><kirby-icon name="menu"></kirby-icon></span>
          <span class="label">{{ pinLabel(sidebar) }}</span>
        </button>
      </aside>

      <main>
        <header class="toolbar">
          <button
            kirby-button
            attentionLevel="3"
            size="sm"
            kirbyXSidebarTrigger
            aria-label="Toggle sidebar"
          >
            <kirby-icon name="menu"></kirby-icon>
          </button>
          <h1>{{ current().label }}</h1>
          <span class="status" aria-live="polite">Sidebar: {{ sidebar.state() }}</span>
        </header>

        <div class="page">
          <p>
            Rest the pointer on the icon rail, or tab into it, and after a short pause it expands
            over this page without moving it. Move away or press Escape to collapse it again.
          </p>
          <p>
            Use the pin at the bottom of the sidebar, or the menu button above, to keep it open so
            it pushes the page instead.
          </p>
          @for (paragraph of paragraphs; track $index) {
            <p>
              {{ paragraph }}
              <a href="#" (click)="$event.preventDefault()">Read more</a>
            </p>
          }
        </div>
      </main>
    </kirby-x-sidebar-container>
  `,
  styles: `
    kirby-x-sidebar-container {
      height: 100dvh;
    }

    /* Sidebar */

    /* Outside kirby-x-sidebar-content, so they need its 12px inset themselves. */
    .brand,
    .pin {
      flex: none;
      margin: var(--kirby-spacing-xs);
    }

    .brand {
      display: flex;
      align-items: center;
      min-height: 48px;
      margin-block-end: 0;
      font-weight: var(--kirby-font-weight-bold);
    }

    .pin {
      margin-block-start: 0;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: var(--kirby-spacing-xxxs);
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

      &:hover {
        background: var(--kirby-color-fill-base-hover);
      }

      &:focus-visible {
        outline: none;
        box-shadow: var(--kirby-focus-ring-md-inset);
      }

      &[aria-current='page'] {
        background: var(--kirby-color-fill-base-active);
        font-weight: var(--kirby-font-weight-bold);
      }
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

    .brand .item-icon {
      margin-inline-start: var(--kirby-spacing-xxs);
    }

    /* Labels fade out, but stay as the accessible names of the icons. */
    .label {
      transition: opacity var(--kirby-transition-duration-short) ease;
    }

    .collapsed .label {
      opacity: 0;
    }

    /*
     * Items keep their full width in kirby-x-sidebar-content, which the icon rail clips, so they
     * shrink to fit inside the rail with the same 12px inset on both sides.
     */
    .collapsed .item {
      max-width: calc(var(--kirby-x-sidebar-icon-width, 64px) - 2 * var(--kirby-spacing-xs));
    }

    .heading {
      margin: 0 var(--kirby-spacing-xxs);
      font-size: var(--kirby-font-size-s);
      white-space: nowrap;
    }

    /* Page */

    main {
      flex: 1;
      min-width: 0;
      overflow: auto;
    }

    /* Sticky, to check that the sidebar peeks above sticky content. */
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

      h1 {
        flex: 1;
        margin: 0;
        font-size: var(--kirby-font-size-l);
      }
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
})
class DemoSidebarComponent {
  readonly collapsible = input<SidebarCollapsible>('none');
  readonly expandOnHover = input(false);
  readonly open = model(true);

  protected readonly navItems: NavItem[] = [
    { label: 'Overview', icon: 'overview' },
    { label: 'Accounts', icon: 'accounts' },
    { label: 'Payments', icon: 'payment' },
    { label: 'Inbox', icon: 'inbox' },
    { label: 'Investments', icon: 'investment' },
    { label: 'Settings', icon: 'cog' },
  ];
  protected readonly current = signal(this.navItems[0]);

  protected readonly recentItems: NavItem[] = [
    { label: 'Rent, March', icon: 'document' },
    { label: 'Savings account', icon: 'piggybank' },
    { label: 'Card statement', icon: 'payment-card' },
    { label: 'Pension overview', icon: 'pension' },
    { label: 'Car loan', icon: 'car' },
  ];

  protected readonly paragraphs = Array.from(
    { length: 12 },
    () =>
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ' +
      'ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ' +
      'ullamco laboris nisi ut aliquip ex ea commodo consequat.'
  );

  protected pinLabel(sidebar: SidebarComponent): string {
    return sidebar.open() ? 'Collapse sidebar' : 'Keep sidebar open';
  }
}

const meta: Meta<DemoSidebarComponent> = {
  title: 'Components/Sidebar (new)',
  component: DemoSidebarComponent,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    collapsible: { control: 'inline-radio', options: ['none', 'icon', 'offcanvas'] },
  },
};
export default meta;

type Story = StoryObj<DemoSidebarComponent>;

export const Icon: Story = { args: { collapsible: 'icon' } };

export const Offcanvas: Story = { args: { collapsible: 'offcanvas', open: false } };

export const ExpandOnHover: Story = {
  args: { collapsible: 'icon', expandOnHover: true, open: false },
};
