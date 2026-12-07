---
layout: default
title: Documentation
subtitle: Learn, use and customize <span class="chulapa">chulapa2</span>
header_type: hero
permalink: /docs
include_on_search: true
sections:
  - id: tutorial
    title: Tutorials
    text: Step-by-step lessons for your first site.
  - id: how-to
    title: How-to guides
    text: Directions for a specific task.
  - id: reference
    title: Reference
    text: Every option, key and token.
  - id: explanation
    title: Explanation
    text: How and why <span class="chulapa">chulapa2</span> works as it does.
---

The documentation follows [Diátaxis](https://diataxis.fr/): tutorials to
learn, how-to guides for a task, reference for the details and explanation
for the reasons behind the design.

{%- for section in page.sections %}
{%- assign section_docs = site.docs | where: "diataxis", section.id | sort: "order" %}
{%- if section_docs.size > 0 %}

<section aria-labelledby="{{ section.id }}">
  <h2 id="{{ section.id }}">{{ section.title }}</h2>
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
