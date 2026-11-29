# 0003: Amounts are bigint in the smallest unit

Status: Accepted

## Context

The contract uses `i128` amounts in the token's smallest unit (7 decimals for XLM and USDC). JavaScript numbers lose precision above 2^53 and cannot represent many decimal fractions exactly.

## Decision

Amounts travel as decimal strings from the API and as `bigint` in the app. `toUnits` and `fromUnits` in `src/lib/format.ts` convert between what people type ("12.5") and units (125000000n), rejecting more than 7 decimals. They are unit tested.

## Consequences

- No rounding errors between what the user typed, what was signed and what the receipt shows.
- Every new place that shows or reads an amount must use these helpers, never `Number` or `parseFloat`.
