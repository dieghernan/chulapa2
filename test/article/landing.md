---
layout: landingpage
title: A landing page
subtitle: First impression is the last impression
header_type: hero
date: 2026-03-05
last_modified_at: 2026-11-20
categories: [guides]
tags: [madrid, markets, food]
show_breadcrumb: true
breadcrumb_list:
  - label: Articles
    url: /test/article/
show_date: true
show_sociallinks: true
show_author: true
show_categories: true
show_tags: true
show_related: true
author:
  name: Guest Author
  url: https://example.com/guest/
  location: Madrid
  links:
    - url: https://github.com/example
      icon: bi bi-github
      label: GitHub
cloudtag_url: /test/tags/
cloudcategory_url: /test/categories/
permalink: /test/article/landing/
published: false
---

This page shows the `hero` header with the `landingpage` layout, as in
chulapa's [landing page demo](https://dieghernan.github.io/chulapa/demo/05-landinghero).
The market opens on [Sundays and public holidays](#the-stalls).

## The stalls

| Stall | Opens | Closes |
| --- | --- | --- |
| Fruit | 08:00 | 14:00 |
| Bakery | 07:30 | 13:30 |

> Arrive early to find a table.

Check the opening hours before you go.
{: .callout-note}

Card payments may need a minimum amount.
{: .callout-warning}

```yaml
# The settings of the page
layout: landingpage
header_type: hero
```
