---
updated: 2026-12-16
source: https://developers.google.com/search/docs/essentials/spam-policies [google-spam] (accessed 2026-12-16)
type: reference
tags: [spam, manual-action, hacked, redirects, content-eeat]
---

# Spam-policy violations an audit can probe for

Most of Google's spam policies describe behaviour a site's own code can exhibit — sometimes by
accident, sometimes injected by an attacker or a third-party script. Each is a manual-action or
demotion risk, so finding one is High even when no one meant it.

## Facts
- **Hidden text and link abuse:** "placing content on a page in a way solely to manipulate" search
  [google-spam]. Probe: text or links hidden by CSS (`display:none`, off-screen, zero size, text
  colour equal to the background) that are not part of an interactive UI (menus, tabs, accordions and
  screen-reader-only labels are fine); links hidden in tiny or invisible elements.
- **Sneaky redirects:** redirecting "maliciously in order to either show users and search engines
  different content" [google-spam]. Probe: redirects that differ by user agent, by referrer (search
  visitors only) or after a JavaScript delay; compare a crawler-UA fetch with a browser fetch.
- **Back button hijacking:** listed under *Malicious practices*: a site "interferes with user browser
  navigation by manipulating the browser history" [google-spam]. Probe: `history.pushState` /
  `replaceState` calls on load or on leave that insert entries the visitor did not navigate to, or a
  `popstate` handler that sends Back somewhere else.
- **Hacked content and content injection:** content "placed on a site without permission"; injection
  can add "hidden links or hidden text to a page by using CSS or HTML" [google-spam]. Probe: outbound
  links to unrelated (pharma, casino, loan) domains, script tags from unknown hosts, pages the routing
  does not define, and a crawler-UA fetch that differs from the browser fetch.
- **Machine-generated traffic:** automated queries to Google, including "scraping results for
  rank-checking purposes" [google-spam] — relevant to the audit's own tooling, which never does it.
- **Hidden instructions aimed at AI systems** (text meant for a model and invisible to people) are the
  same hidden-text family; detecting them is a finding, adding them is never a fix.
- **Fix posture:** flag with evidence; removal of injected or hidden content is confirmed with the
  owner (it may be intended UI), and a confirmed hack is an incident beyond SEO (clean, patch, then
  request review in Search Console's Manual Actions or Security Issues report).

## Related
- [scaled-content-site-reputation-spam](scaled-content-site-reputation-spam.md)
- [helpful-people-first-content](helpful-people-first-content.md)
