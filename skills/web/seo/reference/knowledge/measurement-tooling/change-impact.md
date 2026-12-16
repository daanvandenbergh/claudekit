---
updated: 2026-12-16
source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide [google-starter] ; https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl [google-recrawl] ; https://support.google.com/webmasters/answer/6211453 [gsc-anomalies] ; https://status.search.google.com/ [google-status] (accessed 2026-12-16)
type: procedure
tags: [measurement, attribution, loop, search-console]
---

# Judging whether an SEO change helped

A change is only worth repeating if it measurably helped, and only judgeable if it was made alone,
recorded with its starting numbers, and given time. Without this, a recurring loop keeps "improving"
pages with no idea whether anything worked.

## Facts
- **Wait before judging.** Google: "Some changes might take effect in a few hours, others could take
  several months", and "you likely want to wait a few weeks to assess whether your work had beneficial
  effects" [google-starter]. Recrawling alone "can take anywhere from a few days to a few weeks"
  [google-recrawl]. Default: judge no sooner than 28 days after the page was recrawled (URL Inspection's
  last crawl time when available, else the change date + 28 days).
- **One change type per page per window.** A title rewrite and new internal links shipped to one page
  in the same window cannot be told apart. Record every change with its key, date, commit, type, the
  page's target queries and the 28-day numbers before it.
- **Compare like with like.** 28 days before vs 28 days after, aligned on weekdays; subtract the
  site-wide change of pages that were not touched (the control), so a seasonal or site-wide swing is
  not credited to the change.
- **Exclude polluted windows.** A window that crosses a Search Console data anomaly [gsc-anomalies] or
  an announced ranking update [google-status] is judged on what the anomaly left intact (clicks), or
  marked "inconclusive".
- **Too little data is a verdict too.** Below a few hundred impressions in either window the honest
  result is "inconclusive", never "helped".
- **Clicks and impressions first, position second.** Average position moves with the query mix; a
  page can "drop" in position while gaining clicks from new queries.
- **Close the loop.** A change that hurt gets a revert proposal (de-index class still confirmed). Two
  attempts on one page with no movement: stop and record the page as limited by authority or intent,
  not by on-page factors. Win rates per change type steer what the next run tries first.

## Related
- [search-console-performance-data](search-console-performance-data.md)
- [traffic-drop-diagnosis](traffic-drop-diagnosis.md)
- [pagespeed-field-vs-lab](pagespeed-field-vs-lab.md)
