import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular';

import {
  type ColumnDef,
  DataGridComponent,
  FlexRender,
  injectTable,
  tableFeatures,
} from '@kirbydesign/designsystem/data-grid';

type Payment = { id: string; recipient: string; status: string; amount: string };

@Component({
  selector: 'kirby-data-grid-story',
  imports: [DataGridComponent, FlexRender],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <kirby-data-grid [table]="table">
      <table>
        <caption>Payments</caption>
        <thead>
          @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
            <tr>
              @for (header of headerGroup.headers; track header.id) {
                <th scope="col">
                  <ng-container *flexRenderHeader="header; let value">{{ value }}</ng-container>
                </th>
              }
            </tr>
          }
        </thead>
        <tbody>
          @for (row of table.getRowModel().rows; track row.id) {
            <tr>
              @for (cell of row.getAllCells(); track cell.id) {
                <td>
                  <ng-container *flexRenderCell="cell; let value">{{ value }}</ng-container>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </kirby-data-grid>
  `,
})
class DataGridStoryComponent {
  readonly payments = signal<Payment[]>([
    { id: '1', recipient: 'Acme A/S', status: 'Awaiting approval', amount: '12.500,00' },
    { id: '2', recipient: 'Nordic Supplies ApS', status: 'Approved', amount: '3.200,50' },
    { id: '3', recipient: 'Jensen & Co', status: 'Rejected', amount: '87,00' },
  ]);

  features = tableFeatures({});
  columns: ColumnDef<typeof this.features, Payment>[] = [
    { accessorKey: 'recipient', header: 'Recipient' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'amount', header: 'Amount' },
  ];

  readonly table = injectTable(() => ({
    features: this.features,
    columns: this.columns,
    data: this.payments(),
    getRowId: (payment) => payment.id,
  }));
}

const meta: Meta<DataGridComponent<DataGridStoryComponent['features'], Payment>> = {
  component: DataGridComponent,
  title: 'Components / Data Grid',
  decorators: [moduleMetadata({ imports: [DataGridStoryComponent] })],
};
export default meta;
type Story = StoryObj<DataGridComponent<DataGridStoryComponent['features'], Payment>>;

export const Default: Story = {
  render: () => ({ template: '<kirby-data-grid-story />' }),
};
