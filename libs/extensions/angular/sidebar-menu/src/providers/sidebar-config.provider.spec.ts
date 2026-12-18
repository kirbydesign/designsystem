import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DesignTokenHelper } from '@kirbydesign/designsystem/helpers';
import { SIDEBAR_CONFIG, SIDEBAR_MENU_SUB_CONFIG } from '../tokens';
import { provideSidebarConfig } from './sidebar-config.provider';

describe('provideSidebarConfig', () => {
  it('keeps the defaults of options left out', () => {
    TestBed.configureTestingModule({
      providers: [provideSidebarConfig({ menuSub: { triggerRailBehavior: 'none' } })],
    });

    expect(TestBed.inject(SIDEBAR_CONFIG)).toEqual({
      mobileBreakpoint: DesignTokenHelper.breakpoints.medium,
    });
    expect(TestBed.inject(SIDEBAR_MENU_SUB_CONFIG)).toEqual({ triggerRailBehavior: 'none' });
  });

  it('keeps what is provided higher up for options left out', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSidebarConfig({
          mobileBreakpoint: '1100px',
          menuSub: { triggerRailBehavior: 'none' },
        }),
      ],
    });
    const injector = createEnvironmentInjector(
      [provideSidebarConfig({})],
      TestBed.inject(EnvironmentInjector)
    );

    expect(injector.get(SIDEBAR_CONFIG)).toEqual({ mobileBreakpoint: '1100px' });
    expect(injector.get(SIDEBAR_MENU_SUB_CONFIG)).toEqual({ triggerRailBehavior: 'none' });
  });
});
