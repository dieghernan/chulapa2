---
title: A guest author without avatar
subtitle: The author card with only a name and links
excerpt: The author card when the guest has no avatar and no location.
categories: [authors]
tags: [layout-default, header-base, author, author-guest, date]
header_type: base
date: 2026-12-01
show_date: true
show_author: true
author:
  name: Octocat
  links:
    - url: https://github.com/github
      icon: bi bi-github
      label: GitHub
    - url: octocat@example.com
      icon: bi bi-envelope
      label: Email
---

Every `author` key except `name` is optional. Without `avatar` and
`location`, the card shows the name and the links.
See the [author settings]({{ '/docs/front-matter' | relative_url }}#article-header).

```yaml
---
title: A guest author without avatar
show_author: true
author:
  name: Octocat
  links:
    - url: https://github.com/github
      icon: bi bi-github
      label: GitHub
    - url: octocat@example.com
      icon: bi bi-envelope
      label: Email
---
```
