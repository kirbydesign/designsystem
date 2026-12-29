import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { SidebarMenuButtonComponent } from '../sidebar-menu-button';
import { SidebarMenuItemComponent } from '../sidebar-menu-item';
import { SidebarMenuListComponent } from './sidebar-menu-list.component';

describe('SidebarMenuListComponent', () => {
  let spectator: SpectatorHost<SidebarMenuListComponent>;

  const createHost = createHostFactory({
    component: SidebarMenuListComponent,
    imports: [SidebarMenuItemComponent, SidebarMenuButtonComponent],
  });

  it('renders its items', () => {
    spectator = createHost(`
      <ul kirby-x-sidebar-menu>
        <li kirby-x-sidebar-menu-item>
          <a kirby-x-sidebar-menu-button href="#">Inbox</a>
        </li>
        <li kirby-x-sidebar-menu-item>
          <a kirby-x-sidebar-menu-button href="#">Settings</a>
        </li>
      </ul>
    `);

    expect(spectator.element.tagName).toBe('UL');
    expect(spectator.queryAll('li[kirby-x-sidebar-menu-item]')).toHaveLength(2);
  });
});
