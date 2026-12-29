---
title: Search this blog with Hugo
date: 2026-12-09
tags: ["abstractnonsense.xyz", "hugo"]
---

I like to keep an eye on the release pages for software that I use frequently. So I was delighted to learn that as of [Hugo v0.172.0](https://github.com/gohugoio/hugo/releases/tag/v0.172.0), you can now create a lightweight search index as a build step using the Hugo binary. I've been considering adding something akin to this [for a while](https://github.com/stochastical/abstractnonsense/issues/42), but I like to keep my dependencies lean and avoid any discrepancies between local development and my Cloudflare build and deployment. Having Hugo bundle it natively resolves that!

You should now see a search button in the navigation bar. It supports search across titles and body content throughout the site, and allows filtering by [tags]({{< relref "/tags" >}}). There's a minimal amount of JS required to handle the search-bar UI affordances, but it's progressively enhanced (so shouldn't break the site without JS). The search index itself is built server-side, and should only be loaded on-demand (it's a few hundred kB).

If you notice any UI glitches, let me know!

_Disclaimer_: I sketched out the first implementation and handed over to Claude to polish it up. As in my [AI usage policy]({{< relref "/ai" >}}), I'm not averse to using AI for site-maintenance and boilerplate.
