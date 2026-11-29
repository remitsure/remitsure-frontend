# 0004: Retry API calls while the backend wakes up

Status: Accepted

## Context

The backend runs on a free host that sleeps after 15 minutes without traffic. The first request after that can fail or take up to a minute. Early on, this made the payee dropdown look empty, which users read as "no payees exist".

## Decision

`get` in `src/lib/api.ts` retries network errors and 5xx responses with backoff (2, 4, 8 and 16 seconds). 404 and other 4xx responses are final. Pages show a loading state while they wait.

## Consequences

- A sleeping backend shows as "Loading" for a while instead of as an error or an empty list.
- A real outage takes about 30 seconds to surface as an error.
- An uptime ping keeps the backend awake in practice, so retries are a safety net, not the normal path.
