---
layout: default
title: Markdown fixture
permalink: /test/markdown/
canonical_url: //example.com/invalid-override/
published: false
categories: [demo]
tags: [layout-default, header-base]
show_breadcrumb: false
---

This fixture follows the front matter of the original Chulapa plain-page demo.

## Article content

This paragraph contains **strong text**, *emphasis*, and a [link to the home page]({{ '/' | relative_url }}).

> Block quotes keep their meaning in the generated HTML.

<div class="callout-note" role="note" aria-label="Note" markdown="1">
This callout contains more than one block.

- First item
- Second item
</div>

The `jekyll-algolia` plugin is deprecated and no longer maintained by Algolia.
Its archived documentation remains available upstream.
{: .alert .theme-warning .d-block .p-3}

| Format | Output |
| --- | --- |
| Markdown | HTML |

```html
<article>Example</article>
```
