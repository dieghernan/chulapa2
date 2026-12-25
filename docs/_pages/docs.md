---
title: Documentation
subtitle: Learn, use and customize <span class="chulapa">chulapa2</span>
social_image: /assets/img/site/docs-card.webp
social_image_alt: "chulapa2 documentation: Learn, use and customize. Tutorials, how-to guides, reference and explanation."
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
header_type: post
permalink: /docs
include_on_search: true
# Two columns of sections. Each lists its series from _config.yml, in order.
columns:
  - - id: tutorials
      icon: bi-mortarboard
      text: Build and publish your first site.
    - id: how-to
      icon: bi-tools
      text: Install the theme, change its look or add custom CSS.
  - - id: reference
      icon: bi-book
      text: Look up settings, front matter and Liquid includes.
    - id: explanation
      icon: bi-lightbulb
      text: Learn how skins, color modes and the Auto Themer work.
---

New here? [Create a site]({{ '/docs/create-a-site' | relative_url }}) in about ten minutes, with no
software to install. For working examples, see the
[demos]({{ '/demo' | relative_url }}).

{%- include snippets/series-documents.html %}
<div class="row row-cols-1 md:row-cols-2 g-6">
{%- for column in page.columns %}
  <div class="col">
  {%- for section in column %}
  {%- include snippets/series-ordered-chapters.html id=section.id %}
    <section class="mb-6" aria-labelledby="{{ section.id }}">
      <h2 class="fs-xl mb-1" id="{{ section.id }}"><i class="bi {{ section.icon }} me-1" aria-hidden="true"></i> {{ site.series[section.id].label }}</h2>
      <p class="fg-secondary mb-2">{{ section.text }}</p>
      <ul class="list-unstyled mb-0">
      {%- for doc in series_chapters %}
        <li class="py-1"><a href="{{ doc.url | relative_url }}">{{ doc.title }}</a></li>
      {%- endfor %}
      </ul>
    </section>
  {%- endfor %}
  </div>
{%- endfor %}
</div>

## Get help

- **Questions about your site:** ask in
  [Discussions](https://github.com/dieghernan/chulapa2/discussions/categories/q-a).
- **Bugs and ideas:** [open an
  issue](https://github.com/dieghernan/chulapa2/issues/new/choose).
- **Anything private:** use the form below.

The first two are public, need a GitHub account and help other readers with
the same question.

{% include custom/contact.html %}
