---
layout: landingpage
title: Landing page
subtitle: First impressions last
excerpt: The landingpage layout paints the page in the hero's colors, from the header to the footer.
categories: [layouts]
tags: [layout-landingpage, header-hero, image, project-links, related]
header_type: hero
header_image: https://images.unsplash.com/photo-1776874515447-770f8c5ec63a?auto=format&fit=crop&w=1600&q=80
header_image_alt: ""
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
project_links:
  - label: Browse the skins
    url: /skins
    icon: bi bi-palette
---

The `landingpage` layout is `default` painted in the hero's colors from the
header to the footer. With a `hero` header and a photo, it makes a home
page or a product page.

```yaml
---
layout: landingpage
title: Landing page
subtitle: First impressions last
header_type: hero
header_image: https://images.unsplash.com/photo-1776874515447-770f8c5ec63a
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
---
```

`show_related` lists up to six documents that share tags with the page.
Each shared tag scores one point and the same collection one more, and a
document needs three.

<small>Header photo by [Pau Miquel Roura](https://unsplash.com/@paumiquelroura)
on [Unsplash](https://unsplash.com/photos/_NLjXi1TvWU).</small>
