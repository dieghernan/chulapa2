---
title: How to cite a page
subtitle: An APA reference and a BibTeX entry
excerpt: Add a citation block with an APA reference and a BibTeX entry, and Google Scholar's meta tags.
categories: [articles]
tags: [layout-default, header-post, citation, date]
header_type: post
date: 2026-12-03
show_date: true
show_author: true
citation: true
google-scholar: true
---

`citation: true` adds "How to cite this post" after the article: an APA
reference and a BibTeX entry with a copy button. The theme takes the title,
author, date and address from the page. `google-scholar: true` also adds
Google Scholar's `citation_*` meta tags.

```yaml
---
title: How to cite a page
date: 2026-12-03
citation: true
google-scholar: true
---
```

For a journal article or a page with several authors, give `citation` a
map of CSL fields, as the
[front matter reference]({{ '/docs/front-matter' | relative_url }}#citation)
shows.
