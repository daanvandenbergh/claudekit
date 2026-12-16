---
updated: 2026-12-16
source: https://developers.google.com/webmaster-tools/v1/searchanalytics/query [gsc-sa-query] ; https://developers.google.com/webmaster-tools/limits [gsc-limits] ; https://support.google.com/webmasters/answer/6211453 [gsc-anomalies] ; https://developers.google.com/search/docs/essentials/spam-policies [google-spam] (accessed 2026-12-16)
type: procedure
tags: [measurement, search-console, performance, evidence-tier-3, loop]
---

# Search Console performance data — the owner's own evidence tier (Tier 3)

The owner's Search Console data (queries × pages × clicks / impressions / CTR / position, plus URL
Inspection) is the only free, first-party evidence of how Google actually treats the site. It turns
"what could be wrong" into "what is worth fixing first". The audit reads it only through the owner's
own access, never through a third-party server, and never invents a number it did not measure.

## Facts
- **Access routes, best first:** (1) the Search Console API with credentials the owner configured
  themselves (OAuth or a service account added as a property user); read-only scope
  `https://www.googleapis.com/auth/webmasters.readonly` is enough [gsc-sa-query]; (2) the owner's
  signed-in browser, reading or exporting the Performance and Page indexing reports; (3) an export
  the owner drops into the project (e.g. `.agentstore/seo/gsc/`). Never ask for a token or password in
  chat, never print one, never route the data through a hosted service.
- **The API returns top rows, not every row:** "does not guarantee to return all data rows but rather
  top ones". `rowLimit` is 1-25,000 (default 1,000); page with `startRow` [gsc-sa-query]. Treat long-tail
  totals as a floor, not a census.
- **Fresh vs final data:** `dataState` `final` (the default) returns finalized data only; `all` adds
  fresh, still-changing data; `hourly_all` adds an hourly breakdown [gsc-sa-query]. Judge changes on
  `final` data.
- **Quotas:** URL Inspection is limited to **2,000 calls a day and 600 a minute per site**; Search
  Analytics to 1,200 queries a minute per site and per user [gsc-limits]. Sample one URL per template
  class and rotate the rest across runs; a URL not inspected is "not verified", never "indexed".
- **Known data anomaly:** a logging error misreported **impressions, CTR and average position from
  2025-05-13 until 2026-04-27** (resolved; **clicks were not affected**) [gsc-anomalies]. Any
  before/after window or trend crossing that range is judged on clicks only. Check the Data anomalies
  page for newer entries before comparing periods.
- **Never scrape Google's results to check rankings.** Google's spam policies list "scraping results
  for rank-checking purposes" under *Machine-generated traffic* [google-spam]. Positions come from
  Search Console, not from automated SERP fetches; a handful of manual lookups (keyword research) is
  the ceiling.
- **Position bands and CTR curves are heuristics, not Google numbers.** "Positions ~5-20" as the
  near-page-one band is a working rule of thumb, and Google publishes no expected-CTR-by-position
  curve. Compare a page's CTR with **the site's own CTR at a similar position**, on non-brand queries,
  never with an industry table.
- **Store aggregates, not exports.** Keep only the per-page / per-query numbers a later run needs to
  judge a change (28-day totals, dates). The state directory may be committed, so never store
  credentials, raw exports or personal data.

## Related
- [gsc-verify-reports](gsc-verify-reports.md)
- [change-impact](change-impact.md)
- [traffic-drop-diagnosis](traffic-drop-diagnosis.md)
- [architecture/internal-link-suggestions](../architecture/internal-link-suggestions.md)
