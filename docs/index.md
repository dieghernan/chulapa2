---
layout: landingpage
title: '<span class="chulapa">chulapa2</span>'
subtitle: Blogs, portfolios and personal sites on Bootstrap 6
excerpt: The successor to chulapa, with 40+ skins, an Auto Themer and native light and dark modes.
header_type: splash
header_image: /assets/img/site/home.webp
header_image_alt: Light trails on a Madrid motorway at dusk, below the Cuatro Torres skyscrapers.
social_image: /assets/img/site/home-social.jpg
social_image_alt: The Cuatro Torres skyscrapers in Madrid at dusk, above a motorway with light trails.
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
include_on_search: true
project_links:
  - url: https://github.com/dieghernan/chulapa2
    icon: bi bi-github
    label: View source
  - url: /skins
    icon: bi bi-palette
    label: Browse the skins
---

<p class="callout-warning" role="note" aria-label="Warning"><strong>Prototype.</strong> <span class="chulapa">chulapa2</span> runs on the Bootstrap 6 alpha, so layouts and options may still change. Follow the progress in the <a href="https://github.com/dieghernan/chulapa2/issues/3">roadmap</a>.</p>

<p class="fs-lg text-center my-8"><span class="chulapa">chulapa2</span> is the independent successor to <a href="https://dieghernan.github.io/chulapa/"><span class="chulapa">chulapa</span></a>. It keeps the Chulapa typeface, the skins and the layouts, and rebuilds everything else on Bootstrap 6, modern CSS and vanilla JavaScript.</p>

{%- assign features = site.data.home_features %}
<section class="my-8" aria-labelledby="features">
  <h2 class="text-center mb-6" id="features">What you get</h2>
  <div class="row g-6">
    {%- for feature in features %}
    <div class="col-12 sm:col-6 lg:col-4">
      <article class="card h-100">
        <div class="card-body">
          <p class="fs-3xl fg-primary mb-3"><i class="bi {{ feature.icon }}" aria-hidden="true"></i></p>
          <h3 class="card-title h5">{{ feature.title }}</h3>
          <p class="card-text">{{ feature.text }}</p>
          {%- if feature.url %}
          <a href="{{ feature.url | relative_url }}">{{ feature.link }}</a>
          {%- endif %}
        </div>
      </article>
    </div>
    {%- endfor %}
  </div>
</section>

<section class="my-8 text-center" aria-labelledby="coming-from-chulapa">
  <h2 id="coming-from-chulapa">Coming from <span class="chulapa">chulapa</span>?</h2>
  <p>Most sites only change the theme reference and the build workflow. Your content, front matter and skin settings keep working.</p>
  <a class="btn-solid theme-primary btn-lg" href="https://github.com/dieghernan/chulapa2/blob/main/development/migrating-from-chulapa.md">Read the migration guide</a>
</section>

<p class="text-center fs-sm fg-secondary mt-10">Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</p>
