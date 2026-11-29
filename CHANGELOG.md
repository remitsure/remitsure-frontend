# Changelog

All notable changes to this repo are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Security headers on every response, including `frame-ancestors 'none'` so other sites cannot frame the app.
- `robots.txt`, a sitemap, and Open Graph and Twitter metadata for link previews (`NEXT_PUBLIC_SITE_URL`).
- A "Contribute" link to good first issues in the footer.
- Receipts tell the connected wallet whether it is the sender or the payee.
- Deployment guide, architecture decision records and a roadmap.
- Dependabot for npm and GitHub Actions.
- PR safety check, CODEOWNERS and a security checklist in the pull request template.

### Fixed

- Receipts stop polling once a payment is settled, and sharing falls back to a selectable link when the clipboard is unavailable (thanks @sanketpatel32, #24).
- API calls retry while the backend wakes up, and the payee dropdown shows loading and empty states.
- Updated Next.js to 16.4.6, which fixes published security advisories and lets production builds run again.
- Repo links in the README now point to GitHub.

## [0.1.0]

### Added

- Landing page with live stats, send form, payee directory and registration, public receipts and a dashboard.
- Freighter wallet support, with one click testnet funding for new wallets.
