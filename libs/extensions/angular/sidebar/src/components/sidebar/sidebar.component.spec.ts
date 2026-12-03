import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarTriggerDirective } from '../../directives/sidebar-trigger';
import { SidebarComponent } from './sidebar.component';

const breakpointObserver = (isMobile: boolean) => ({
  provide: BreakpointObserver,
  useValue: { observe: () => of({ matches: !isMobile, breakpoints: {} }) },
});

describe('SidebarComponent', () => {
  let spectator: SpectatorHost<SidebarContainerComponent>;

  const createHost = createHostFactory({
    component: SidebarContainerComponent,
    imports: [SidebarComponent, SidebarTriggerDirective],
  });

  const template = `
    <kirby-x-sidebar-container>
      <kirby-x-sidebar aria-label="Navigation" collapsible="offcanvas">
        <a href="#">Link</a>
      </kirby-x-sidebar>
      <button kirbyXSidebarTrigger>Toggle</button>
    </kirby-x-sidebar-container>
  `;

  const sidebar = () => spectator.query(SidebarComponent) as SidebarComponent;
  const panel = () => spectator.query('aside.panel') as HTMLElement;
  const trigger = () => spectator.query('button') as HTMLButtonElement;

  const openWithTrigger = async () => {
    spectator.click(trigger());
    await spectator.fixture.whenStable();
  };

  afterEach(() => {
    document.documentElement.style.overflow = '';
  });

  it('forwards aria-label from the host to the panel', () => {
    spectator = createHost(template, { providers: [breakpointObserver(false)] });

    expect(spectator.query('kirby-x-sidebar')).not.toHaveAttribute('aria-label');
    expect(panel()).toHaveAttribute('aria-label', 'Navigation');
  });

  describe('on desktop', () => {
    beforeEach(() => {
      spectator = createHost(template, { providers: [breakpointObserver(false)] });
    });

    it('is not a dialog', () => {
      expect(panel()).not.toHaveAttribute('role');
      expect(panel()).not.toHaveAttribute('aria-modal');
    });

    it('does not close on Escape', () => {
      spectator.dispatchKeyboardEvent(panel(), 'keydown', 'Escape');

      expect(sidebar().open()).toBe(true);
    });
  });

  describe('on mobile', () => {
    beforeEach(() => {
      spectator = createHost(template, { providers: [breakpointObserver(true)] });
    });

    it('is a modal dialog while open', async () => {
      expect(panel()).not.toHaveAttribute('role');

      await openWithTrigger();

      expect(panel()).toHaveAttribute('role', 'dialog');
      expect(panel()).toHaveAttribute('aria-modal', 'true');
    });

    it('moves focus into the panel when opened', async () => {
      await openWithTrigger();

      expect(panel().contains(document.activeElement)).toBe(true);
    });

    it('locks page scroll while open', async () => {
      await openWithTrigger();
      expect(document.documentElement.style.overflow).toBe('hidden');

      spectator.click('.backdrop');
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('closes on Escape', async () => {
      await openWithTrigger();

      spectator.dispatchKeyboardEvent(panel(), 'keydown', 'Escape');

      expect(sidebar().openMobile()).toBe(false);
    });

    it('ignores Escape already handled by content inside the sidebar', async () => {
      await openWithTrigger();
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      event.preventDefault();

      panel().dispatchEvent(event);

      expect(sidebar().openMobile()).toBe(true);
    });

    it('returns focus to the trigger when closed', async () => {
      await openWithTrigger();

      spectator.dispatchKeyboardEvent(panel(), 'keydown', 'Escape');

      expect(document.activeElement).toBe(trigger());
    });
  });
});
