import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarTriggerDirective } from '../../public-directives/sidebar-trigger';
import { SidebarComponent } from './sidebar.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

describe('SidebarComponent', () => {
  let spectator: SpectatorHost<SidebarComponent, unknown>;

  const createHost = createHostFactory({
    component: SidebarComponent,
    imports: [SidebarContainerComponent, SidebarTriggerDirective],
  });

  // Attached to the application like in an app, so host bindings stay up to date.
  const create = (template: string) => {
    const host = createHost(template);
    host.fixture.autoDetectChanges();
    return host;
  };

  const template = `
    <kirby-x-sidebar-container>
      <kirby-x-sidebar id="navigation" aria-label="Navigation" collapsible="offcanvas">
        <a href="#">Link</a>
      </kirby-x-sidebar>
      <button kirbyXSidebarTrigger>Toggle</button>
    </kirby-x-sidebar-container>
  `;

  const sidebar = () => spectator.component;
  const element = () => spectator.queryHost('kirby-x-sidebar') as HTMLElement;
  const trigger = () => spectator.queryHost('button') as HTMLButtonElement;
  // Read from the DOM, so it also checks what the styles see.
  const state = () => element().getAttribute('data-state');

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  describe('outside a container', () => {
    it('is a complementary landmark with its content inside', () => {
      spectator = create('<kirby-x-sidebar><a href="#">Link</a></kirby-x-sidebar>');

      expect(element()).toHaveAttribute('role', 'complementary');
      expect(spectator.queryHost('kirby-x-sidebar a')).toExist();
      // The sidebar is the only landmark, so none is nested inside it.
      expect(spectator.queryHost('kirby-x-sidebar aside')).not.toExist();
    });

    it('never collapses, so none of the styles for collapsing apply', () => {
      spectator = create(`
        <kirby-x-sidebar #sidebar collapsible="icon"></kirby-x-sidebar>
        <button [kirbyXSidebarTrigger]="sidebar">Toggle</button>
      `);

      spectator.click(trigger());

      expect(sidebar().open()).toBe(false);
      expect(sidebar().state()).toBe('expanded');
      expect(element()).not.toHaveAttribute('data-state');
      expect(element()).not.toHaveAttribute('inert');
    });

    it('keeps an id set on it', () => {
      spectator = create('<kirby-x-sidebar id="navigation"></kirby-x-sidebar>');

      expect(element()).toHaveAttribute('id', 'navigation');
    });
  });

  it('keeps its own id, so triggers can point at it', () => {
    spectator = create(template);

    expect(element()).toHaveAttribute('id', 'navigation');
    expect(trigger()).toHaveAttribute('aria-controls', 'navigation');
  });

  it('collapses offcanvas out of view, where it cannot be reached', () => {
    spectator = create(template);

    spectator.click(trigger());

    expect(state()).toBe('hidden');
    expect(element()).toHaveAttribute('inert');
  });

  describe('collapsible to icons', () => {
    const iconTemplate = `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar collapsible="icon">
          <a href="#">Link</a>
        </kirby-x-sidebar>
        <button kirbyXSidebarTrigger>Toggle</button>
      </kirby-x-sidebar-container>
    `;

    it('collapses to its icon rail, which stays reachable', () => {
      spectator = create(iconTemplate);

      spectator.click(trigger());

      expect(state()).toBe('icon');
      expect(element()).not.toHaveAttribute('inert');
    });
  });

  it('stays expanded when not collapsible, even when closed', () => {
    spectator = create(`
      <kirby-x-sidebar-container>
        <kirby-x-sidebar [open]="false"></kirby-x-sidebar>
        <button kirbyXSidebarTrigger>Toggle</button>
      </kirby-x-sidebar-container>
    `);

    expect(state()).toBe('expanded');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  it('allows only one sidebar per container', () => {
    expect(() =>
      create(`
        <kirby-x-sidebar-container>
          <kirby-x-sidebar></kirby-x-sidebar>
          <kirby-x-sidebar></kirby-x-sidebar>
        </kirby-x-sidebar-container>
      `)
    ).toThrow(/Only one kirby-x-sidebar per container/);
  });
});
