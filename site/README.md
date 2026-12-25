# Neo Research Desk 2.0
Research dashboard for AI labs and cloud infrastructure. Historical research and TradingView work without an API key. The Worker serves the site, SEC filings and private workspace sync. Market calculations use dated manual inputs, not an automated market-price provider. Build with `node scripts/build.mjs`; deploy dist as a Worker artifact. Frontend assets are in web/.

## Public repository distribution
This branch includes the latest application code, including the twelve manual valuation models, the redesigned Quant screen, and the Supply Chain Shock and Macro Monitor frontends. The two private source-dated datasets are intentionally excluded. To enable these two modules in a local/private build, provide authorized compatible copies at `web/simulator/data/dataset.json` and `web/macro/data/macro-data.json`, then run `npm run build -- --require-tool-data`. Private Site source carries a private-build marker so a missing or incompatible dataset fails the deployment instead of silently disabling the module. The private preview keeps its authorized snapshots in its separate owner-only Site source; public GitHub must never contain those snapshots. A public build without them shows an explicit unavailable-data message rather than fabricated results. Never commit API keys or private snapshots to the public repository.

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

## Recorded market inputs
- TradingView's independent ticker and charts remain available. They may be exchange-delayed and do not feed calculations.
- Use Record prices / inputs from a listed company profile. Enter a closing price, its date and source; optionally enter previous close. Enter source-dated USD financial inputs to calculate market cap and valuation multiples. Missing figures remain unavailable.
- Portfolio, screener, risk statistics and valuation history use manually recorded prices. Existing saved observations are retained as dated history; they are not treated as current prices.
- Price alerts are evaluated only when manually recording prices, not during unattended market monitoring.
- Run `npm test` for Worker, SEC, market arithmetic and profile regression tests.

## Five-phase research suite
- Company profiles: Financial records, SEC EDGAR company facts and filings, annual and standalone quarters, ratios, observed valuation history begins when dated prices and financial inputs are recorded. Open a company under AI Labs, Cloud & Compute or Memory; there is no separate Financials tab.
- AI Intel: existing infrastructure/industry evidence and editable source-backed observations; model pricing is manual and requires a dated source. No paid feed.
- Quant: hypothetical DCF scenarios, reverse DCF, sensitivity, return correlations, volatility and configurable screening ranks. Observed returns are not official closing-price series.
- Analyst: local evidence retrieval, extractive transcript analysis, memo and daily brief generation, Markdown exports. No external LLM.
- Data Hub: optional private per-user D1 sync with revision conflict checks; manual upload/download and auto-sync while open. Cloud-sync does not monitor stock prices; never sync credentials. CSV and JSON backups.
- Background: POST /api/background checks public SEC filings at most daily; GET reads the saved check. Price alerts are local to manual price entry.
- Free service coverage and quota restrictions apply. SEC access can be blocked by the upstream service; unavailable information is never fabricated. Cloud revision and last check status are visible in Data Hub. Existing local data remains intact until the user opts into sync.

## Cloud and memory expansion (18 Dec 2026)
- Added Oracle Cloud (OCI), Google Cloud (Alphabet Class A) and Sharon AI, plus the Memory section: Micron, SK hynix, Samsung Electronics, Sandisk and Kioxia. New issuer snapshots preserve scope, reporting period, source and native currency.
- Overview, Annual and Quarterly controls on company screens; Annual is full-year reported data or specifically labeled complete calendar-year sums, never quarterly revenue multiplied by four. The selected company’s financial statements offer direct Annual/Quarterly buttons for free SEC facts and issuer-reported results where available. Company snapshots include native currencies; no implied currency conversion.
- Eleven tracked US equities retain market input, charts and SEC filing support. Stock prices for Oracle and Google Cloud represent listed parents, not separately tradeable cloud segments. Other exchanges retain external quote and issuer links.
- Existing saved workspace and historical observations are retained.


## Supply Chain Shock Simulator
From the uploaded compiled simulator (dataset built 23 Dec 2026), integrated as the Supply Chain Shock tab and served at `/simulator/`. Includes five original scenarios, network map, scenario controls, exposure table, beneficiaries, historical analogs and spreadsheet exports. The bundled snapshot is not a live data feed and has not been independently verified. The supplied compiled React application and dataset are retained; the old embedded editor bridge was removed and color tokens aligned with Neo Research Desk. No paid data service or extra key is required.

## Macro Monitor and Quant Screen
- Macro Monitor reads the supplied 24 Dec 2026 snapshot. Its six original research views, local Excel export and refresh guide are served under `/macro/`; the separate editable-source archive remains in the user's original upload, not embedded in the Worker. Both standalone modules include persistent Back to Research Desk navigation.
- Quant Screen adds valuation map, five configurable peer factors, sector comparisons, trailing GARP, current-cohort price diagnostics and AND-rule screen builder. All figures come from the existing tracked US symbols, manually recorded prices and source-dated financial fields, optionally requested annual SEC facts and locally observed history. No fabricated S&P 500 universe, forward consensus or point-in-time returns. CSV export; DCF & Risk preserves the original research module. Data Hub and Market inputs are accessible from the relevant research controls; calculations, user records and cloud sync storage are retained.

## Manual Valuation Modeling workspace
Removed Compare and Data Explorer navigation (underlying research data and other features retained). Valuation now offers twelve manual calculators: FCFF DCF (with operating forecast, terminal methods and valuation sensitivity), FCFE DCF, reverse DCF, earnings power value, dividend discount, residual income, trading comparables, precedent transactions, sum-of-the-parts, adjusted NAV, LBO, and VC method. All assumptions and saved cases are browser-local; CSV export includes assumptions, outputs and calculation tables. Amounts and shares are entered in millions, per-share values unscaled. Currency selector labels units only and never performs FX conversion. Examples are illustrative; actual results depend on user inputs. No additional data provider or paid service.
