---
title: A guest author
subtitle: A splash header and an author of its own
excerpt: A page by a guest author, with avatar, location and profile links, under a splash header.
categories: [authors]
tags: [layout-default, header-splash, image, project-links, author, author-guest, date]
header_type: splash
header_image: https://images.unsplash.com/photo-1787644138943-b28c976eb6c1?auto=compress&fm=webp&fit=crop&w=1200&q=80
header_image_alt: ""
date: 2026-11-30
show_date: true
show_author: true
show_sociallinks: true
project_links:
  - label: Visit Octocat on GitHub
    url: https://github.com/octocat
    icon: bi bi-github
author:
  name: Octocat
  url: https://github.com/octocat
  avatar: https://github.com/octocat.png
  location: San Francisco, CA, United States
  links:
    - url: https://github.com/github
      icon: bi bi-github
      label: GitHub
    - url: https://www.linkedin.com/company/github
      icon: bi bi-linkedin
      label: LinkedIn
    - url: octocat@example.com
      icon: bi bi-envelope
      label: Email
---

A `splash` header covers the top of the page with a photo. An `author` in
the front matter replaces the site author for this page: the card beside
the article, the feeds and the structured data name the guest.

```yaml
---
title: A guest author
header_type: splash
header_image: https://images.unsplash.com/photo-1787644138943-b28c976eb6c1
show_author: true
author:
  name: Octocat
  url: https://github.com/octocat
  avatar: https://github.com/octocat.png
  location: San Francisco, CA, United States
  links:
    - url: https://github.com/github
      icon: bi bi-github
      label: GitHub
    - url: octocat@example.com
      icon: bi bi-envelope
      label: Email
---
```

A link `url` without `:` or `/`, such as `octocat@example.com`, becomes an
email link. The [next demo]({{ '/demo/07-guest-author-without-avatar' | relative_url }}) shows a card
with only a name and links.

See the [author settings]({{ '/docs/front-matter' | relative_url }}#article-header).

{% include photo-credit.html id="guest-author" %}
