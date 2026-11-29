# Deployment

The live app runs on Vercel at https://remitsure-frontend.vercel.app. It talks to the backend API and to Soroban RPC directly.

## Vercel

1. Import this repo in Vercel. The framework preset is Next.js and the root directory is the repo root.
2. Set the environment variables below for Production (and Preview if you want preview builds to work).
3. Deploy. Every push to `main` deploys again.

| Variable                            | Example                                                    | Notes                                                    |
| ----------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`               | `https://remitsure-backend.onrender.com`                   | The backend. It must allow this origin in `CORS_ORIGINS` |
| `NEXT_PUBLIC_REMITSURE_CONTRACT_ID` | `CBMGPXSBSDKU55QGZTILUOZLUB5IBVBQ2YLJPXDYYCR6CXV42W7LABKF` | Must match the backend's contract id                     |
| `NEXT_PUBLIC_STELLAR_NETWORK`       | `testnet`                                                  | `testnet` or `mainnet`                                   |
| `NEXT_PUBLIC_SOROBAN_RPC_URL`       | `https://soroban-testnet.stellar.org`                      |                                                          |
| `NEXT_PUBLIC_DEFAULT_TOKEN`         | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` | Native XLM on testnet, USDC on mainnet                   |
| `NEXT_PUBLIC_DEFAULT_TOKEN_SYMBOL`  | `XLM`                                                      |                                                          |
| `NEXT_PUBLIC_SITE_URL`              | `https://remitsure-frontend.vercel.app`                    | Used for link previews, robots.txt and the sitemap       |

`NEXT_PUBLIC_` values are inlined at build time. Changing one in Vercel only takes effect after a new deployment.

## After deploying

1. Add the Vercel URL to the backend's `CORS_ORIGINS` on Render, or every API call is blocked by the browser.
2. Open the site, check that the stats and the payee directory load, and that `/robots.txt` and `/sitemap.xml` use the right URL.
3. Check the security headers: `curl -sI https://remitsure-frontend.vercel.app | grep -iE "x-frame|content-security|referrer"`.

## Common problems

| Symptom                                   | Cause and fix                                                                                      |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Lists stay on "Loading" for half a minute | The backend was asleep. The app retries for about 30 seconds while it wakes up                     |
| "Could not reach the RemitSure API"       | `NEXT_PUBLIC_API_URL` is wrong, the backend is down, or this origin is missing from `CORS_ORIGINS` |
| Build fails with a Next.js security error | The installed Next.js has a known vulnerability. Update `next` to the latest patch release         |
| Transactions fail right after "Confirm"   | Freighter is on a different network than `NEXT_PUBLIC_STELLAR_NETWORK`                             |
