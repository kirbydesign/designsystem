import { BreakpointObserver } from '@angular/cdk/layout';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { SidebarMenuItem } from '../../models';
import { SidebarComponent } from '../sidebar';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarMenuComponent } from './sidebar-menu.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

const menuItems: SidebarMenuItem[] = [
  { type: 'router-link', id: 'home', title: 'Home', icon: 'home', route: '/home' },
  { type: 'external-link', id: 'docs', title: 'Docs', url: 'https://example.com' },
  {
    type: 'submenu',
    id: 'accounts',
    title: 'Accounts',
    icon: 'accounts',
    children: [{ type: 'router-link', id: 'savings', title: 'Savings', route: '/savings' }],
  },
];

describe('SidebarMenuComponent', () => {
  let spectator: SpectatorHost<
    SidebarMenuComponent,
    { items: SidebarMenuItem[]; expanded?: Set<string> }
  >;

  const createHost = createHostFactory({
    component: SidebarMenuComponent,
    imports: [SidebarComponent, SidebarContainerComponent],
    providers: [
      provideRouter([]),
      provideNoopAnimations(),
      // On desktop, so the sidebar can collapse to icons.
      {
        provide: BreakpointObserver,
        useValue: { observe: () => of({ matches: true, breakpoints: {} }) },
      },
    ],
  });

  const button = (id: string) => spectator.query(`#item${id}`) as HTMLElement;

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the menu uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  describe('on its own', () => {
    beforeEach(() => {
      spectator = createHost(
        '<kirby-x-sidebar-menu [menuItems]="items" selectedItem="home"></kirby-x-sidebar-menu>',
        { hostProps: { items: menuItems } }
      );
    });

    it('renders the items as menu buttons, with their icons before the text', () => {
      const home = button('home');

      expect(home).toHaveAttribute('kirby-x-sidebar-menu-button');
      expect(home.querySelector('.start kirby-icon')).toExist();
      expect(home.querySelector('.label')).toHaveExactTrimmedText('Home');
    });

    it('puts each menu button in a sidebar menu item', () => {
      spectator.click(button('accounts'));

      for (const id of ['home', 'docs', 'accounts', 'savings']) {
        expect(button(id).closest('li')).toHaveAttribute('kirby-x-sidebar-menu-item');
      }
    });

    it('marks the selected item as the current page', () => {
      expect(button('home')).toHaveAttribute('aria-current', 'page');
      expect(button('docs')).not.toHaveAttribute('aria-current');
    });

    it('puts the external link icon at the end', () => {
      expect(button('docs').querySelector('.end kirby-icon')).toExist();
      expect(button('docs').querySelector('.start kirby-icon')).not.toExist();
    });

    it('expands a submenu, whose items are a size smaller', () => {
      expect(button('accounts')).toHaveAttribute('aria-expanded', 'false');
      expect(button('accounts').querySelector('.end .disclosure')).not.toHaveClass('rotate');

      spectator.click(button('accounts'));

      expect(button('accounts')).toHaveAttribute('aria-expanded', 'true');
      expect(button('accounts').querySelector('.end .disclosure')).toHaveClass('rotate');
      expect(button('savings').closest('ul')).toHaveClass('md');
    });

    it('only renders the items of a submenu once it expands, and keeps them', () => {
      expect(button('savings')).toBeNull();

      spectator.click(button('accounts'));
      spectator.click(button('accounts'));

      expect(button('savings')).toExist();
      expect(button('savings').closest('ul')).toHaveAttribute('hidden');
    });

    it('reports a submenu expanding and collapsing', () => {
      const expandedItems: string[][] = [];
      spectator.output('expandedItemsChange').subscribe((items) => expandedItems.push([...items]));

      spectator.click(button('accounts'));
      spectator.click(button('accounts'));

      expect(expandedItems).toEqual([['accounts'], []]);
    });
  });

  it('makes each level of submenus smaller, down to the third', () => {
    const nested = (id: string, children: SidebarMenuItem[]): SidebarMenuItem => ({
      type: 'submenu',
      id,
      title: id,
      children,
    });
    const items = [
      nested('one', [
        nested('two', [
          nested('three', [nested('four', [{ type: 'action', id: 'leaf', title: 'Leaf' }])]),
        ]),
      ]),
    ];
    spectator = createHost(
      `<kirby-x-sidebar-menu [menuItems]="items" [expandedItems]="expanded"></kirby-x-sidebar-menu>`,
      { hostProps: { items, expanded: new Set(['one', 'two', 'three', 'four']) } }
    );

    const levels = ['two', 'three', 'four', 'leaf'].map(
      (id) => button(id).closest('ul')?.className
    );

    expect(levels.map((className) => className?.match(/\b(md|sm|xs)\b/)?.[0])).toEqual([
      'md',
      'sm',
      'xs',
      'xs',
    ]);
  });

  it('shows the titles of its items as tooltips in a sidebar collapsed to icons', () => {
    spectator = createHost(
      `
        <kirby-x-sidebar-container>
          <kirby-x-sidebar collapsible="icon" [open]="false">
            <kirby-x-sidebar-menu [menuItems]="items"></kirby-x-sidebar-menu>
          </kirby-x-sidebar>
        </kirby-x-sidebar-container>
      `,
      { hostProps: { items: menuItems } }
    );

    expect(button('home')).toHaveAttribute('title', 'Home');
    expect(button('accounts')).toHaveAttribute('title', 'Accounts');
  });
});
