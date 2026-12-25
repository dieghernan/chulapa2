---
layout: landingpage
title: '<span class="chulapa">chulapa2</span>'
subtitle: Blogs, portfolios and personal sites on Bootstrap 6
excerpt: A Jekyll theme for blogs and personal sites, with 40+ skins, a palette generator and light and dark modes.
header_type: splash
header_image: /assets/img/site/home.webp
header_image_alt: Light trails on a Madrid motorway at dusk, below the Cuatro Torres skyscrapers.
social_image: /assets/img/site/home-card.webp
social_image_alt: "chulapa2: Your site, your style. Blogs, portfolios and personal sites, beside the Cuatro Torres skyscrapers in Madrid at dusk."
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
include_on_search: true
project_links:
  - label: Create a site
    url: /docs/create-a-site
    icon: bi bi-window-plus
  - label: Browse the skins
    url: /skins
    icon: bi bi-palette
---

<span class="chulapa">chulapa2</span> is an alpha release built on the Bootstrap 6 alpha, so layouts and options may still change. Follow the progress in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).
{: .callout-warning}

Pick one of 40+ skins or generate a palette from your own color, write in Markdown, and publish for free on GitHub Pages. <span class="chulapa">chulapa2</span> is a Jekyll theme built on Bootstrap 6, modern CSS and vanilla JavaScript.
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

<section class="my-8" aria-labelledby="examples">
  <h2 class="text-center mb-6" id="examples">Sites built with <span class="chulapa">chulapa2</span></h2>
{% include example-sites.html featured=true heading="h3" %}
  <p class="text-center mb-0"><a href="{{ '/examples' | relative_url }}">See all the examples</a></p>
</section>

<section class="my-8 text-center" aria-labelledby="get-started">
  <h2 id="get-started">Get started</h2>
  <p>Publish your first site from the browser in about 10 minutes, with no software to install. Start from the <a href="https://github.com/dieghernan/chulapa2-101"><span class="chulapa">chulapa2</span> 101 template</a>.</p>
{% include home-actions.html %}
  <div class="alert theme-inverse d-block col-12 sm:col-8 sm:offset-2 my-12">
    <p class="fs-xl">Already using <a href="https://dieghernan.github.io/chulapa/"><span class="chulapa">chulapa</span></a>?</p>
    <div class="d-grid gap-6 mt-7">
      <a class="btn-solid theme-accent btn-lg mx-auto" href="{{ "/docs/migrating-from-chulapa" | relative_url }}"><i class="bi bi-book" aria-hidden="true"></i> Migrate your site</a>
      <button class="btn-solid btn-lg theme-inverse mx-auto" type="button"
              data-chulapa-copy="npx skills add dieghernan/chulapa2 --skill chulapa-migration" hidden>
        Install <span class="chulapa">chulapa2</span> migration skill
        <i class="bi bi-copy ms-auto" aria-hidden="true"></i>
      </button>
    </div>
  </div>
</section>

{% include photo-credit.html id="madrid-motorway" %}
