---
title: Post header
subtitle: Dates, author card and random reading
excerpt: A post header with dates, the site author's card and random documents.
categories: [articles]
tags: [layout-default, header-post, image, author, date, random]
header_type: post
header_image: https://images.unsplash.com/photo-1768988799508-50401910c300?auto=format&fit=crop&w=1600&q=80
header_image_alt: The Tío Pepe neon sign lit up at night
date: 2026-11-26
last_modified_at: 2026-12-07
show_date: true
show_sociallinks: true
show_author: true
show_random: true
random_label: <h2 class="fs-xl">More demos</h2>
---

The `post` header puts the banner under the title, as on a blog post.
`show_date` writes `date` and `last_modified_at` in the page language, and
`show_author` adds the author card beside the article. Without an `author`
in the front matter, the card shows the site author.

```yaml
---
title: Post header
header_type: post
header_image: https://images.unsplash.com/photo-1768988799508-50401910c300
date: 2026-11-26
last_modified_at: 2026-12-07
show_date: true
show_author: true
show_random: true
random_label: <h2 class="fs-xl">More demos</h2>
---
```

`show_random` closes the page with a carousel of related documents, in an
order shuffled at each build. Related documents share tags with the page:
this one shares `layout-default` and `header-post` with other demos.

<small>Header photo by [Alinson Torres](https://unsplash.com/@alinsontf) on
[Unsplash](https://unsplash.com/photos/KCpE1EGGj6g).</small>
