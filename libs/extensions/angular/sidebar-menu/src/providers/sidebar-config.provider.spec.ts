import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DesignTokenHelper } from '@kirbydesign/designsystem/helpers';
import { SIDEBAR_CONFIG, SIDEBAR_MENU_ITEM_CONFIG, SIDEBAR_MENU_SUB_CONFIG } from '../tokens';
import { provideSidebarConfig } from './sidebar-config.provider';

describe('provideSidebarConfig', () => {
  it('keeps the defaults of options left out', () => {
    TestBed.configureTestingModule({
      providers: [provideSidebarConfig({ menuItem: { showActionOnHover: true } })],
    });

    expect(TestBed.inject(SIDEBAR_CONFIG)).toEqual({
      mobileBreakpoint: DesignTokenHelper.breakpoints.medium,
    });
    expect(TestBed.inject(SIDEBAR_MENU_ITEM_CONFIG)).toEqual({
      showActionOnHover: true,
      highlightOnActionHover: true,
    });
    expect(TestBed.inject(SIDEBAR_MENU_SUB_CONFIG)).toEqual({
      triggerRailBehavior: 'open-sidebar',
    });
  });

  it('keeps what is provided higher up for options left out', () => {
    TestBed.configureTestingModule({
      providers: [
        provideSidebarConfig({
          mobileBreakpoint: '1100px',
          menuItem: { highlightOnActionHover: false },
          menuSub: { triggerRailBehavior: 'none' },
        }),
      ],
    });
    const injector = createEnvironmentInjector(
      [provideSidebarConfig({ menuItem: { showActionOnHover: true } })],
      TestBed.inject(EnvironmentInjector)
    );

    expect(injector.get(SIDEBAR_CONFIG)).toEqual({ mobileBreakpoint: '1100px' });
    expect(injector.get(SIDEBAR_MENU_ITEM_CONFIG)).toEqual({
      showActionOnHover: true,
      highlightOnActionHover: false,
    });
    expect(injector.get(SIDEBAR_MENU_SUB_CONFIG)).toEqual({ triggerRailBehavior: 'none' });
  });
});
