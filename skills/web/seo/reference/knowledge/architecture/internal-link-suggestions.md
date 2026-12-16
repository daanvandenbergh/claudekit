---
updated: 2026-12-16
source: https://developers.google.com/search/docs/crawling-indexing/links-crawlable [google-links] ; https://developers.google.com/search/docs/appearance/ranking-systems-guide [google-ranking-systems] ; https://zyppy.com/seo/internal-links-study/ [zyppy-2022] (accessed 2026-12-16)
type: procedure
tags: [architecture, internal-linking, loop, search-console]
---

# Suggesting internal links from data — and why there is no target count

Which link to add is a data question: which page needs links, which existing page can honestly link
to it, and with what words already on that page. There is no number of links to hit.

## Facts
- **No count target exists.** Google: "There's no magical ideal number of links a given page should
  contain. However, if you think it's too much, then it probably is" [google-links]. The popular "~40
  internal links" figure comes from a 2022 vendor correlation study of links pointing **to** a URL
  (pages with 40-44 inbound internal links averaged more clicks, reversing past ~45-50), which calls
  itself mostly correlation [zyppy-2022; confidence: low — one vendor study]. Neither it nor "3-10 links
  per 1,000 words" nor "at least 3 inbound links" is a Google rule.
- **What Google does state:** only `<a href>` links are crawled; anchors should be descriptive; "Every
  page you care about should have a link from at least one other page on your site" [google-links];
  PageRank "continues to be part of our core ranking systems" [google-ranking-systems].
- **Count contextual links apart from navigation.** A menu or footer link repeats on every page of a
  template and says nothing about which page matters more. Count inbound links from main content
  separately; a page reachable only through the menu, the footer or the sitemap is thinly linked.
- **Pages that need links:** indexable, canonical, 200 pages with few contextual inbound links whose
  value is known: pages the owner names as important (they sell, they convert), pages with Search
  Console impressions at positions ~5-20, new pages, and orphans. An internal PageRank by power
  iteration over the rendered link graph is a useful model of where link value pools, not Google's
  number.
- **Pages to link from:** related, well-linked pages whose own text already mentions one of the target's
  queries or its H1 terms (a local text search over the crawled pages) and that do not link to it yet.
- **Anchors:** wrap a phrase already on the source page (Tier A: no new copy); writing a new sentence to
  carry the link is generated text (Tier B). Varied, descriptive anchors; never `nofollow` internal
  links; a few new links per source page, not a sweep.
- **Lists that age out:** "newest N posts" boxes and index pages that show only a first batch behind a
  JavaScript "load more" button leave older pages with fewer crawlable links every week. Prefer
  relevance-ranked related links and a crawlable link (paginated `<a href>` or a plain list) to every
  item.
- **Record and judge:** each added source → target pair goes into the change ledger and is judged like
  any change (see change-impact).

## Related
- [internal-linking](internal-linking.md)
- [site-structure-depth](site-structure-depth.md)
- [pagination](pagination.md)
- [measurement-tooling/search-console-performance-data](../measurement-tooling/search-console-performance-data.md)
- [measurement-tooling/change-impact](../measurement-tooling/change-impact.md)
