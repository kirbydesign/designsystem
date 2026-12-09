import { Provider } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { DesignTokenHelper } from '@kirbydesign/designsystem/helpers';
import { of } from 'rxjs';
import { provideSidebarConfig } from '../../providers';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarTriggerDirective } from '../../public-directives/sidebar-trigger';
import { SidebarComponent } from './sidebar.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

const breakpointObserver = (isMobile: boolean) => ({
  provide: BreakpointObserver,
  useValue: { observe: () => of({ matches: !isMobile, breakpoints: {} }) },
});

describe('SidebarComponent', () => {
  let spectator: SpectatorHost<SidebarComponent, unknown>;

  const createHost = createHostFactory({
    component: SidebarComponent,
    imports: [SidebarContainerComponent, SidebarTriggerDirective],
  });

  // Attached to the application like in an app, so after-render hooks see up-to-date host bindings.
  const create = (template: string, { mobile = false } = {}) => {
    const host = createHost(template, { providers: [breakpointObserver(mobile)] });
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

  const openWithTrigger = async () => {
    spectator.click(trigger());
    await spectator.fixture.whenStable();
  };

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  afterEach(() => {
    document.documentElement.style.overflow = '';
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
        <kirby-x-sidebar #sidebar collapsible="icon" expandOnHover></kirby-x-sidebar>
        <button [kirbyXSidebarTrigger]="sidebar">Toggle</button>
      `);

      spectator.click(trigger());

      expect(sidebar().open()).toBe(false);
      expect(sidebar().state()).toBe('expanded');
      expect(element()).not.toHaveAttribute('data-state');
      expect(element()).not.toHaveAttribute('data-expand-on-hover');
      expect(element()).not.toHaveAttribute('inert');
    });

    it('does not overlay the content on mobile', () => {
      spectator = create(
        `<kirby-x-sidebar collapsible="offcanvas" [openMobile]="true"></kirby-x-sidebar>`,
        { mobile: true }
      );

      expect(sidebar().modal()).toBe(false);
      expect(element()).not.toHaveAttribute('data-overlay');
      expect(element()).toHaveAttribute('role', 'complementary');
      expect(element()).not.toHaveAttribute('aria-modal');
      expect(document.documentElement.style.overflow).toBe('');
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

  describe('mobile breakpoint', () => {
    const observe = jest.fn(() => of({ matches: true, breakpoints: {} }));
    const createWith = (providers: Provider[]) =>
      createHost(
        '<kirby-x-sidebar-container><kirby-x-sidebar></kirby-x-sidebar></kirby-x-sidebar-container>',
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

    it('collapses offcanvas on mobile instead', async () => {
      spectator = create(iconTemplate, { mobile: true });

      await openWithTrigger();
      spectator.click(spectator.queryHost('.backdrop') as HTMLElement);

      expect(state()).toBe('hidden');
      expect(element()).toHaveAttribute('inert');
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

  describe('expanding on hover', () => {
    const hoverTemplate = `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar collapsible="icon" expandOnHover [open]="false">
          <button id="inside">Inside</button>
        </kirby-x-sidebar>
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
    const button = (id: 'inside' | 'outside') => spectator.queryHost(`#${id}`) as HTMLButtonElement;

    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    describe('on desktop', () => {
      beforeEach(() => {
        spectator = create(hoverTemplate);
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
        button('inside').focus();
        wait(120);
        expect(state()).toBe('peek');

        button('outside').focus();
        wait(100);

        expect(state()).toBe('icon');
      });

      it('collapses on Escape until the pointer comes back', () => {
        pointer('pointerenter');
        wait(120);

        // Focus is elsewhere while just hovering, so Escape goes to the document.
        spectator.dispatchKeyboardEvent(document, 'keydown', 'Escape');
        expect(state()).toBe('icon');
        wait(500);
        expect(state()).toBe('icon');

        pointer('pointerleave');
        pointer('pointerenter');
        wait(120);
        expect(state()).toBe('peek');
      });

      it('collapses on Escape with keyboard focus inside', () => {
        button('inside').focus();
        wait(120);

        spectator.dispatchKeyboardEvent(button('inside'), 'keydown', 'Escape');

        expect(state()).toBe('icon');
      });

      it('stays expanded when opened while peeking', () => {
        pointer('pointerenter');
        wait(120);

        spectator.click(button('outside'));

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
      spectator = create(template);
    });

    it('is a complementary landmark, not a dialog', () => {
      expect(element()).toHaveAttribute('role', 'complementary');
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
      expect(element()).toHaveAttribute('role', 'complementary');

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

      spectator.click(spectator.queryHost('.backdrop') as HTMLElement);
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
