---
layout: default
title: <span class="chulapa">chulapa2</span> skins
subtitle: Preview the bundled skins with the same sample content
header_image: /assets/img/site/home.webp
header_image_alt: Light trails on a Madrid motorway at dusk, below the Cuatro Torres skyscrapers.
social_image: /assets/img/site/skins-card.jpg
social_image_alt: "chulapa2 skins: Pick your look. 40+ skins in light and dark, or a palette from your color."
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
header_type: hero
permalink: /skins
include_on_search: true
---

<span class="chulapa">chulapa2</span> bundles the skins of <span class="chulapa">chulapa</span>, from
[Bootswatch](https://bootswatch.com/), [TopHat](https://themesguide.github.io/top-hat/dist/)
and other contributors. Each image shows the same sample content, so you can
compare colors, typography and components. Open a preview for the settings
and interactive examples, and use the skin selector there to switch skins.
To see the colors and fonts behind a skin, open the
[skin variables explorer]({{ '/variables' | relative_url }}).

{% include photo-credit.html id="madrid-motorway" %}

{% assign catalog_skins = '' | split: ',' %}
{%- for entry in site.data.skin_catalog -%}
  {%- assign catalog_skins = catalog_skins | push: entry[1] -%}
{%- endfor -%}
{%- assign catalog_skins = catalog_skins | sample: catalog_skins.size %}

<p class="fs-lg"><strong>{{ catalog_skins.size }}</strong> skins available.</p>

<div class="row g-5">
  {%- for skin in catalog_skins %}
  {%- assign preview_url = '/skins/demo?skin=' | append: skin.name | relative_url %}
  <div class="col-12 sm:col-6 md:col-4">
    <div class="card h-100">
      <a href="{{ preview_url | escape }}">
        <img class="card-img-top img-fluid" src="{{ skin.image | relative_url }}" width="960" height="540" loading="lazy" alt="{{ skin.title | strip_html | escape }} skin preview">
      </a>
      <div class="card-body text-center">
        <p class="card-title fw-bold mb-1">{{ skin.title }}</p>
        <p class="card-text fs-sm fst-italic fg-secondary mb-0">
          by {{ skin.author | escape }}{% if skin.adapter %}, adapted for <span class="chulapa">chulapa</span> by {{ skin.adapter | escape }}{% endif %}
        </p>
      </div>
      <div class="card-footer text-center bg-transparent border-0 pb-5">
        <a href="{{ preview_url | escape }}" class="btn btn-solid theme-primary btn-sm" aria-label="Preview the {{ skin.title | strip_html | escape }} skin">Preview</a>
      </div>
    </div>
  </div>
  {%- endfor %}
</div>
