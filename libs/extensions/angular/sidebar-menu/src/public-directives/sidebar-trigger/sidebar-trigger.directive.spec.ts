import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { SidebarComponent } from '../../public-components/sidebar';
import { SidebarContainerComponent } from '../../public-components/sidebar-container';
import { SidebarTriggerDirective } from './sidebar-trigger.directive';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

const breakpointObserver = (isMobile: boolean) => ({
  provide: BreakpointObserver,
  useValue: { observe: () => of({ matches: !isMobile, breakpoints: {} }) },
});

describe('SidebarTriggerDirective', () => {
  let spectator: SpectatorHost<unknown>;

  const createHost = createHostFactory({
    component: SidebarContainerComponent,
    imports: [SidebarComponent, SidebarTriggerDirective],
    providers: [breakpointObserver(false)],
  });

  const sidebars = () => spectator.queryAll(SidebarComponent);

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  describe('with a single sidebar in the container', () => {
    beforeEach(() => {
      spectator = createHost(`
        <kirby-x-sidebar-container>
          <kirby-x-sidebar collapsible="offcanvas"></kirby-x-sidebar>
          <button kirbyXSidebarTrigger>Toggle</button>
        </kirby-x-sidebar-container>
      `);
    });

    it('toggles the sidebar without an explicit target', () => {
      spectator.click('button');

      expect(sidebars()[0].open()).toBe(false);
      expect(spectator.query('kirby-x-sidebar')).toHaveAttribute('data-state', 'hidden');
    });

    it('reflects the expanded state in aria-expanded', () => {
      expect(spectator.query('button')).toHaveAttribute('aria-expanded', 'true');

      spectator.click('button');

      expect(spectator.query('button')).toHaveAttribute('aria-expanded', 'false');
    });

    it('points aria-controls at the sidebar', () => {
      const sidebarId = spectator.query('kirby-x-sidebar')?.id;

      expect(sidebarId).toBeTruthy();
      expect(spectator.query('button')).toHaveAttribute('aria-controls', sidebarId);
    });
  });

  describe('with an explicit target', () => {
    // Outside the container, e.g. in a page header.
    beforeEach(() => {
      spectator = createHost(`
        <kirby-x-sidebar-container>
          <kirby-x-sidebar #sidebar collapsible="offcanvas"></kirby-x-sidebar>
        </kirby-x-sidebar-container>
        <button [kirbyXSidebarTrigger]="sidebar">Toggle</button>
      `);
    });

    it('toggles the targeted sidebar', () => {
      const button = spectator.query('button', { root: true }) as HTMLButtonElement;

      spectator.click(button);

      expect(sidebars()[0].open()).toBe(false);
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('on mobile', () => {
    beforeEach(() => {
      spectator = createHost(
        `
          <kirby-x-sidebar-container>
            <kirby-x-sidebar collapsible="icon"></kirby-x-sidebar>
            <button kirbyXSidebarTrigger>Toggle</button>
          </kirby-x-sidebar-container>
        `,
        { providers: [breakpointObserver(true)] }
      );
    });

    it('starts hidden as an overlay', () => {
      const host = spectator.query('kirby-x-sidebar');

      expect(host).toHaveAttribute('data-state', 'hidden');
      expect(host).toHaveAttribute('data-overlay');
    });

    it('toggles the mobile open state, leaving the desktop state untouched', () => {
      spectator.click('button');

      expect(sidebars()[0].openMobile()).toBe(true);
      expect(sidebars()[0].open()).toBe(true);
      expect(spectator.query('button')).toHaveAttribute('aria-expanded', 'true');
    });

    it('collapses again when the backdrop is clicked', () => {
      spectator.click('button');
      spectator.click('.backdrop');

      expect(sidebars()[0].openMobile()).toBe(false);
      expect(spectator.query('kirby-x-sidebar')).toHaveAttribute('data-state', 'hidden');
    });
  });
});
