# 0001: Users sign in their own wallet, the app holds no keys

Status: Accepted

## Context

Sending, claiming, rejecting and refunding all move money. The app could hold keys for users (custodial), use a server to relay transactions, or ask the user's own wallet to sign.

## Decision

Every transaction is built in the browser, simulated through Soroban RPC, signed by the user's own wallet (Freighter today), and submitted from the browser. The app and the backend never see a secret key. There are no accounts or passwords in RemitSure itself: the wallet address is the identity.

## Consequences

- RemitSure cannot lose or misuse user funds, because it has no way to sign for them.
- Users need a Stellar wallet. On testnet the app can fund a new wallet with friendbot in one click.
- Wallet support is a product limit. More wallets are planned in [#8](https://github.com/remitsure/remitsure-frontend/issues/8).
