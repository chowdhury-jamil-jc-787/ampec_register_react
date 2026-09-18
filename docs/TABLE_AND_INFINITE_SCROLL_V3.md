# Table and Infinite Scroll Rules

`ResponsiveDataTable` is the default rendering primitive for administration and employee datasets.

## Supported states
- initial skeleton rows + skeleton cards;
- loaded rows;
- empty state;
- error state with optional Retry button;
- append-loading indicator.

## Infinite-scroll safety
`InfiniteLoadTrigger` prevents duplicate observer requests with `requestInFlight`, while page-level loaders separately track initial and append loading. API cursors are appended rather than replacing existing rows.

## Reset behaviour
When filters that alter the backend query change, pages clear current rows/cursors and restart from the first page.

## Responsive behaviour
At `760px` and below, the desktop table is removed from layout and every row becomes a card. At `420px` and below, each field becomes a single-column label/value section.
