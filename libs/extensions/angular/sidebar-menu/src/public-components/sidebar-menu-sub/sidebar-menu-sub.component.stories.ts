import { applicationConfig, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { NgTemplateOutlet } from '@angular/common';
import { provideRouter } from '@angular/router';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import {
  SidebarComponent,
  SidebarMenuButtonComponent,
  SidebarMenuComponent,
  SidebarMenuItem,
  SidebarMenuItemComponent,
  SidebarMenuSubComponent,
  SidebarMenuSubContentDirective,
  SidebarMenuSubTriggerDirective,
} from '@kirbydesign/extensions-angular/sidebar-menu';

const funds = ['Global Index', 'Emerging Markets', 'Green Energy', 'Bonds', 'Real Estate'];

const menuStyles = `
  .layout {
    display: grid;
    grid-template-columns: minmax(252px, 328px);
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

  /* Set, so the guide lines can be placed by them. */
  .guides {
    --kirby-x-sidebar-menu-button-padding-inline: var(--kirby-spacing-xs);
    --kirby-x-sidebar-menu-button-icon-size: var(--kirby-icon-font-size-sm);
  }

  /* Inset on both sides, with a guide line centered under the icon above, instead of indented. */
  .guides [kirby-x-sidebar-menu-sub] {
    --kirby-x-sidebar-menu-sub-indent: 0px;
    --inset: calc(
      var(--kirby-x-sidebar-menu-button-padding-inline) +
        (var(--kirby-stroke-xs) + var(--kirby-x-sidebar-menu-button-icon-size)) / 2
    );

    margin-inline: var(--inset);
    padding-inline: var(--kirby-spacing-xxs) calc(var(--kirby-spacing-xxs) + var(--kirby-stroke-xs));
    border-inline-start: var(--kirby-stroke-xs) solid var(--kirby-color-border-base-silent);
  }
`;

const treeStyles = `
  .layout {
    display: grid;
    grid-template-columns: minmax(252px, 328px);
    height: 100dvh;
  }

  .tree {
    --kirby-x-sidebar-menu-sub-indent: var(--kirby-spacing-s);
    --kirby-x-sidebar-menu-button-min-height: var(--kirby-spacing-l);
    --kirby-x-sidebar-menu-button-padding-inline: var(--kirby-spacing-xxs);
    --kirby-x-sidebar-menu-button-icon-size: var(--kirby-icon-font-size-xs);
    --kirby-x-sidebar-menu-button-font-size: var(--kirby-font-size-s);
    --kirby-x-sidebar-menu-button-line-height: var(--kirby-line-height-s);
    --kirby-x-sidebar-menu-button-color: var(--kirby-color-content-base-quiet);

    /* The current file in the normal text color, on the hover background, rather than engaged. */
    --kirby-x-sidebar-menu-button-background-color-selected: var(--kirby-color-fill-base-hover);
    --kirby-x-sidebar-menu-button-color-selected: var(--kirby-color-content-base);
    --kirby-x-sidebar-menu-button-font-weight-selected: var(--kirby-font-weight-normal);

    display: flex;
    flex-direction: column;
    gap: var(--kirby-spacing-xxxxs);
    margin: 0;
    padding: var(--kirby-spacing-xs) var(--kirby-spacing-xxs);
    list-style: none;
  }

  .tree [kirby-x-sidebar-menu-sub] {
    position: relative;
    gap: var(--kirby-spacing-xxxxs);
    padding-block-start: var(--kirby-spacing-xxxxs);
  }

  /*
   * The guide line, centered under the folder icon above, which is indented one level less. Above the
   * highlighted items, as in a code editor.
   */
  .tree [kirby-x-sidebar-menu-sub]::before {
    content: '';
    position: absolute;
    z-index: 1;
    inset-block: 0;
    inset-inline-start: calc(
      var(--kirby-x-sidebar-menu-button-padding-inline) +
        (var(--kirby-x-sidebar-menu-sub-depth) - 1) * var(--kirby-x-sidebar-menu-sub-indent) +
        (var(--kirby-x-sidebar-menu-button-icon-size) + var(--kirby-stroke-xs)) / 2
    );
    border-inline-start: var(--kirby-stroke-xs) solid var(--kirby-color-border-base-silent);
    pointer-events: none;
  }

  .chevron {
    transition: rotate var(--kirby-transition-duration-quick);
  }

  [aria-expanded='true'] .chevron {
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
 * expands, wrap them in `<ng-template kirbyXSidebarMenuSubContent>`, as Investments does here.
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
 * a top-level item, e.g. to place guide lines. Guide Lines insets its submenus instead, with a guide
 * line next to them. File Tree keeps the indent, with guide lines of its own, and smaller items with
 * smaller text.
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

// The same menu, in the default style or another one.
const renderMenu = (style: 'default' | 'guides') => ({
  props: { funds },
  template: `
      <div class="layout">
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Main">
            <ul class="menu ${style}">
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
      </div>
    `,
  styles: [menuStyles],
});

/**
 * Accounts is open from the start, and has a submenu of its own. Investments renders its items once
 * it's first opened. Each level of submenus is indented inside the buttons, so its items are
 * highlighted across the whole width.
 */
export const Default: Story = {
  render: () => renderMenu('default'),
};

/**
 * The same menu, with its submenus inset on both sides instead of indented inside the buttons, and a
 * guide line under the middle of the icon of the item above, all with plain CSS on the submenus:
 *
 * ```css
 * .guides {
 *   --kirby-x-sidebar-menu-button-padding-inline: var(--kirby-spacing-xs);
 *   --kirby-x-sidebar-menu-button-icon-size: var(--kirby-icon-font-size-sm);
 * }
 *
 * .guides [kirby-x-sidebar-menu-sub] {
 *   --kirby-x-sidebar-menu-sub-indent: 0px;
 *   --inset: calc(
 *     var(--kirby-x-sidebar-menu-button-padding-inline) +
 *       (var(--kirby-stroke-xs) + var(--kirby-x-sidebar-menu-button-icon-size)) / 2
 *   );
 *
 *   margin-inline: var(--inset);
 *   padding-inline: var(--kirby-spacing-xxs) calc(var(--kirby-spacing-xxs) + var(--kirby-stroke-xs));
 *   border-inline-start: var(--kirby-stroke-xs) solid var(--kirby-color-border-base-silent);
 * }
 * ```
 *
 * The sizes of the buttons are set on the menu, so the guide lines can be placed by them.
 */
export const GuideLines: Story = {
  render: () => renderMenu('guides'),
};

type FileNode = { name: string; open?: boolean; children?: FileNode[] };

const files: FileNode[] = [
  {
    name: 'src',
    open: true,
    children: [
      {
        name: 'app',
        open: true,
        children: [
          { name: 'app.component.ts' },
          { name: 'app.routes.ts' },
          { name: 'pages', children: [{ name: 'home.page.ts' }, { name: 'settings.page.ts' }] },
        ],
      },
      { name: 'assets', children: [{ name: 'logo.svg' }] },
      { name: 'main.ts' },
    ],
  },
  { name: 'README.md' },
];

/**
 * A file tree, built from the same components, but styled with their custom properties and plain CSS:
 * - It's rendered from data by a recursive template. Clicking a file makes it the current one.
 * - Its items are smaller, with smaller text, and the same at every level.
 * - Each folder's chevron turns while it's expanded.
 * - Its items are highlighted across the whole width, as by default, but indented less, with a
 *   guide line under each folder's icon.
 * - Its items are greyed out. The current file is in the normal text color instead, on the same
 *   background as on hover, and not bold.
 */
export const FileTree: Story = {
  decorators: [moduleMetadata({ imports: [NgTemplateOutlet] })],
  render: () => ({
    props: { files, current: 'app.component.ts' },
    template: `
      <div class="layout">
        <kirby-x-sidebar aria-label="Sidebar">
          <nav aria-label="Files">
            <ng-template #fileNode let-node>
              <li kirby-x-sidebar-menu-item>
                @if (node.children) {
                  <button kirby-x-sidebar-menu-button type="button" kirbyXSidebarMenuSubTrigger>
                    <kirby-icon name="arrow-more" class="chevron"></kirby-icon>
                    {{ node.name }}
                  </button>
                  <ul kirby-x-sidebar-menu-sub [open]="!!node.open">
                    @for (child of node.children; track child.name) {
                      <ng-container *ngTemplateOutlet="fileNode; context: { $implicit: child }" />
                    }
                  </ul>
                } @else {
                  <a
                    kirby-x-sidebar-menu-button
                    href="#"
                    [isActive]="current === node.name"
                    (click)="$event.preventDefault(); current = node.name"
                  >
                    <kirby-icon name="document"></kirby-icon>
                    {{ node.name }}
                  </a>
                }
              </li>
            </ng-template>

            <ul class="tree">
              @for (node of files; track node.name) {
                <ng-container *ngTemplateOutlet="fileNode; context: { $implicit: node }" />
              }
            </ul>
          </nav>
        </kirby-x-sidebar>
      </div>
    `,
    styles: [treeStyles],
  }),
};

// Five levels: four levels of submenus, with links in the last.
const levelSizes = [5, 4, 4, 3, 4];

function generateItems(prefix = '', level = 0): SidebarMenuItem[] {
  return Array.from({ length: levelSizes[level] }, (_, index) => {
    const id = `${prefix}${index + 1}`;
    const title = `Item ${id}`;
    if (level === levelSizes.length - 1) return { type: 'action', id, title };

    const icon = level === 0 ? 'accounts' : undefined;
    return { type: 'submenu', id, title, icon, children: generateItems(`${id}.`, level + 1) };
  });
}

const largeMenu = generateItems();

/**
 * `kirby-x-sidebar-menu` with about 1,300 items, nested five levels deep, for checking how a large
 * menu performs. It only renders the items of a submenu once it's first expanded.
 */
export const LargeMenu: Story = {
  tags: ['!autodocs', 'dev'],
  decorators: [
    applicationConfig({ providers: [provideRouter([])] }),
    moduleMetadata({ imports: [SidebarMenuComponent] }),
  ],
  render: () => ({
    props: { largeMenu },
    template: `
      <div class="layout">
        <kirby-x-sidebar aria-label="Sidebar">
          <kirby-x-sidebar-menu [menuItems]="largeMenu"></kirby-x-sidebar-menu>
        </kirby-x-sidebar>
      </div>
    `,
    styles: [menuStyles],
  }),
};
