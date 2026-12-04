import { Provider } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { DesignTokenHelper } from '@kirbydesign/designsystem/helpers';
import { of } from 'rxjs';
import { provideSidebarConfig } from '../../providers';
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
  // Read from the DOM, so it also checks what the styles see.
  const state = () => element().getAttribute('data-state');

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

  describe('mobile breakpoint', () => {
    const observe = jest.fn(() => of({ matches: true, breakpoints: {} }));
    const createWith = (providers: Provider[]) =>
      createHost(
        '<kirby-x-sidebar-container><aside kirby-x-sidebar></aside></kirby-x-sidebar-container>',
        { providers: [{ provide: BreakpointObserver, useValue: { observe } }, ...providers] }
      );

    beforeEach(() => observe.mockClear());

    it("defaults to Kirby's medium breakpoint", () => {
      createWith([]);

      expect(observe).toHaveBeenCalledWith(`(min-width: ${DesignTokenHelper.breakpoints.medium})`);
    });

    it('can be configured', () => {
      createWith([provideSidebarConfig({ mobileBreakpoint: '1100px' })]);

      expect(observe).toHaveBeenCalledWith('(min-width: 1100px)');
    });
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

    it('collapses to its icon rail, which stays reachable', () => {
      spectator = create(iconTemplate, { mobile: false });

      spectator.click(trigger());

      expect(state()).toBe('icon');
      expect(element()).not.toHaveAttribute('inert');
    });

    it('collapses offcanvas on mobile instead', async () => {
      spectator = create(iconTemplate, { mobile: true });

      await openWithTrigger();
      spectator.click('.backdrop');

      expect(state()).toBe('hidden');
      expect(element()).toHaveAttribute('inert');
    });
  });

  it('stays expanded when not collapsible, even when closed', () => {
    spectator = create(
      `
        <kirby-x-sidebar-container>
          <aside kirby-x-sidebar [open]="false"></aside>
          <button kirbyXSidebarTrigger>Toggle</button>
        </kirby-x-sidebar-container>
      `,
      { mobile: false }
    );

    expect(state()).toBe('expanded');
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
  });

  describe('expanding on hover', () => {
    const hoverTemplate = `
      <kirby-x-sidebar-container>
        <aside kirby-x-sidebar collapsible="icon" expandOnHover [open]="false">
          <button id="inside">Inside</button>
        </aside>
        <button id="outside" kirbyXSidebarTrigger>Toggle</button>
      </kirby-x-sidebar-container>
    `;

    // jsdom has no PointerEvent, so fake one with what the sidebar reads.
    const pointer = (type: 'pointerenter' | 'pointerleave', pointerType = 'mouse') => {
      element().dispatchEvent(Object.assign(new MouseEvent(type), { pointerType }));
      spectator.detectChanges();
    };
    const wait = (ms: number) => {
      jest.advanceTimersByTime(ms);
      spectator.detectChanges();
    };

    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    describe('on desktop', () => {
      beforeEach(() => {
        spectator = create(hoverTemplate, { mobile: false });
      });

      it('peeks over the content after a short delay, without opening', () => {
        pointer('pointerenter');
        wait(100);
        expect(state()).toBe('icon');

        wait(20);

        expect(state()).toBe('peek');
        expect(sidebar().open()).toBe(false);
        expect(sidebar().expanded()).toBe(true);
      });

      it('does not peek when the pointer just passes over it', () => {
        pointer('pointerenter');
        wait(50);
        pointer('pointerleave');
        wait(200);

        expect(state()).toBe('icon');
      });

      it('collapses again after the pointer has left', () => {
        pointer('pointerenter');
        wait(120);

        pointer('pointerleave');
        wait(100);

        expect(state()).toBe('icon');
      });

      it('does not peek on touch', () => {
        pointer('pointerenter', 'touch');
        wait(120);

        expect(state()).toBe('icon');
      });

      it('peeks on keyboard focus until focus leaves', () => {
        spectator.query<HTMLButtonElement>('#inside')?.focus();
        wait(120);
        expect(state()).toBe('peek');

        spectator.query<HTMLButtonElement>('#outside')?.focus();
        wait(100);

        expect(state()).toBe('icon');
      });

      it('collapses on Escape until the pointer comes back', () => {
        pointer('pointerenter');
        wait(120);

        spectator.dispatchKeyboardEvent(element(), 'keydown', 'Escape');
        expect(state()).toBe('icon');
        wait(500);
        expect(state()).toBe('icon');

        pointer('pointerleave');
        pointer('pointerenter');
        wait(120);
        expect(state()).toBe('peek');
      });

      it('stays expanded when opened while peeking', () => {
        pointer('pointerenter');
        wait(120);

        spectator.click('#outside');

        expect(sidebar().open()).toBe(true);
        expect(state()).toBe('expanded');
      });
    });

    it('does not peek on mobile', () => {
      spectator = create(hoverTemplate, { mobile: true });

      pointer('pointerenter');
      wait(120);

      expect(state()).toBe('hidden');
      expect(element()).not.toHaveAttribute('data-expand-on-hover');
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
