import { Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { NgTemplateOutlet } from '@angular/common';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarContainerComponent,
  SidebarMenuButtonComponent,
  SidebarMenuItemComponent,
  SidebarMenuSubComponent,
  SidebarMenuSubContentDirective,
  SidebarMenuSubTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar-menu';

const funds = ['Global Index', 'Emerging Markets', 'Green Energy', 'Bonds', 'Real Estate'];

const menuStyles = `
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

  .disclosure {
    transition: rotate var(--kirby-transition-duration-quick);
  }

  [aria-expanded='true'] .disclosure {
    rotate: 90deg;
  }
`;

/**
 * > __Important:__ The design and behavior of this component is still being fine-tuned. <br>
 * > Please consult with Team Kirby before using in production channels.
 *
 * A submenu, which expands and collapses, for building menus yourself, e.g. in a
 * `kirby-x-sidebar`. Put it in a `kirby-x-sidebar-menu-item`, after the menu button, with items of
 * its own. `kirby-x-sidebar-menu` uses it as well.
 *
 * ## Toggling
 * Toggle it with `kirbyXSidebarMenuSubTrigger`, which also sets `aria-expanded` and `aria-controls`.
 * Inside the item, it toggles the submenu there. Elsewhere, pass the submenu to it:
 * `[kirbyXSidebarMenuSubTrigger]="submenu"`. Two-way bind `[(open)]` to keep the state.
 *
 * ## Showing the state
 * The trigger doesn't add anything to the button, so show that it opens a submenu as suits the
 * menu, e.g. with an `arrow-more` with `slot="end"`, rotated while the button has
 * `aria-expanded="true"`, as here. To follow the state in a template, e.g. to swap an icon, export
 * the trigger: `#trigger="kirbyXSidebarMenuSubTrigger"`, then `trigger.expanded()`.
 *
 * ## Large menus
 * A collapsed submenu stays in the page, hidden and inert. To only render its items once it first
 * expands, wrap them in `<ng-template kirbyXSidebarMenuSubContent>`, as Investments does here, and
 * every submenu in Large Menu, which builds a menu from data.
 *
 * ## Styling
 * A submenu indents its items inside their buttons, so they're highlighted across the whole width,
 * by `--kirby-x-sidebar-menu-sub-indent` for each level it's nested. That defaults to the room for an
 * icon and the gap after it, so the items start where the text of the item above does. Its items are
 * a step smaller than those above.
 *
 * Set the custom properties of `kirby-x-sidebar-menu-button` on a submenu to style its items, which
 * inherit them. Style the submenu itself with plain CSS, e.g. its `border`, `margin` and `padding`,
 * with a selector more specific than the attribute alone. Nest the selectors to style deeper levels:
 *
 * ```css
 * .menu [kirby-x-sidebar-menu-sub] {
 *   --kirby-x-sidebar-menu-button-font-size: var(--kirby-font-size-s);
 * }
 *
 * .menu [kirby-x-sidebar-menu-sub] [kirby-x-sidebar-menu-sub] {
 *   --kirby-x-sidebar-menu-sub-indent: var(--kirby-spacing-m);
 * }
 * ```
 *
 * Each submenu also sets `--kirby-x-sidebar-menu-sub-depth` on itself to how deeply it's nested, 1 in
 * a top-level item, e.g. to place guide lines.
 *
 * ## Icon rail
 * In a sidebar collapsed to icons, submenus collapse, and expand again with the sidebar. Clicking a
 * trigger there opens the sidebar and the submenu. Set
 * `provideSidebarConfig({ menuSub: { triggerRailBehavior: 'none' } })` to do something else instead,
 * e.g. show the submenu in a popover; the triggers then leave their buttons alone. See
 * `Components/Sidebar/Collapsible`.
 */
const meta: Meta<SidebarMenuSubComponent> = {
  title: 'Components/Sidebar/Submenu',
  component: SidebarMenuSubComponent,
  decorators: [
    moduleMetadata({
      imports: [
        SidebarContainerComponent,
        SidebarComponent,
        SidebarMenuButtonComponent,
        SidebarMenuItemComponent,
        SidebarMenuSubContentDirective,
        SidebarMenuSubTriggerDirective,
        IconComponent,
      ],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<SidebarMenuSubComponent>;

/**
 * Accounts is open from the start, and has a submenu of its own. Investments renders its items once
 * it's first opened. Each level of submenus is indented inside the buttons, so its items are
 * highlighted across the whole width.
 */
export const Default: Story = {
  render: () => ({
    props: { funds },
    template: `
      <kirby-x-sidebar-container>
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
                <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
                  <kirby-icon name="accounts"></kirby-icon>
                  Accounts
                  <kirby-icon slot="end" name="arrow-more" class="disclosure"></kirby-icon>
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
                  </li>
                  <li kirby-x-sidebar-menu-item>
                    <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
                      Shared
                      <kirby-icon slot="end" name="arrow-more" class="disclosure"></kirby-icon>
                    </button>
                    <ul kirby-x-sidebar-menu-sub>
                      <li kirby-x-sidebar-menu-item>
                        <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                          Household
                        </a>
                      </li>
                      <li kirby-x-sidebar-menu-item>
                        <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                          Holiday
                        </a>
                      </li>
                    </ul>
                  </li>
                </ul>
              </li>
              <li kirby-x-sidebar-menu-item>
                <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
                  <kirby-icon name="investment"></kirby-icon>
                  Investments
                  <kirby-icon slot="end" name="arrow-more" class="disclosure"></kirby-icon>
                </button>
                <ul kirby-x-sidebar-menu-sub>
                  <ng-template kirbyXSidebarMenuSubContent>
                    @for (fund of funds; track fund) {
                      <li kirby-x-sidebar-menu-item>
                        <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                          {{ fund }}
                        </a>
                      </li>
                    }
                  </ng-template>
                </ul>
              </li>
              <li kirby-x-sidebar-menu-item>
                <a kirby-x-sidebar-menu-button href="#" (click)="$event.preventDefault()">
                  <kirby-icon name="cog"></kirby-icon>
                  Settings
                </a>
              </li>
            </ul>
          </nav>
        </kirby-x-sidebar>
      </kirby-x-sidebar-container>
    `,
    styles: [menuStyles],
  }),
};

// Five levels: four levels of submenus, with links in the last.
const levelSizes = [5, 4, 4, 3, 4];

type MenuNode = { id: string; title: string; icon?: string; children?: MenuNode[] };

function generateItems(prefix = '', level = 0): MenuNode[] {
  return Array.from({ length: levelSizes[level] }, (_, index) => {
    const id = `${prefix}${index + 1}`;
    const title = `Item ${id}`;
    if (level === levelSizes.length - 1) return { id, title };

    const icon = level === 0 ? 'accounts' : undefined;
    return { id, title, icon, children: generateItems(`${id}.`, level + 1) };
  });
}

const largeMenu = generateItems();

/**
 * A menu built from data, with about 1,300 items nested five levels deep, e.g. for checking how a
 * large menu performs. It's rendered by a recursive template, with an item for each node, and a
 * submenu for each node with children. Each submenu wraps its items in
 * `<ng-template kirbyXSidebarMenuSubContent>`, so they're only rendered once it first expands. The
 * submenus indent and size their items for each level by themselves.
 */
export const LargeMenu: Story = {
  decorators: [moduleMetadata({ imports: [NgTemplateOutlet] })],
  render: () => ({
    props: { largeMenu, current: '1.1.1.1.1' },
    template: `
      <ng-template #menuNode let-node>
        <li kirby-x-sidebar-menu-item>
          @if (node.children) {
            <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
              @if (node.icon) {
                <kirby-icon [name]="node.icon"></kirby-icon>
              }
              {{ node.title }}
              <kirby-icon slot="end" name="arrow-more" class="disclosure"></kirby-icon>
            </button>
            <ul kirby-x-sidebar-menu-sub>
              <ng-template kirbyXSidebarMenuSubContent>
                @for (child of node.children; track child.id) {
                  <ng-container *ngTemplateOutlet="menuNode; context: { $implicit: child }" />
                }
              </ng-template>
            </ul>
          } @else {
            <a
              kirby-x-sidebar-menu-button
              href="#"
              [isActive]="current === node.id"
              (click)="$event.preventDefault(); current = node.id"
            >
              {{ node.title }}
            </a>
          }
        </li>
      </ng-template>

      <kirby-x-sidebar-container>
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul class="menu">
              @for (node of largeMenu; track node.id) {
                <ng-container *ngTemplateOutlet="menuNode; context: { $implicit: node }" />
              }
            </ul>
          </nav>
        </kirby-x-sidebar>
      </kirby-x-sidebar-container>
    `,
    styles: [menuStyles],
  }),
};
