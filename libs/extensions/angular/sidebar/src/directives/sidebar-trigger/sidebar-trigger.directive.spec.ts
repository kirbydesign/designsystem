import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { SidebarComponent } from '../../components/sidebar';
import { SidebarContainerComponent } from '../../components/sidebar-container';
import { SidebarTriggerDirective } from './sidebar-trigger.directive';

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
      expect(spectator.query('kirby-x-sidebar')).toHaveAttribute('data-state', 'collapsed');
    });

    it('reflects the expanded state in aria-expanded', () => {
      expect(spectator.query('button')).toHaveAttribute('aria-expanded', 'true');

      spectator.click('button');

      expect(spectator.query('button')).toHaveAttribute('aria-expanded', 'false');
    });

    it('points aria-controls at the sidebar panel', () => {
      const panelId = spectator.query('aside.panel')?.id;

      expect(panelId).toBeTruthy();
      expect(spectator.query('button')).toHaveAttribute('aria-controls', panelId);
    });
  });

  describe('with multiple sidebars in the container', () => {
    beforeEach(() => {
      spectator = createHost(`
        <kirby-x-sidebar-container>
          <kirby-x-sidebar collapsible="offcanvas"></kirby-x-sidebar>
          <kirby-x-sidebar #second collapsible="offcanvas"></kirby-x-sidebar>
          <button [kirbyXSidebarTrigger]="second">Toggle</button>
        </kirby-x-sidebar-container>
      `);
    });

    it('toggles only the targeted sidebar', () => {
      spectator.click('button');

      expect(sidebars()[0].open()).toBe(true);
      expect(sidebars()[1].open()).toBe(false);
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

    it('starts collapsed offcanvas as an overlay', () => {
      const host = spectator.query('kirby-x-sidebar');

      expect(host).toHaveAttribute('data-collapsible', 'offcanvas');
      expect(host).toHaveAttribute('data-state', 'collapsed');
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
      expect(spectator.query('kirby-x-sidebar')).toHaveAttribute('data-state', 'collapsed');
    });
  });
});
