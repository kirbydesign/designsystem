# Data grid model

The data-grid entry point forwards the root exports of
[`@tanstack/angular-table`](https://tanstack.com/table/latest/docs/framework/angular/angular-table),
including its table, row and column types, Angular adapter and optional features. Kirby does not
wrap the model or register features on the consumer's behalf. Install a compatible version of
`@tanstack/angular-table` alongside `@kirbydesign/designsystem`. TanStack's separate subpath exports
remain available from the TanStack package.

Create and own the table in an Angular injection context:

```ts
import { signal } from '@angular/core';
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

// In a component or service:
readonly payments = signal<Payment[]>([]);
readonly table = injectTable(() => ({
  features,
  columns,
  data: this.payments(),
  getRowId: (payment) => payment.id,
}));
```

The table exposes TanStack's model and registered feature APIs directly; update the input signals or
use those APIs to change it. Other TanStack features can be registered as needed, including manual
server-side modes. This entry point currently provides no grid component, rendering or styling.
Import it from the data-grid entry point rather than the primary Kirby entry point, so TanStack's
general-purpose names do not become part of the primary entry point.
