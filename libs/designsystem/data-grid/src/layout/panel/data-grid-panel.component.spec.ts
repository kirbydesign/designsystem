import { Component, signal } from '@angular/core';
import { createComponentFactory, Spectator } from '@ngneat/spectator';
import { ColumnDef, injectTable, tableFeatures } from '@tanstack/angular-table';
import { TestHelper } from '@kirbydesign/designsystem/testing';

import { DataGridTableDirective } from '../../table/data-grid-table.directive';
import { DataGridComponent } from '../../data-grid.component';
import { DataGridPanelComponent } from './data-grid-panel.component';

const features = tableFeatures({});
const columns: ColumnDef<typeof features, { id: string }>[] = [{ accessorKey: 'id', header: 'ID' }];

@Component({
  template: `
    <button class="trigger">Trigger</button>
    <kirby-data-grid [table]="table" label="Payments">
      <table kirbyDataGridTable></table>
      <kirby-data-grid-panel
        #panel
        [(open)]="open"
        label="Details"
        [showCloseButton]="showCloseButton()"
        [animated]="animated()"
      >
        <input class="inside" />
      </kirby-data-grid-panel>
    </kirby-data-grid>
  `,
  imports: [DataGridComponent, DataGridTableDirective, DataGridPanelComponent],
})
class TestHostComponent {
  readonly open = signal(false);
  readonly showCloseButton = signal(true);
  readonly animated = signal(false);
  readonly table = injectTable(() => ({ features, columns, data: [{ id: 'a' }] }));
}

describe('DataGridPanelComponent', () => {
  let spectator: Spectator<TestHostComponent>;

  const createHost = createComponentFactory({
    component: TestHostComponent,
    imports: [TestHelper.ionicModuleForTest],
  });

  const panelElement = () => spectator.query<HTMLElement>('kirby-data-grid-panel');
  const panel = () => spectator.query(DataGridPanelComponent);
  const setOpen = (open: boolean) => {
    spectator.component.open.set(open);
    spectator.detectChanges();
  };

  beforeEach(() => {
    spectator = createHost();
  });

  describe('by default', () => {
    it('should be closed', () => {
      expect(panelElement()).not.toHaveClass('open');
      expect(panelElement().getBoundingClientRect().width).toBe(0);
    });

    it('should make its content unreachable while closed', () => {
      expect(panelElement()).toHaveAttribute('inert');
    });

    it('should be a region named by its label', () => {
      expect(panelElement()).toHaveAttribute('role', 'region');
      expect(panelElement()).toHaveAttribute('aria-label', 'Details');
    });

    it('should be placed beside the toolbar, table and footer', () => {
      expect(panelElement().previousElementSibling).toHaveClass('main');
    });
  });

  describe('when opened through the binding', () => {
    beforeEach(() => setOpen(true));

    it('should open with the default width of 360px', () => {
      expect(panelElement()).toHaveClass('open');
      expect(panelElement().getBoundingClientRect().width).toBe(360);
      expect(panelElement()).not.toHaveAttribute('inert');
    });

    it('should push the rest of the grid narrower', () => {
      const grid = spectator.query('kirby-data-grid').getBoundingClientRect().width;
      const main = spectator.query('kirby-data-grid .main').getBoundingClientRect().width;

      expect(main).toBe(grid - 360);
    });

    it('should not move focus into the panel', () => {
      expect(panelElement().contains(document.activeElement)).toBeFalse();
    });
  });

  describe('when animated', () => {
    beforeEach(() => {
      spectator.component.animated.set(true);
      spectator.detectChanges();
    });

    it('should narrow the grid in one step when opening, and slide only the panel', () => {
      setOpen(true);

      expect(panelElement().getBoundingClientRect().width).toBe(360);
      const panel = spectator.query('kirby-data-grid-panel .panel');
      expect(getComputedStyle(panel).transitionProperty).toBe('transform');
    });

    it('should keep its width until the slide has finished when closing', () => {
      setOpen(true);
      panelElement().getBoundingClientRect(); // lays out the open state, as a real paint would
      setOpen(false);

      expect(panelElement().getBoundingClientRect().width).toBe(360);
    });
  });

  describe('methods', () => {
    it('should open and update the binding with show()', () => {
      panel().show();
      spectator.detectChanges();

      expect(spectator.component.open()).toBeTrue();
      expect(panelElement()).toHaveClass('open');
    });

    it('should close and update the binding with hide()', () => {
      setOpen(true);
      panel().hide();
      spectator.detectChanges();

      expect(spectator.component.open()).toBeFalse();
    });

    it('should switch with toggle()', () => {
      panel().toggle();
      expect(spectator.component.open()).toBeTrue();

      panel().toggle();
      expect(spectator.component.open()).toBeFalse();
    });

    it('should move focus into the panel with focus()', () => {
      setOpen(true);
      panel().focus();

      expect(document.activeElement).toBe(panelElement());
    });
  });

  describe('close button', () => {
    it('should close the panel', () => {
      setOpen(true);
      spectator.click('kirby-data-grid-panel button');
      spectator.detectChanges();

      expect(spectator.component.open()).toBeFalse();
    });

    it('should not be rendered when showCloseButton is false', () => {
      spectator.component.showCloseButton.set(false);
      spectator.detectChanges();

      expect(spectator.query('kirby-data-grid-panel button')).toBeNull();
    });
  });

  describe('focus when closing', () => {
    beforeEach(() => {
      spectator.query<HTMLButtonElement>('.trigger').focus();
      setOpen(true);
    });

    it('should close on Escape and return focus to where it was before opening', () => {
      const inside = spectator.query<HTMLInputElement>('.inside');
      inside.focus();

      spectator.dispatchKeyboardEvent(inside, 'keydown', 'Escape');
      spectator.detectChanges();

      expect(spectator.component.open()).toBeFalse();
      expect(document.activeElement).toBe(spectator.query('.trigger'));
    });

    it('should return focus when the app closes it while focus is inside', () => {
      spectator.query<HTMLInputElement>('.inside').focus();
      setOpen(false);

      expect(document.activeElement).toBe(spectator.query('.trigger'));
    });

    it('should leave focus alone when it is outside the panel', () => {
      const other = document.createElement('button');
      document.body.appendChild(other);
      other.focus();

      setOpen(false);

      expect(document.activeElement).toBe(other);
      other.remove();
    });

    it("should fall back to the grid's table when the earlier element is gone", () => {
      spectator.query<HTMLInputElement>('.inside').focus();
      spectator.query('.trigger').remove();

      setOpen(false);

      expect(document.activeElement).toBe(spectator.query('table'));
    });
  });
});
