import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { of } from 'rxjs';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarContentComponent } from '../sidebar-content';
import { SidebarTriggerDirective } from '../../directives/sidebar-trigger';
import { SidebarComponent } from './sidebar.component';

const breakpointObserver = (isMobile: boolean) => ({
  provide: BreakpointObserver,
  useValue: { observe: () => of({ matches: !isMobile, breakpoints: {} }) },
});

describe('SidebarComponent', () => {
  let spectator: SpectatorHost<SidebarContainerComponent, unknown>;

  const createHost = createHostFactory({
    component: SidebarContainerComponent,
    imports: [SidebarComponent, SidebarContentComponent, SidebarTriggerDirective],
  });

  // Attached to the application like in an app, so after-render hooks see up-to-date host bindings.
  const create = (template: string, { mobile }: { mobile: boolean }) => {
    const host = createHost(template, { providers: [breakpointObserver(mobile)] });
    host.fixture.autoDetectChanges();
    return host;
  };

  const template = `
    <kirby-x-sidebar-container>
      <aside kirby-x-sidebar id="navigation" aria-label="Navigation" collapsible="offcanvas">
        <a href="#">Link</a>
      </aside>
      <button kirbyXSidebarTrigger>Toggle</button>
    </kirby-x-sidebar-container>
  `;

  const sidebar = () => spectator.query(SidebarComponent) as SidebarComponent;
  const element = () => spectator.query('[kirby-x-sidebar]') as HTMLElement;
  const trigger = () => spectator.query('button') as HTMLButtonElement;

  const openWithTrigger = async () => {
    spectator.click(trigger());
    await spectator.fixture.whenStable();
  };

  afterEach(() => {
    document.documentElement.style.overflow = '';
  });

  it('keeps its own id, so triggers can point at it', () => {
    spectator = create(template, { mobile: false });

    expect(element()).toHaveAttribute('id', 'navigation');
    expect(trigger()).toHaveAttribute('aria-controls', 'navigation');
  });

  describe('collapsible to icons', () => {
    const iconTemplate = `
      <kirby-x-sidebar-container>
        <aside kirby-x-sidebar collapsible="icon">
          <kirby-x-sidebar-content><a href="#">Link</a></kirby-x-sidebar-content>
        </aside>
        <button kirbyXSidebarTrigger>Toggle</button>
      </kirby-x-sidebar-container>
    `;
    const content = () => spectator.query('kirby-x-sidebar-content');

    it('hides the content when collapsed', () => {
      spectator = create(iconTemplate, { mobile: false });
      expect(content()).not.toHaveClass('collapsed-to-icons');

      spectator.click(trigger());

      expect(sidebar().collapsedToIcons()).toBe(true);
      expect(content()).toHaveClass('collapsed-to-icons');
    });

    it('does not hide the content on mobile, where it collapses offcanvas instead', async () => {
      spectator = create(iconTemplate, { mobile: true });

      await openWithTrigger();
      spectator.click('.backdrop');

      expect(sidebar().collapsedToIcons()).toBe(false);
      expect(content()).not.toHaveClass('collapsed-to-icons');
    });
  });

  describe('on desktop', () => {
    beforeEach(() => {
      spectator = create(template, { mobile: false });
    });

    it('is not a dialog', () => {
      expect(element()).not.toHaveAttribute('role');
      expect(element()).not.toHaveAttribute('aria-modal');
    });

    it('does not close on Escape', () => {
      spectator.dispatchKeyboardEvent(element(), 'keydown', 'Escape');

      expect(sidebar().open()).toBe(true);
    });
  });

  describe('on mobile', () => {
    beforeEach(() => {
      spectator = create(template, { mobile: true });
    });

    it('is a modal dialog while open', async () => {
      expect(element()).not.toHaveAttribute('role');

      await openWithTrigger();

      expect(element()).toHaveAttribute('role', 'dialog');
      expect(element()).toHaveAttribute('aria-modal', 'true');
    });

    it('moves focus into the sidebar when opened', async () => {
      await openWithTrigger();

      expect(element().contains(document.activeElement)).toBe(true);
    });

    it('locks page scroll while open', async () => {
      await openWithTrigger();
      expect(document.documentElement.style.overflow).toBe('hidden');

      spectator.click('.backdrop');
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('unlocks page scroll when destroyed while open', async () => {
      await openWithTrigger();

      spectator.fixture.destroy();

      expect(document.documentElement.style.overflow).toBe('');
    });

    it('closes on Escape', async () => {
      await openWithTrigger();

      spectator.dispatchKeyboardEvent(element(), 'keydown', 'Escape');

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

      element().dispatchEvent(event);

      expect(sidebar().openMobile()).toBe(true);
    });

    it('returns focus to the trigger when closed', async () => {
      await openWithTrigger();

      spectator.dispatchKeyboardEvent(element(), 'keydown', 'Escape');

      expect(document.activeElement).toBe(trigger());
    });
  });

  describe('with several overlays on mobile', () => {
    beforeEach(() => {
      spectator = create(
        `
          <kirby-x-sidebar-container>
            <aside kirby-x-sidebar #first collapsible="offcanvas"></aside>
            <aside kirby-x-sidebar #second collapsible="offcanvas"></aside>
            <button id="first" [kirbyXSidebarTrigger]="first">Toggle first</button>
            <button id="second" [kirbyXSidebarTrigger]="second">Toggle second</button>
          </kirby-x-sidebar-container>
        `,
        { mobile: true }
      );
    });

    it('keeps page scroll locked until all of them are closed', async () => {
      spectator.click('#first');
      spectator.click('#second');
      await spectator.fixture.whenStable();
      const [first, second] = spectator.queryAll('[kirby-x-sidebar]') as HTMLElement[];

      spectator.dispatchKeyboardEvent(first, 'keydown', 'Escape');
      expect(document.documentElement.style.overflow).toBe('hidden');

      spectator.dispatchKeyboardEvent(second, 'keydown', 'Escape');
      expect(document.documentElement.style.overflow).toBe('');
    });
  });
});
