---
title: Page with an image
subtitle: A base header with a banner and share links
excerpt: A base header with a banner image, share links and badges.
categories: [layouts]
tags: [layout-default, header-base, image, share-links]
header_type: base
header_image: https://images.unsplash.com/photo-1790036152953-bf239bcddb7f?auto=compress&fm=webp&fit=crop&w=1200&q=80
header_image_alt: Ornate brick tower with a spire and balconies in Madrid
show_sociallinks: true
---

A `base` header shows `header_image` as a banner above the title. Describe
the photo in `header_image_alt`, or leave it empty when the image is only
decoration.

```yaml
---
title: Page with an image
subtitle: A base header with a banner and share links
header_type: base
header_image: https://images.unsplash.com/photo-1790036152953-bf239bcddb7f
header_image_alt: Ornate brick tower with a spire and balconies in Madrid
show_sociallinks: true
show_tags: true
show_categories: true
show_bottomnavs: true
---
```

`show_sociallinks` adds the share links above the article. `show_tags` and
`show_categories` add the badges after it, and `show_bottomnavs` links the
previous and next documents of the collection.

See the [header settings]({{ '/docs/front-matter' | relative_url }}#header).

{% include photo-credit.html id="page-with-image" %}
