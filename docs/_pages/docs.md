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
    diaxtasis: Learning
    axis: Acquisition
    nrow: 1
  - id: how-to
    text: Directions for a specific task.
    diaxtasis: Goals
    axis: Application
    nrow: 1
  - id: explanation
    text: How and why <span class="chulapa">chulapa2</span> works as it does.
    diaxtasis: Understanding
    axis: '<i class="bi bi-arrow-up" aria-hidden="true"></i> Action'
  - id: reference
    text: Every option, key and token.
    diaxtasis: Information
    axis: 'Cognition <i class="bi bi-arrow-down" aria-hidden="true"></i>'
---

Our documentation follows [Diátaxis](https://diataxis.fr/).
{: .callout-note role="note" aria-label="Note"}

{%- include snippets/series-documents.html %}
<div class="row row-cols-1 md:row-cols-2 g-4">
{%- for section in page.sections %}
{%- include snippets/series-ordered-chapters.html id=section.id %}
{%- assign section_docs = series_chapters %}
{% case section.id %}
  {% when 'tutorials' %}
    {% assign icon = "bi-mortarboard" %}
  {% when 'how-to' %}
    {% assign icon = "bi-tools" %}
  {% when 'reference' %}
    {% assign icon = "bi-book" %}
  {% else %}
    {% assign icon = "bi-lightbulb" %}
{% endcase %}
{%- if section_docs.size > 0 %}
  <div class="col">
    <div class="card border-0">
      <div class="card-body px-0 md:py-0">
        {% if section.nrow == 1 %}
        <div class="d-none md:d-block">
        <div class="text-center fs-sm fg-secondary">{{ section.axis }}</div>
        </div>
        {% else %}
        <div class="d-none md:d-flex">
        {% if section.id == "explanation" %}
        <div class="flex-grow-1 fg-secondary pe-4 align-self-center"><hr></div>
        {% endif %}
        <div class="fs-sm fg-secondary align-self-center">{{ section.axis }}</div>
        {% if section.id == "reference" %}
        <div class="flex-grow-1 fg-secondary ps-4 align-self-center"><hr></div>
        {% endif %}
        </div>
        {% endif %}
        <div class="accordion accordion-flush hover-lift">
          <details class="accordion-item" name="accordion-diaxtasis" {% if section.id == "tutorials" %}open{%- endif -%}>
          <summary class="accordion-header flex-wrap">
          <div class="d-block"><h2 class="h4 fs-xl fg-body"><i class="bi {{ icon }}" aria-hidden="true"></i> {{ site.series[section.id].label }}</h2></div>
          <svg class="accordion-icon fg-body" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m2 5 6 6 6-6"/></svg>
          <div class="w-100 fg-accent text-uppercase fw-light fs-sm mt-3" style="letter-spacing: 0.1em;">{{ section.diaxtasis }}</div>
          <div class="w-100 fg-secondary mt-3">{{ section.text }}</div>
          </summary>
          <div class="accordion-body list-group list-group-flush">
          {%- for doc in section_docs %}
            <a class="list-group-item list-group-item-action" href="{{ doc.url | relative_url }}">
            <span class="d-block fw-bold fg-body">{{ doc.title }}</span>
            <span class="d-block fs-sm fg-secondary">{{ doc.subtitle }}</span>
            </a>
          {%- endfor %}
          </div>
          </details>
        </div>
      </div>
    </div>
  </div>
{%- endif %}
{%- endfor %}
</div>

<p class="small fs-xs fst-italic fg-3 mt-10">Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</p>
