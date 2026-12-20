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
show_sidetoc: true
include_on_search: true
gallery_alts:
  "/assets/img/skins/pulse.webp": "Pulse: A trace of purple"
  "/assets/img/skins/litera.webp": "Litera: The medium is the message"
  "/assets/img/skins/cerulean.webp": "Cerulean: A calm blue sky"
  "/assets/img/skins/navi.webp": "Navi: Finally we found each other"
  "/assets/img/skins/yeti.webp": "Yeti: A friendly foundation"
  "/assets/img/skins/united.webp": "United: Ubuntu orange and unique font"
  "/assets/img/skins/butterfly-dim.webp": "Butterfly Dim: A midnight butterfly"
  "/assets/img/skins/butterfly-dark.webp": "Butterfly Dark: Night, night"
  "/assets/img/skins/butterfly.webp": "Butterfly: As it should be"
  "/assets/img/skins/listen.webp": "Listen: A dark theme on spot"
  "/assets/img/skins/slate.webp": "Slate: Shades of gunmetal gray"
  "/assets/img/skins/solar.webp": "Solar: A spin on Solarized"
  "/assets/img/skins/materia.webp": "Materia: Material is the metaphor"
  "/assets/img/skins/flatly.webp": "Flatly: Flat and modern"
  "/assets/img/skins/darkly.webp": "Darkly: Flatly in night mode"
  "/assets/img/skins/media.webp": "Media: Read, write, learn, share"
  "/assets/img/skins/cyborg.webp": "Cyborg: Jet black and electric blue"
  "/assets/img/skins/skeeblu.webp": "Skeeblu: A big, blue sky and no clouds in sight"
  "/assets/img/skins/focal.webp": "Focal: Stay focus"
  "/assets/img/skins/mickie.webp": "Mickie: Like a precocious child that doesn't go away"
  "/assets/img/skins/electro.webp": "Electro: The intense, saturated blue theme with rounded buttons"
  "/assets/img/skins/minco.webp": "Minco: Unique and stylish with a readable font"
  "/assets/img/skins/monotone.webp": "Monotone: You become resigned to the monotony of one color"
  "/assets/img/skins/gitdev-dark.webp": "GitDev Dark: I develop better in the shadows"
  "/assets/img/skins/gitdev.webp": "GitDev: Happy coding"
  "/assets/img/skins/universal.webp": "Universal: Clean & stylish"
  "/assets/img/skins/academia.webp": "Academia: It purifies, it fixes, and it dignifies"
  "/assets/img/skins/towards.webp": "Towards: Data Science is great"
  "/assets/img/skins/pear.webp": "Pear: A juicy and fresh skin on nice greens"
  "/assets/img/skins/twitter-lights-out.webp": "Twitter Lights Out: Lights off, dream on"
  "/assets/img/skins/twitter-dim.webp": "Twitter Dim: A skin for night owls"
  "/assets/img/skins/wandoo.webp": "Wandoo: A pleasant theme with red primary color"
  "/assets/img/skins/preptor.webp": "Preptor: A bright, hot pink theme in good taste."
  "/assets/img/skins/lymcha.webp": "Lymcha: Like a sunny summer day in Northern Italy"
  "/assets/img/skins/graymor.webp": "Graymor: Square corners with shades of gray and sea green"
  "/assets/img/skins/twitter.webp": "Twitter: Fly high with a light skin"
  "/assets/img/skins/chulapa.webp": "Chulapa: Get lost in Madrid"
  "/assets/img/skins/sunset.webp": "Sunset: Hungover on the beach at sunrise"
  "/assets/img/skins/minty.webp": "Minty: A fresh feel"
  "/assets/img/skins/lux.webp": "LUX: A touch of class"
  "/assets/img/skins/journal.webp": "Journal: Crisp like a new sheet of paper"
  "/assets/img/skins/hollar.webp": "Hollar: A nature toned theme with big font"
  "/assets/img/skins/deeply.webp": "Deeply: A dark background theme with bold contrasting colors"
  "/assets/img/skins/sketchy.webp": "Sketchy: A hand-drawn look for mockups and mirth"
  "/assets/img/skins/quartz.webp": "Quartz: A glassmorphic layer"
  "/assets/img/skins/vapor.webp": "Vapor: A cyberpunk aesthetic"
  "/assets/img/skins/morph.webp": "Morph: A neumorphic layer"
  "/assets/img/skins/brite.webp": "Brite: Neobrutalist form"
  "/assets/img/skins/sandstone.webp": "Sandstone: A touch of warmth"
  "/assets/img/skins/versa.webp": "Versa: Versatile modern"
  "/assets/img/skins/zephyr.webp": "Zephyr: Breezy and beautiful"
  "/assets/img/skins/superhero.webp": "Superhero: The brave and the blue"
  "/assets/img/skins/lumen.webp": "Lumen: Light and shadow"
  "/assets/img/skins/spacelab.webp": "Spacelab: Silvery and sleek"
  "/assets/img/skins/simplex.webp": "Simplex: Mini and minimalist"
  "/assets/img/skins/cosmo.webp": "Cosmo: An ode to Metro"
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
{%- assign catalog_skins = catalog_skins | sort: 'name' %}

<p class="fs-lg"><strong>{{ catalog_skins.size }}</strong> skins available.</p>

<h2 id="showcase">Showcase</h2>

Click or tap the image to enlarge.

{% include snippets/carousel.html internal="skins" label="Skins preview" random="true" interval=2 controls=true photoswipe=true image_alts=page.gallery_alts %}


<h2 id="explore">Explore</h2>

<div class="row g-5 mt-9">
  {%- for skin in catalog_skins %}
  {%- assign preview_url = '/skins/demo?skin=' | append: skin.name | relative_url %}
  <div class="col-12 sm:col-6 md:col-4">
    <div class="card h-100">
      <div class="card-body text-center p-2">
        <h3 id="{{ skin.name | slugify }}" class="fs-sm card-title fw-bold mb-1">{{ skin.title }}</h3>
        <p class="card-text fs-sm fst-italic fg-secondary mb-0">
          by {{ skin.author | escape }}{% if skin.adapter %}, adapted for <span class="chulapa">chulapa</span> by {{ skin.adapter | escape }}{% endif %}
        </p>
      </div>
      <div class="card-footer text-center bg-transparent border-0 mb-2">
        <a href="{{ preview_url | escape }}" class="badge theme-primary" aria-label="Preview the {{ skin.title | strip_html | escape }} skin">Preview</a>
      </div>
      <a href="{{ preview_url | escape }}">
        <img class="card-img-bottom img-fluid" src="{{ skin.image | relative_url }}" width="960" height="540" loading="lazy" alt="{{ skin.title | strip_html | escape }} skin preview">
      </a>
    </div>
  </div>
  {%- endfor %}
</div>
