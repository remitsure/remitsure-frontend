# 0002: Reads come from the API, writes go to the contract

Status: Accepted

## Context

Pages need lists, search and history, which the contract cannot serve cheaply. But routing writes through the backend would put a server in the money path.

## Decision

All writes go straight from the browser to the contract (`src/lib/contract.ts`). All reads come from remitsure-backend (`src/lib/api.ts`), which indexes contract events.

## Consequences

- The backend has no authority over funds and cannot fake a receipt.
- A write appears in the API a few seconds later, once the indexer polls. The receipt page refreshes while it waits, and says so.
- If the backend is down, users can still sign transactions, but lists and receipts do not load. The receipt itself can always be checked on Stellar Expert.
