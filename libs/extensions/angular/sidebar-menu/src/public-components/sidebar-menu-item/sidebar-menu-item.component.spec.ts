import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { provideSidebarConfig } from '../../providers';
import { SidebarMenuButtonComponent } from '../sidebar-menu-button';
import { SidebarMenuItemComponent } from './sidebar-menu-item.component';

describe('SidebarMenuItemComponent', () => {
  let spectator: SpectatorHost<SidebarMenuItemComponent>;

  const createHost = createHostFactory({
    component: SidebarMenuItemComponent,
    imports: [SidebarMenuButtonComponent],
  });

  it('puts an action in a place of its own, at the end of the menu button', () => {
    spectator = createHost(`
      <li kirby-x-sidebar-menu-item>
        <a kirby-x-sidebar-menu-button href="#">Inbox</a>
        <button slot="action" type="button" aria-label="More">…</button>
      </li>
    `);

    expect(spectator.query('.action > button[slot="action"]')).toExist();
    expect(spectator.query('.action [kirby-x-sidebar-menu-button]')).not.toExist();
  });

  it('has an empty place for an action without one', () => {
    spectator = createHost(`
      <li kirby-x-sidebar-menu-item>
        <a kirby-x-sidebar-menu-button href="#">Inbox</a>
      </li>
    `);

    expect(spectator.query('.action')).toBeEmpty();
  });

  it('shows its action all along, and highlights the menu button while it is hovered, by default', () => {
    spectator = createHost(`
      <li kirby-x-sidebar-menu-item>
        <a kirby-x-sidebar-menu-button href="#">Inbox</a>
      </li>
    `);

    expect(spectator.element).not.toHaveClass('show-action-on-hover');
    expect(spectator.element).toHaveClass('highlight-on-action-hover');
  });

  it('is configured with provideSidebarConfig', () => {
    spectator = createHost(
      `
        <li kirby-x-sidebar-menu-item>
          <a kirby-x-sidebar-menu-button href="#">Inbox</a>
        </li>
      `,
      {
        providers: provideSidebarConfig({
          menuItem: { showActionOnHover: true, highlightOnActionHover: false },
        }),
      }
    );

    expect(spectator.element).toHaveClass('show-action-on-hover');
    expect(spectator.element).not.toHaveClass('highlight-on-action-hover');
  });
});
