import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { createHostFactory } from '@ngneat/spectator';
import type { Table } from '@tanstack/angular-table';

import {
  type ColumnDef,
  createSortedRowModel,
  injectTable,
  rowSortingFeature,
  tableFeatures,
} from '@kirbydesign/designsystem/data-grid';

type Payment = { id: string; recipient: string };

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
});
const columns: ColumnDef<typeof features, Payment>[] = [
  { accessorKey: 'recipient', header: 'Recipient' },
];

@Component({
  selector: 'kirby-test-data-grid-model',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestDataGridModelComponent {
  readonly payments = signal<Payment[]>([
    { id: '1', recipient: 'Zoe' },
    { id: '2', recipient: 'Alice' },
  ]);
  readonly table = injectTable(() => ({
    features,
    columns,
    data: this.payments(),
    getRowId: (payment) => payment.id,
  }));
}

describe('Data grid model entry point', () => {
  const createHost = createHostFactory({ component: TestDataGridModelComponent });

  it('exposes the consumer-created model and reacts to data changes', () => {
    const spectator = createHost('<kirby-test-data-grid-model />');
    const table: Table<typeof features, Payment> = spectator.component.table;
    const { payments } = spectator.component;

    expect(table.getRowModel().rows.map((row) => row.id)).toEqual(['1', '2']);

    payments.set([{ id: '3', recipient: 'Bob' }]);
    spectator.detectChanges();

    expect(table.getRowModel().rows.map((row) => row.original.recipient)).toEqual(['Bob']);
    expect(table.getRowModel().rows[0].id).toBe('3');
  });

  it('exposes registered TanStack feature APIs', () => {
    const spectator = createHost('<kirby-test-data-grid-model />');
    const { table } = spectator.component;

    table.setSorting([{ id: 'recipient', desc: false }]);
    spectator.detectChanges();

    expect(table.getRowModel().rows.map((row) => row.original.recipient)).toEqual(['Alice', 'Zoe']);
  });
});
