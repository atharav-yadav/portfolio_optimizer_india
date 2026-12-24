# Neo Research Desk 2.0

**Current application source:** see [`site/`](site/README.md) for the latest Worker-backed application, including the 12-model valuation workspace, Quant screen and integrated macro/shock modules. The two private research snapshots are excluded; the public build explains how authorized local copies can be supplied. The original static files at this branch root and GitHub Pages deployment are unchanged.
Static, browser-based research dashboard for AI labs and cloud infrastructure. No API keys, server, account or paid service required. Open index.html from a static web server. On GitHub the HTML, CSS and JS are at the branch root.

## Modules
- Neo Lab and Neo Cloud: searchable company profiles, tagged historical research observations and charts.
- Compare: separate market caps, non-market-cap valuations, revenue scopes and power definitions.
- All data: filtered table with CSV copy and download.
- Valuation Lab: simplified five-year unlevered FCF DCF, net debt bridge, editable scenarios. Values are hypothetical, in USD billions; terminal value assumes constant perpetual growth. Not a recommendation.
- Infrastructure: site directory with company and status filters.
- Workspace: watchlist and research notebook stored in the current browser's localStorage. No cross-device sync.

## Data & limitations
Data is inherited from the original 16 Dec 2026 snapshot, not independently verified in this upgrade. Dates, scope, currency and metric definitions differ. The source links are provenance pointers, not a verification guarantee. No live quotes or feed. Do not use as a substitute for independent research.

## Files
- index.html: document and navigation shell
- styles.css: responsive layout and theme
- data.js: source snapshot
- app.js: rendering, filters, DCF and local workspace

Original deployment: gh-pages. Original snapshot backup: backup/gh-pages-2026-12-18. Upgrade: neo-research-desk-v2. Do not merge or change deployment without owner approval.

