---
title: Mermaid diagrams
subtitle: Flowcharts and sequence diagrams from Markdown
excerpt: Mermaid draws flowcharts and sequence diagrams from code blocks, in the skin's colors.
categories: [rich-content]
tags: [layout-default, header-base, mermaid, diagrams]
header_type: base
show_toc: true
mermaid: true
series:
  - id: rich-content
    order: 1
---

{% include snippets/series-chapters.html %}

The panel above comes from `snippets/series-chapters.html`. This demo and
the next two form the `rich-content` series, set in `_config.yml` and joined
with `series` in each page's front matter.

`mermaid: true` loads [Mermaid](https://mermaid.js.org/) for the page. Each
code block marked `mermaid` becomes a diagram in the skin's colors, and
redraws when the color mode changes. See the
[diagram guide]({{ '/docs/rich-content' | relative_url }}#diagrams).

```yaml
---
title: Mermaid diagrams
mermaid: true
---
```

## Flowchart

{% capture flowchart_source %}
```mermaid
flowchart LR
  accTitle: Publishing a post
  accDescr: Write a draft, preview it, and publish it when the review passes.
  A[Write the draft] --> B[Preview it]
  B --> C{Ready?}
  C -->|Yes| D[Publish]
  C -->|No| A
```
{% endcapture %}

{{ flowchart_source | markdownify }}

{% include demo-source.html code=flowchart_source label="View flowchart source" %}

## Sequence diagram

{% capture sequence_source %}
```mermaid
sequenceDiagram
  accTitle: Building the site
  accDescr: GitHub Actions builds the site with Jekyll and publishes it on GitHub Pages.
  participant You
  participant Actions as GitHub Actions
  participant Pages as GitHub Pages
  You->>Actions: Push a commit
  Actions->>Actions: Build with Jekyll
  Actions->>Pages: Deploy the site
  Pages-->>You: The site is live
```
{% endcapture %}

{{ sequence_source | markdownify }}

{% include demo-source.html code=sequence_source label="View sequence diagram source" %}

Give each diagram an `accTitle` and an `accDescr`, so screen readers can
describe it.
