import { NgTemplateOutlet } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Provider } from '@angular/core';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { provideSidebarConfig } from '../../providers';
import { SidebarMenuSubContentDirective } from '../../public-directives/sidebar-menu-sub-content';
import { SidebarMenuSubTriggerDirective } from '../../public-directives/sidebar-menu-sub-trigger';
import { SidebarComponent } from '../sidebar';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarMenuButtonComponent } from '../sidebar-menu-button';
import { SidebarMenuItemComponent } from '../sidebar-menu-item';
import { SidebarMenuSubComponent } from './sidebar-menu-sub.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

type TreeNode = { id: string; children: TreeNode[] };

type HostProps = {
  open: boolean;
  sidebarOpen: boolean;
  tree: TreeNode;
};

const submenu = `
  <ul>
    <li kirby-x-sidebar-menu-item>
      <button kirby-x-sidebar-menu-button kirbyXSidebarMenuSubTrigger id="accounts">
        Accounts
      </button>
      <ul kirby-x-sidebar-menu-sub [(open)]="open">
        <li kirby-x-sidebar-menu-item>
          <a kirby-x-sidebar-menu-button href="#" id="savings">Savings</a>
        </li>
      </ul>
    </li>
  </ul>
`;

describe('SidebarMenuSubComponent', () => {
  let spectator: SpectatorHost<SidebarMenuSubComponent, Partial<HostProps>>;

  const createHost = createHostFactory({
    component: SidebarMenuSubComponent,
    imports: [
      NgTemplateOutlet,
      SidebarComponent,
      SidebarContainerComponent,
      SidebarMenuButtonComponent,
      SidebarMenuItemComponent,
      SidebarMenuSubContentDirective,
      SidebarMenuSubTriggerDirective,
    ],
    providers: [
      // On desktop, so the sidebar can collapse to icons.
      {
        provide: BreakpointObserver,
        useValue: { observe: () => of({ matches: true, breakpoints: {} }) },
      },
    ],
  });

  const query = (selector: string) => spectator.query(selector, { root: true }) as HTMLElement;
  const trigger = () => query('#accounts');
  const sub = (selector = '[kirby-x-sidebar-menu-sub]') => query(selector);
  const depthOf = (selector: string) =>
    sub(selector).style.getPropertyValue('--kirby-x-sidebar-menu-sub-depth');

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  describe('in a menu item', () => {
    beforeEach(() => {
      spectator = createHost(submenu, {
        hostProps: { open: false },
      });
    });

    it('is hidden and inert while closed', () => {
      expect(sub()).toHaveAttribute('hidden');
      expect(sub()).toHaveAttribute('inert');
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    });

    it('points the aria-controls of its trigger at itself', () => {
      expect(sub().id).toMatch(/^kirby-x-sidebar-menu-sub/);
      expect(trigger()).toHaveAttribute('aria-controls', sub().id);
    });

    it('opens when its trigger is clicked, which two-way binds', () => {
      spectator.click(trigger());

      expect(spectator.hostComponent.open).toBe(true);
      expect(sub()).not.toHaveAttribute('hidden');
      expect(sub()).not.toHaveAttribute('inert');
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    });

    it('closes again when its trigger is clicked once more', () => {
      spectator.click(trigger());
      spectator.click(trigger());

      expect(spectator.hostComponent.open).toBe(false);
      expect(sub()).toHaveAttribute('hidden');
    });

    it('opens when open is set', () => {
      spectator.setHostInput({ open: true });

      expect(sub()).not.toHaveAttribute('hidden');
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    });

    it('leaves showing its state to the content of the trigger', () => {
      expect(trigger().querySelector('kirby-icon')).toBeNull();
    });
  });

  it('exports the trigger, so a template can follow its state', () => {
    spectator = createHost(`
      <ul>
        <li kirby-x-sidebar-menu-item>
          <button kirbyXSidebarMenuSubTrigger #trigger="kirbyXSidebarMenuSubTrigger" id="accounts">
            {{ trigger.expanded() ? 'Collapse' : 'Expand' }}
          </button>
          <ul kirby-x-sidebar-menu-sub></ul>
        </li>
      </ul>
    `);

    expect(trigger()).toHaveExactTrimmedText('Expand');

    spectator.click(trigger());

    expect(trigger()).toHaveExactTrimmedText('Collapse');
  });

  it('sets how deeply it is nested', () => {
    spectator = createHost(`
      <ul>
        <li kirby-x-sidebar-menu-item>
          <ul kirby-x-sidebar-menu-sub id="outer" [open]="true">
            <li kirby-x-sidebar-menu-item>
              <ul kirby-x-sidebar-menu-sub id="inner" [open]="true"></ul>
            </li>
          </ul>
        </li>
      </ul>
    `);

    expect(depthOf('#outer')).toBe('1');
    expect(depthOf('#inner')).toBe('2');
  });

  it('sets how deeply it is nested in a tree rendered by a recursive template', () => {
    spectator = createHost(
      `
        <ng-template #treeNode let-node>
          <li kirby-x-sidebar-menu-item>
            <ul kirby-x-sidebar-menu-sub [id]="node.id" [open]="true">
              @for (child of node.children; track child.id) {
                <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: child }" />
              }
            </ul>
          </li>
        </ng-template>
        <ul>
          <li kirby-x-sidebar-menu-item>
            <ul kirby-x-sidebar-menu-sub id="root" [open]="true">
              <ng-container *ngTemplateOutlet="treeNode; context: { $implicit: tree }" />
            </ul>
          </li>
        </ul>
      `,
      {
        hostProps: {
          tree: { id: 'one', children: [{ id: 'two', children: [{ id: 'three', children: [] }] }] },
        },
      }
    );

    expect(depthOf('#root')).toBe('1');
    expect(depthOf('#one')).toBe('2');
    expect(depthOf('#two')).toBe('3');
    expect(depthOf('#three')).toBe('4');
  });

  it('only renders lazy content once it first opens, and keeps it', () => {
    spectator = createHost(
      `
        <ul>
          <li kirby-x-sidebar-menu-item>
            <button kirbyXSidebarMenuSubTrigger id="accounts">Accounts</button>
            <ul kirby-x-sidebar-menu-sub>
              <ng-template kirbyXSidebarMenuSubContent>
                <li kirby-x-sidebar-menu-item id="savings">Savings</li>
              </ng-template>
            </ul>
          </li>
        </ul>
      `
    );

    expect(query('#savings')).toBeNull();

    spectator.click(trigger());
    expect(query('#savings')).toExist();

    spectator.click(trigger());
    expect(query('#savings')).toExist();
    expect(sub()).toHaveAttribute('hidden');
  });

  it('is toggled by a trigger it is passed to', () => {
    spectator = createHost(`
      <button [kirbyXSidebarMenuSubTrigger]="accounts" id="accounts">Accounts</button>
      <ul kirby-x-sidebar-menu-sub #accounts></ul>
    `);

    spectator.click(trigger());

    expect(sub()).not.toHaveAttribute('hidden');
    expect(trigger()).toHaveAttribute('aria-controls', sub().id);
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  describe('in a sidebar collapsed to icons', () => {
    const createInRail = (props: Partial<HostProps>, providers: Provider[] = []) =>
      createHost<Partial<HostProps>>(
        `
          <kirby-x-sidebar-container>
            <kirby-x-sidebar collapsible="icon" [(open)]="sidebarOpen">${submenu}</kirby-x-sidebar>
          </kirby-x-sidebar-container>
        `,
        { hostProps: { sidebarOpen: false, open: false, ...props }, providers }
      );

    it('is collapsed while open, and expands with the sidebar', () => {
      spectator = createInRail({ open: true });

      expect(sub()).toHaveAttribute('hidden');
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');

      spectator.setHostInput({ sidebarOpen: true });

      expect(sub()).not.toHaveAttribute('hidden');
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    });

    it('opens the sidebar and itself when its trigger is clicked', () => {
      spectator = createInRail({});

      spectator.click(trigger());

      expect(spectator.hostComponent.sidebarOpen).toBe(true);
      expect(spectator.hostComponent.open).toBe(true);
      expect(sub()).not.toHaveAttribute('hidden');
    });

    it('leaves it all to something else with the trigger rail behavior none', () => {
      spectator = createInRail(
        {},
        provideSidebarConfig({ menuSub: { triggerRailBehavior: 'none' } })
      );

      expect(trigger()).not.toHaveAttribute('aria-expanded');
      expect(trigger()).not.toHaveAttribute('aria-controls');

      spectator.click(trigger());

      expect(spectator.hostComponent.sidebarOpen).toBe(false);
      expect(spectator.hostComponent.open).toBe(false);
    });
  });
});
