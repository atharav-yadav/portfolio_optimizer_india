# Neo Research Desk 2.0
Research dashboard for AI labs and cloud infrastructure. Historical research and TradingView work without an API key. The optional Finnhub quote integration uses a server-side Worker. Build with `node scripts/build.mjs`; deploy dist as a Worker artifact. Frontend assets are in web/.

## GitHub source mirror
This folder is the full Worker-backed source of the private preview. It is separate from the legacy static HTML at the branch root. Run `npm test` here, or `npm run dev` for a local development server. The public mirror deliberately contains no API keys, private site identifiers, cloud records or schedules. For a private Sites deployment, supply your own project ID in `.openai/hosting.json`, configure the D1 binding and store FINNHUB_API_KEY and optional SEC_CONTACT_EMAIL as runtime secrets. GitHub Pages alone cannot run the Worker APIs.

## Modules
- Neo Lab and Neo Cloud: searchable company profiles, tagged historical research observations and charts.
- Compare: separate market caps, non-market-cap valuations, revenue scopes and power definitions.
- All data: filtered table with CSV copy and download.
- Valuation Lab: simplified five-year unlevered FCF DCF, net debt bridge, editable scenarios. Values are hypothetical, in USD billions; terminal value assumes constant perpetual growth. Not a recommendation.
- Infrastructure: site directory with company and status filters.
- Workspace: watchlist and research notebook stored in the current browser's localStorage. No cross-device sync.

## Data & limitations
Data is inherited from the original 16 Dec 2026 snapshot, not independently verified in this upgrade. Dates, scope, currency and metric definitions differ. The source links are provenance pointers, not a verification guarantee. Historical research observations do not update with the separate market quote feed. Do not use as a substitute for independent research.

## Files
- index.html: document and navigation shell
- styles.css: responsive layout and theme
- data.js: source snapshot
- app.js: rendering, filters, DCF and local workspace

Original deployment: gh-pages. Original snapshot backup: backup/gh-pages-2026-12-18. Upgrade: neo-research-desk-v2. Do not merge or change deployment without owner approval.

## Automatically updated market quotes
A sandboxed TradingView ticker embeds six US listed symbols. It requires no API key; the provider's free widget market data is exchange-delayed, not a real-time exchange feed. The three Asian listings have links to provider quote pages because free embedded equities coverage is not documented for their exchanges. The old clickable, dated ticker and all research figures remain separate. Quotes aren't imported into the historical valuation data. If the widget is blocked, use the quote links or the historical ticker.

## Finnhub financial data API
Use Connect API to enter a free personal-use Finnhub key; it is kept only in page memory until disconnect/reload. Alternatively configure a private Worker secret named FINNHUB_API_KEY. The Worker requests US-listed quotes and caches results for one minute per credential. Prices, changes and provider timestamps are displayed separately from historical observations. Free access, exchange coverage, and quote freshness depend on Finnhub. Unavailable or invalid symbols show no API quote. Asian listings retain links. Run `node scripts/test-api.mjs` for mocked API tests and `node scripts/validate-artifact.mjs` to verify the build.

## Market tools
- Live Valuation: USD quote × shares outstanding (millions), price-to-trailing EPS, revenue/share, book/share and FCF/share. EV/EBITDA uses explicitly entered dated net debt and trailing EBITDA. Only positive denominators yield multiples. Optional dated source-backed overrides are stored locally.
- Fundamentals: /api/fundamentals requests Finnhub Company Profile 2 and Basic Financials for six US symbols, cached for 6 hours per credential (15-minute retry for transient provider errors). Per-share values are used only for USD reporting currency. Missing fields remain unavailable, not estimated. Initial quote + fundamental batch uses up to 18 requests, then 6 quote calls per minute per cache key. Provider access and freshness vary.
- Charts: isolated TradingView historical symbol overview with date ranges plus locally recorded unique Finnhub quote timestamps. No Finnhub historical-candle entitlement required.
- Portfolio: manually entered long stock positions, cost basis, latest mark, allocation, unrealized and daily P/L. Current-holdings value history resets when positions change; no realized P/L, dividends, cash flows or fees modeled. No brokerage or trading.
- Screener: sort/filter six covered US symbols using same quotes and multiples.
- Alerts: one-shot threshold alerts with pause/re-arm and local event history. Site must be open, visible and connected; no unattended monitoring or SMS/email.
- Portfolio, overrides, locally recorded prices and alerts are browser-local. API key is not persisted. Historical research figures are still separate.
- Run `npm test` for Worker, API mock and arithmetic tests. `npm run dev` builds and serves the Worker locally for development.

## Five-phase research suite
- Financials: SEC EDGAR company facts and filings, annual and standalone quarters, ratios, Finnhub earnings calendar and surprises; observed valuation history begins when quotes become available.
- AI Intel: existing infrastructure/industry evidence and editable source-backed observations; model pricing is manual and requires a dated source. No paid feed.
- Quant: hypothetical DCF scenarios, reverse DCF, sensitivity, return correlations, volatility and configurable screening ranks. Observed returns are not official closing-price series.
- Analyst: local evidence retrieval, extractive transcript analysis, memo and daily brief generation, Markdown exports. No external LLM.
- Data Hub: optional private per-user D1 sync with revision conflict checks; manual upload/download and auto-sync while open. Upload cloud alerts to enable server checks; never sync credentials. CSV and JSON backups.
- Background: owner-only POST /api/background checks Finnhub quotes and saved alert thresholds, and attempts daily SEC filing refresh; GET reads the stored result. For an unattended task use the Site's supported service access with OAI-Sites-Authorization on this Site only. Never print tokens. Check for cached responses before notifying and disclose unavailable sources. Do not claim a schedule is running until confirmed; verify the write and read-back.
- Free service coverage and quota restrictions apply. SEC access can be blocked by the upstream service; unavailable information is never fabricated. Cloud revision and last check status are visible in Data Hub. Existing local data remains intact until the user opts into sync.

## Cloud and memory expansion (18 Dec 2026)
- Added Oracle Cloud (OCI), Google Cloud (Alphabet Class A) and Sharon AI, plus the Memory section: Micron, SK hynix, Samsung Electronics, Sandisk and Kioxia. New issuer snapshots preserve scope, reporting period, source and native currency.
- Overview, Annual and Quarterly controls on company screens; Annual is full-year reported data or specifically labeled complete calendar-year sums, never quarterly revenue multiplied by four. Financials offers direct Annual/Quarterly buttons for free SEC facts. Company snapshots include native currencies; no implied currency conversion.
- Finnhub coverage expanded to eleven tracked US equities (ORCL, GOOGL, SHAZ, MU, SNDK added). Quote update remains 60 seconds, fundamentals and earnings six hours. Initial cold start uses up to 45 Finnhub requests (11 quotes, 22 fundamentals, 12 earnings). Data coverage and availability depend on the free plan. Stock quotes for Oracle and Google Cloud represent listed parents, not separately tradeable cloud segments. Other exchanges have external quote and issuer links only.
- Existing user workspace, cloud storage and recurring schedule are retained. Market tools, API quote list, chart symbols, filings/earnings and alert evaluation use the expanded US universe. Source data from existing profiles remains inherited.
