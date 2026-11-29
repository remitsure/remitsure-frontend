# Architecture decision records

Short notes on decisions that shape the web app, why we made them, and what they cost. Each record is numbered and never rewritten. If a decision changes, add a new record that supersedes the old one.

| #                                                         | Decision                                              | Status   |
| --------------------------------------------------------- | ----------------------------------------------------- | -------- |
| [0001](0001-sign-in-the-wallet.md)                        | Users sign in their own wallet, the app holds no keys | Accepted |
| [0002](0002-reads-from-the-api-writes-to-the-contract.md) | Reads come from the API, writes go to the contract    | Accepted |
| [0003](0003-amounts-are-bigint.md)                        | Amounts are bigint in the smallest unit               | Accepted |
| [0004](0004-retry-while-the-api-wakes-up.md)              | Retry API calls while the backend wakes up            | Accepted |
