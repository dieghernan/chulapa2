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
    sub: Learning
    diaxtasis: "Acquisition &middot; Action"
  - id: how-to
    text: Directions for a specific task.
    sub: Goals
    diaxtasis: "Application &middot; Action"
  - id: explanation
    text: How and why <span class="chulapa">chulapa2</span> works as it does.
    sub: Understanding
    diaxtasis: "Acquisition &middot; Cognition"
  - id: reference
    text: Every option, key and token.
    sub: Information
    diaxtasis: "Application &middot; Cognition"
---

Our documentation follows [Diátaxis](https://diataxis.fr/).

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
      <details class="accordion-item" name="accordion-diaxtasis" {% if section.id == "tutorials" %}open{%- endif -%}>
        <summary class="accordion-header flex-wrap">
          <div class="d-none md:d-block w-100 mb-6 f text-center text-uppercase  fg-secondary fw-light small s-xs " 
               style="letter-spacing: 0.08em;">
               {{ section.diaxtasis }}
          </div>
          <div class="d-block">
            <h2 id="{{ section.id }}" class="h4 fs-xl fg-body"><i class="bi {{ icon }} d-none md:d-inline" aria-hidden="true"></i> {{ site.series[section.id].label }}</h2>
          </div>
          <svg class="accordion-icon d-none md:d-block fg-body" 
               xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" 
               stroke-linecap="round" stroke-linejoin="round"><path d="m2 5 6 6 6-6"/>
          </svg>
          <div class="w-100 my-3 text-uppercase fw-light fg-accent" style="letter-spacing: 0.08em;">{{ section.sub }}</div>
          <div class="w-100 mt-6 fg-secondary">{{ section.text }}</div>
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

<p class="mt-10 fst-italic small fs-xs fg-secondary">Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</p>
