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
    text: Step-by-step lessons for your first site.
  - id: how-to
    text: Directions for a specific task.
  - id: reference
    text: Every option, key and token.
  - id: explanation
    text: How and why <span class="chulapa">chulapa2</span> works as it does.
---

The documentation follows [Diátaxis](https://diataxis.fr/): tutorials to
learn, how-to guides for a task, reference for the details and explanation
for the reasons behind the design.

<small>Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</small>

{%- include snippets/series-documents.html %}
{%- for section in page.sections %}
{%- include snippets/series-ordered-chapters.html id=section.id %}
{%- assign section_docs = series_chapters %}
{%- if section_docs.size > 0 %}

<section aria-labelledby="{{ section.id }}">
  <h2 id="{{ section.id }}">{{ site.series[section.id].label }}</h2>
  <p class="fg-secondary">{{ section.text }}</p>
  <div class="list-group mb-8">
    {%- for doc in section_docs %}
    <a class="list-group-item list-group-item-action" href="{{ doc.url | relative_url }}">
      <span class="d-block fw-bold">{{ doc.title }}</span>
      <span class="d-block fs-sm fg-secondary">{{ doc.subtitle }}</span>
    </a>
    {%- endfor %}
  </div>
</section>
{%- endif %}
{%- endfor %}
