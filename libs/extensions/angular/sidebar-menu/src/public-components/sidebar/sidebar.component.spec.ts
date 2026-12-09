import { createHostFactory, SpectatorHost } from '@ngneat/spectator/jest';
import { SidebarComponent } from './sidebar.component';

class ResizeObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

describe('SidebarComponent', () => {
  let spectator: SpectatorHost<SidebarComponent, unknown>;

  const createHost = createHostFactory(SidebarComponent);

  beforeAll(() => {
    // jsdom does not implement ResizeObserver, which the sidebar uses to track its height.
    globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  });

  it('is a complementary landmark with its content inside', () => {
    spectator = createHost('<kirby-x-sidebar><a href="#">Link</a></kirby-x-sidebar>');

    expect(spectator.element).toHaveAttribute('role', 'complementary');
    expect(spectator.query('a')).toExist();
    // The sidebar is the only landmark, so none is nested inside it.
    expect(spectator.query('aside')).not.toExist();
  });
});
