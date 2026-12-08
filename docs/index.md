---
layout: landingpage
title: '<span class="chulapa">chulapa2</span>'
subtitle: Blogs, portfolios and personal sites on Bootstrap 6
excerpt: A Jekyll theme for blogs and personal sites, with 40+ skins, a palette generator and light and dark modes.
header_type: splash
header_image: /assets/img/site/home.webp
header_image_alt: Light trails on a Madrid motorway at dusk, below the Cuatro Torres skyscrapers.
social_image: /assets/img/site/home-card.jpg
social_image_alt: "chulapa2: Your site, your style. Blogs, portfolios and personal sites, beside the Cuatro Torres skyscrapers in Madrid at dusk."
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

**Prototype.** <span class="chulapa">chulapa2</span> runs on the Bootstrap 6 alpha, so layouts and options may still change. Follow the progress in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).
{: .callout-warning}

<span class="chulapa">chulapa2</span> is a Jekyll theme for blogs, portfolios and personal sites. Pick a ready-made skin or generate one from your own color, write in Markdown, and publish for free on GitHub Pages. It is built on Bootstrap 6, modern CSS and vanilla JavaScript.
{: .fs-lg .text-center .my-8}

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

<section class="my-8 text-center" aria-labelledby="get-started">
  <h2 id="get-started">Get started</h2>
  <p>Publish your first site from the browser in about 10 minutes, with no software to install. Start from the <a href="https://github.com/dieghernan/chulapa2-101"><span class="chulapa">chulapa2</span> 101 template</a>.</p>
  <div class="d-flex flex-wrap justify-content-center gap-3">
    <a class="btn-solid theme-primary btn-lg" href="{{ "/docs/create-a-site" | relative_url }}">Create a site</a>
    <a class="btn-outline theme-primary btn-lg" href="{{ "/docs" | relative_url }}">Read the docs</a>
  </div>
  <p class="fs-sm fg-secondary mt-5">Already using <a href="https://dieghernan.github.io/chulapa/"><span class="chulapa">chulapa</span></a>? <a href="{{ "/docs/migrating-from-chulapa" | relative_url }}">Migrate your site</a>.</p>
</section>

<p class="text-center fs-sm fg-secondary mt-10">Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</p>
