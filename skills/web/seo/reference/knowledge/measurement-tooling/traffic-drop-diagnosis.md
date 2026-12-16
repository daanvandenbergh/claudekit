---
updated: 2026-12-16
source: https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops [google-drops] ; https://support.google.com/webmasters/answer/6211453 [gsc-anomalies] ; https://status.search.google.com/ [google-status] (accessed 2026-12-16)
type: procedure
tags: [measurement, traffic-drop, diagnosis, search-console]
---

# Diagnosing a Search traffic drop — Google's own procedure

"Why did our traffic drop?" is answered by evidence before any edit. Editing pages in response to a
seasonal dip, a reporting anomaly or a site-wide update wastes work and can make things worse.

## Facts
- **Google's causes to rule in or out:** algorithmic update, technical issues, security issues, spam
  issues (manual action), seasonality and changing interests, site moves and migrations [google-drops].
- **Rule out the data first:** check the Search Console Data anomalies page [gsc-anomalies] (e.g.
  impressions/CTR/position misreported 2025-05-13 to 2026-04-27; clicks were not affected).
- **Read the shape, in Google's order:** Performance report → date range **Last 16 months**; **Compare**
  the last 3 months with the previous period and **year over year** (seasonality); analyse each **search
  type** separately; check **average position**; open the **Pages** table to find which pages lost
  clicks [google-drops].
- **Then the cause reports:** URL Inspection and the Page indexing report (pages dropped from the
  index), Crawl Stats, Security Issues and Manual Actions; Google Trends for industry or seasonal
  interest [google-drops].
- **Match dates to updates as a hypothesis only.** A drop that coincides with an entry on Google's list
  of ranking updates [google-status] suggests, never proves, a cause. A site-wide, gradual drop across
  unrelated pages points to an update or seasonality; a sudden drop on one template points to a
  technical change (compare with the audit's drift baseline and the commits of that week).
- **Outcome:** a named, evidenced cause and the pages it hit, then normal audit fixes for technical
  causes; for an update or seasonality, no page edits, only the content-quality checks.

## Related
- [search-console-performance-data](search-console-performance-data.md)
- [change-impact](change-impact.md)
- [gsc-verify-reports](gsc-verify-reports.md)
