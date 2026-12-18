import { BreakpointObserver } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { BadgeComponent } from '@kirbydesign/designsystem/badge';
import { IconComponent } from '@kirbydesign/designsystem/icon';
import { of } from 'rxjs';
import { SidebarComponent } from '../sidebar';
import { SidebarContainerComponent } from '../sidebar-container';
import { SidebarMenuButtonComponent } from './sidebar-menu-button.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

const breakpointObserver = (isMobile: boolean) => ({
  provide: BreakpointObserver,
  useValue: { observe: () => of({ matches: !isMobile, breakpoints: {} }) },
});

describe('SidebarMenuButtonComponent', () => {
  let spectator: SpectatorHost<SidebarMenuButtonComponent, { open: boolean }>;

  const createHost = createHostFactory({
    component: SidebarMenuButtonComponent,
    imports: [
      SidebarComponent,
      SidebarContainerComponent,
      BadgeComponent,
      IconComponent,
      RouterLink,
      RouterLinkActive,
    ],
    providers: [provideRouter([{ path: 'inbox', children: [] }])],
  });

  // Attached to the application like in an app, so after-render hooks run.
  const create = (template: string, { mobile = false, open = true } = {}) => {
    const host = createHost<{ open: boolean }>(template, {
      hostProps: { open },
      providers: [breakpointObserver(mobile)],
    });
    host.fixture.autoDetectChanges();
    return host;
  };

  const element = () => spectator.queryHost('[kirby-x-sidebar-menu-button]') as HTMLElement;
  const sidebar = () => spectator.queryHost(SidebarComponent) as SidebarComponent;

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  it('puts the icon before the text, and slot="end" content after it', () => {
    spectator = create(`
      <a kirby-x-sidebar-menu-button href="#">
        <span slot="end">3</span>
        Inbox
        <kirby-icon name="inbox"></kirby-icon>
      </a>
    `);

    expect(spectator.query('.start kirby-icon')).toExist();
    expect(spectator.query('.label')).toHaveExactTrimmedText('Inbox');
    expect(spectator.query('.end')).toHaveExactTrimmedText('3');
  });

  it('puts a badge after the text, without a slot, and no dot on its icon', () => {
    spectator = create(`
      <a kirby-x-sidebar-menu-button href="#">
        <kirby-icon name="inbox"></kirby-icon>
        Inbox
        <kirby-badge themeColor="danger">3</kirby-badge>
      </a>
    `);

    expect(spectator.query('.end kirby-badge')).toHaveExactTrimmedText('3');
    expect(spectator.query('.rail-dot')).not.toExist();
  });

  it('leaves a badge with a slot where the slot puts it', () => {
    spectator = create(`
      <a kirby-x-sidebar-menu-button href="#">
        <kirby-badge slot="start" themeColor="danger">3</kirby-badge>
        Inbox
      </a>
    `);

    expect(spectator.query('.start kirby-badge')).toExist();
    expect(spectator.query('.end kirby-badge')).not.toExist();
  });

  describe('as the current page', () => {
    it('is marked with isActive', () => {
      spectator = create('<a kirby-x-sidebar-menu-button href="#" isActive>Inbox</a>');

      expect(element()).toHaveAttribute('aria-current', 'page');
      expect(element()).toHaveAttribute('data-active');
    });

    it('is not marked otherwise', () => {
      spectator = create('<a kirby-x-sidebar-menu-button href="#">Inbox</a>');

      expect(element()).not.toHaveAttribute('aria-current');
      expect(element()).not.toHaveAttribute('data-active');
    });

    it('is marked by routerLinkActive', async () => {
      spectator = create(
        '<a kirby-x-sidebar-menu-button routerLink="/inbox" routerLinkActive>Inbox</a>'
      );
      expect(element()).not.toHaveAttribute('data-active');

      await TestBed.inject(Router).navigateByUrl('/inbox');
      await spectator.fixture.whenStable();

      expect(element()).toHaveAttribute('aria-current', 'page');
      expect(element()).toHaveAttribute('data-active');
    });
  });

  describe('in a sidebar collapsed to icons', () => {
    const template = (button: string) => `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar collapsible="icon" [(open)]="open">${button}</kirby-x-sidebar>
      </kirby-x-sidebar-container>
    `;

    it('shows its tooltip', () => {
      spectator = create(
        template('<a kirby-x-sidebar-menu-button href="#" tooltip="Inbox">Inbox</a>'),
        { open: false }
      );

      expect(element()).toHaveClass('rail');
      expect(element()).toHaveAttribute('title', 'Inbox');
    });

    it('shows its badge as a dot on its icon, in the same theme color, until it expands', async () => {
      spectator = create(
        template(`
          <a kirby-x-sidebar-menu-button href="#">
            <kirby-icon name="inbox"></kirby-icon>
            Inbox
            <kirby-badge themeColor="danger">3</kirby-badge>
          </a>
        `),
        { open: false }
      );

      const dot = spectator.query('.start .rail-dot');
      expect(dot).toHaveClass('sm');
      expect(dot).toHaveClass('danger');
      expect(dot).toHaveAttribute('aria-hidden', 'true');
      // The badge itself is kept for assistive technology.
      expect(spectator.query('.end kirby-badge')).toHaveExactTrimmedText('3');

      sidebar().open.set(true);
      await spectator.fixture.whenStable();

      expect(spectator.query('.rail-dot')).not.toExist();
    });

    it('shows no tooltip without one, e.g. for a button with a menu of its own', () => {
      spectator = create(template('<a kirby-x-sidebar-menu-button href="#">Inbox</a>'), {
        open: false,
      });

      expect(element()).not.toHaveAttribute('title');
    });

    it('shows a title set on it instead', () => {
      spectator = create(
        template(
          '<a kirby-x-sidebar-menu-button href="#" tooltip="Inbox" title="Your messages">Inbox</a>'
        ),
        { open: false }
      );

      expect(element()).toHaveAttribute('title', 'Your messages');
    });

    it('drops the tooltip again when the sidebar expands', async () => {
      spectator = create(
        template('<a kirby-x-sidebar-menu-button href="#" tooltip="Inbox">Inbox</a>'),
        { open: false }
      );

      sidebar().open.set(true);
      await spectator.fixture.whenStable();

      expect(element()).not.toHaveClass('rail');
      expect(element()).not.toHaveAttribute('title');
    });

    it('keeps a title set on it when the sidebar expands', async () => {
      spectator = create(
        template('<a kirby-x-sidebar-menu-button href="#" title="Your messages">Inbox</a>'),
        { open: false }
      );

      sidebar().open.set(true);
      await spectator.fixture.whenStable();

      expect(element()).toHaveAttribute('title', 'Your messages');
    });

    it('follows a bound tooltip', () => {
      spectator = createHost<{ open: boolean; tooltip: string }>(
        template('<a kirby-x-sidebar-menu-button href="#" [tooltip]="tooltip">Inbox</a>'),
        { hostProps: { open: false, tooltip: 'Inbox' }, providers: [breakpointObserver(false)] }
      );

      spectator.setHostInput({ tooltip: 'Messages' });

      expect(element()).toHaveAttribute('title', 'Messages');
    });

    it('follows a bound title, and falls back to its tooltip without one', () => {
      spectator = createHost<{ open: boolean; title?: string }>(
        template(
          '<a kirby-x-sidebar-menu-button href="#" tooltip="Inbox" [title]="title">Inbox</a>'
        ),
        {
          hostProps: { open: false, title: 'Your messages' },
          providers: [breakpointObserver(false)],
        }
      );
      expect(element()).toHaveAttribute('title', 'Your messages');

      spectator.setHostInput({ title: undefined });

      expect(element()).toHaveAttribute('title', 'Inbox');
    });
  });

  it('shows no tooltip outside a sidebar collapsed to icons', () => {
    spectator = create('<a kirby-x-sidebar-menu-button href="#" tooltip="Inbox">Inbox</a>');

    expect(element()).not.toHaveAttribute('title');
  });

  it('keeps a title set on it outside a sidebar', () => {
    spectator = create('<a kirby-x-sidebar-menu-button href="#" title="Your messages">Inbox</a>');

    expect(element()).not.toHaveClass('rail');
    expect(element()).toHaveAttribute('title', 'Your messages');
  });

  describe('in a sidebar open as an overlay on mobile', () => {
    const template = (button: string) => `
      <kirby-x-sidebar-container>
        <kirby-x-sidebar collapsible="offcanvas" [openMobile]="true">${button}</kirby-x-sidebar>
      </kirby-x-sidebar-container>
    `;

    afterEach(() => {
      document.documentElement.style.overflow = '';
    });

    it('closes the sidebar when following a link, so the page can be seen', () => {
      spectator = create(template('<a kirby-x-sidebar-menu-button href="#">Inbox</a>'), {
        mobile: true,
      });

      spectator.click(element());

      expect(sidebar().openMobile()).toBe(false);
    });

    it('keeps the sidebar open when a button is clicked', () => {
      spectator = create(
        template('<button kirby-x-sidebar-menu-button type="button">Settings</button>'),
        { mobile: true }
      );

      spectator.click(element());

      expect(sidebar().openMobile()).toBe(true);
    });
  });
});
