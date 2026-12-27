---
title: Related and random
subtitle: Two carousels of documents that share tags
excerpt: Related documents ranked by shared tags, and the same documents shuffled at each build.
categories: [articles]
tags: [layout-default, header-post, image, related, random, date]
header_type: post
header_image: https://images.unsplash.com/photo-1654712780549-23e9cd6d96f8?auto=compress&fm=webp&fit=crop&w=1200&q=80
header_image_alt: ""
date: 2026-12-02
show_date: true
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
show_random: true
random_label: <h2 class="fs-xl">Shuffled at each build</h2>
---

Scroll to the end of the page for two carousels.

- `show_related` lists up to six documents that share tags with the page,
  the most related first. Each shared tag scores one point and the same
  collection one more. A document needs three points.
- `show_random` shows the same documents in an order shuffled each time the
  site is built.

```yaml
---
title: Related and random
tags: [layout-default, header-post, image, related, random, date]
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
show_random: true
random_label: <h2 class="fs-xl">Shuffled at each build</h2>
---
```

The labels take HTML, so choose the heading level that fits the page.

See the [article footer settings]({{ '/docs/front-matter' | relative_url }}#article-footer).

{% include photo-credit.html id="related-and-random" %}
