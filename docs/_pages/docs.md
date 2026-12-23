---
title: Documentation
subtitle: Learn, use and customize <span class="chulapa">chulapa2</span>
social_image: /assets/img/site/docs-card.jpg
social_image_alt: "chulapa2 documentation: Learn, use and customize. Tutorials, how-to guides, reference and explanation."
header_image: /assets/img/site/home.webp
header_image_alt: Light trails on a Madrid motorway at dusk, below the Cuatro Torres skyscrapers.
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
header_type: hero
permalink: /docs
include_on_search: true
# Each section lists its series from _config.yml, in series order.
sections:
  - id: tutorials
    text: Build and publish your first site.
  - id: how-to
    text: Install the theme, change its look or add custom CSS.
  - id: explanation
    text: Learn how skins, color modes and the Auto Themer work.
  - id: reference
    text: Look up settings, front matter and Liquid includes.
---

Our documentation follows [Diátaxis](https://diataxis.fr/). Explore the
[demos]({{ '/demo' | relative_url }}) for working examples.

{%- include snippets/series-documents.html %}
<div class="row row-cols-1 md:row-cols-2 g-6">
{%- for section in page.sections %}
{%- include snippets/series-ordered-chapters.html id=section.id %}
{%- assign section_docs = series_chapters %}
{%- case section.id %}
  {%- when 'tutorials' %}
    {%- assign icon = "bi-mortarboard" %}
  {%- when 'how-to' %}
    {%- assign icon = "bi-tools" %}
  {%- when 'reference' %}
    {%- assign icon = "bi-book" %}
  {%- else %}
    {%- assign icon = "bi-lightbulb" %}
{%- endcase %}
{%- if section_docs.size > 0 %}
  <section class="col" aria-labelledby="{{ section.id }}">
    <div class="accordion accordion-flush theme-accent hover-lift">
      <details class="accordion-item"{% if section.id == "tutorials" %} open{% endif %}>
        <summary class="accordion-header flex-wrap">
          <h2 id="{{ section.id }}" class="h4 fs-xl fg-body mb-0">
            <i class="bi {{ icon }}" aria-hidden="true"></i> {{ site.series[section.id].label }}
          </h2>
          <svg class="accordion-icon fg-body" aria-hidden="true"
               xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor"
               stroke-linecap="round" stroke-linejoin="round"><path d="m2 5 6 6 6-6"/>
          </svg>
          <span class="w-100 mt-2 fg-secondary">{{ section.text }}</span>
        </summary>
        <div class="accordion-body p-0">
          <div class="list-group list-group-flush">
          {%- for doc in section_docs %}
            <a class="list-group-item list-group-item-action" href="{{ doc.url | relative_url }}">
            <span class="d-block fw-bold fg-body">{{ doc.title }}</span>
            <span class="d-block fs-sm fg-secondary">{{ doc.subtitle }}</span>
            </a>
          {%- endfor %}
          </div>
        </div>
      </details>
    </div>
  </section>
{%- endif %}
{%- endfor %}
</div>

## Get help

- **Questions about your site:** ask in
  [Discussions](https://github.com/dieghernan/chulapa2/discussions/categories/q-a).
- **Bugs and ideas:** [open an
  issue](https://github.com/dieghernan/chulapa2/issues/new/choose).
- **Anything private:** [send me a
  message](https://dieghernan.github.io/about#get-in-touch).

The first two are public, need a GitHub account and help other readers with
the same question.

{% include photo-credit.html id="madrid-motorway" %}
