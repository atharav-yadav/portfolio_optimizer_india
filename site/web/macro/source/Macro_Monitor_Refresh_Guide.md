# The Macro Monitor

A fully static, six-tab institutional macro research terminal. The browser reads bundled, source-dated data and generates every Excel workbook locally. There are no application routes, credentials, data-service calls or scheduled requests in the published build.

## Build and update

```bash
npm ci
npm run build
```

The complete standalone app is `dist/public`. To acquire new source data and rebuild it, run this one command in Computer Code Mode:

```javascript
globalThis.macroRefreshOptions = { deploy: true };
text(await eval((await tools.js_repl({
  code: "console.log(await (await import('node:fs/promises')).readFile('/home/user/workspace/macro-monitor/script/refresh-code-mode.js', 'utf8'))"
})).stdout));
```

Run the snippet as one Code Mode command. It keeps filesystem and process work in the persistent Node runtime and invokes supported native tools through a build-time request queue, not the retired connector CLI or SDK. The acquisition pipeline validates each partition before replacing it. Failed acquisitions retain original source dates and are reported in the command log. Rebuilding never changes observation dates. Consensus discovery checks fetched, trusted release reports and accepts records only for the exact indicator, observation period, release date and unit. New periods without verified consensus display Unavailable.

Long acquisitions can yield `{running: true}` before the tool runtime's execution limit. Continue the same in-progress run by executing the snippet again with `macroRefreshOptions = { resume: true }`. Successful calls and their original collection timestamps are preserved, and the initial deployment option remains attached to that run.

Finance acquisition is serial, with at least 20 seconds between request starts and a shared 15-minute cooldown after a rate-limit response. `MACRO_FINANCE_SPACING_SECONDS` can increase the interval. These controls run only during acquisition, never in the browser.

Before computing market reactions, the CPI step checks BLS Table A and the release embargo in Eastern time. It verifies the dated archive against the current release and reads headline and core CPI separately, both monthly and annual. The release-specific official observation takes precedence over a conflicting provider value. Earlier data retain their source and no consensus is carried into a new month. Timed futures observations, when separately verified, are labeled session changes and exported separately from close-to-close reactions.

An explicitly unpublished BLS observation remains unavailable for its new reference period, even if an older period or a conflicting provider value is available. Missing annual CPI comparisons are not estimated from monthly changes, and no surprise is calculated without a numeric first-release actual.

The employment step similarly checks the official BLS report for total nonfarm payrolls, unemployment and all-private hourly earnings. It preserves reported payroll revisions with their release dates and clears prior-period consensus. Official observations remain effective through rebuilds while the finance feed is behind.

The market event window includes a Fed decision only after the central-bank partition has the statement text and a matching dated Federal Reserve release. The reaction table and workbook use previous-close to decision-day-close endpoints, not an intraday announcement window. The SEC, macro and market requests are made during research, never by the deployed app.

For core PCE, the pipeline checks the dated BEA Personal Income and Outlays release, verifies the Eastern-time embargo and separates monthly and annual core readings from headline inflation. Consensus searches distinguish reports released on the same day. When a press report does not establish the core PCE forecast, a matching historical calendar row can supply its Consensus column, never the provider's separate model forecast.

This command runs acquisition, the static build, type checking, research checks and all six workbook regression checks before redeploying `dist/public` using the existing Macro Monitor binding. Any acquisition or test failure stops automatic deployment for review. Omit `{ deploy: true }` to acquire and build without deployment. The output requires only ordinary static file serving.

## Research coverage

- Central Banks: official decision documents, full statement comparisons, calendars and published Fed SEP medians.
- Rate Path: a Treasury-implied forward-rate proxy from same-date 3M, 6M, 1Y and 2Y par yields, separate Fed year-end dots and independently quoted meeting-specific Polymarket contracts.
- Inflation & Labor: source-attributed actuals, histories and matched pre-release forecasts. Surprises use first-release actuals, not subsequent revisions.
- Cross-Asset: Treasury par curve, price and yield histories, disclosed event-window reactions and credit spreads. SPY is explicitly an ETF proxy.
- Policy & Politics: dated public developments, company SEC/transcript evidence and mapped congressional disclosure records. Exposure maps are analyst interpretation and do not establish trading motives.
- Scenario Lab: editable probabilities and shocks, with expected moves calculated only for a valid distribution. Assumptions start unassigned.

## Treasury derivation

Par yields are treated as zero yields, an explicit approximation. For a maturity T in years and yield y in percentage points, D(T) = (1 + y/200)^(-2T). D(0) = 1. The annual nominal forward rate over interval a to b is 200 × [(D(a)/D(b))^(1/[2(b-a)]) − 1].

This is not a CME/OIS or identified fed-funds policy path. No term-premium, liquidity, convexity or Treasury/fed-funds basis adjustment is made. The rates describe maturity intervals, not specific FOMC meetings. A numerical comparison with year-end SEP medians would not be like-for-like.

## Excel and source files

Every tab has a Download Excel control. Workbooks use named sheets, frozen headers, Calibri, explicit units, blue hardcoded numeric inputs, black formulas and a Sources sheet. Scenario inputs remain editable and the Treasury calculation chain contains live Excel formulas.

The Methodology dialog provides the editable source archive and this update guide. The archive contains the acquisition scripts and evidence needed to reproduce the research. No account secrets are included.

## Verification commands

```bash
npm run check
npm run test:research
npm run test:exports
```

Browser QA also covers all six downloads, tab navigation, statement modes, source links, charts, filters, scenario validation and 375px mobile layout. The app can be inspected locally with `npm start`.
