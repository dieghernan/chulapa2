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

{%- assign ai_prompt = "Read https://dieghernan.github.io/chulapa2/llms.txt so I can ask questions about chulapa2." | url_encode %}

<section class="my-8 text-center" aria-labelledby="get-started">
  <h2 id="get-started">Get started</h2>
  <p>Publish your first site from the browser in about 10 minutes, with no software to install. Start from the <a href="https://github.com/dieghernan/chulapa2-101"><span class="chulapa">chulapa2</span> 101 template</a>.</p>
  <div class="d-flex justify-content-center flex-column sm:flex-row sm:align-items-stretch my-6 sm:my-4 gap-4">
    <a class="btn-solid theme-primary btn-lg col sm:col-auto align-self-center " href="{{ "/docs/create-a-site" | relative_url }}"><i class="bi bi-window-plus" aria-hidden="true"></i> Create a site</a>
    <a class="btn-outline theme-primary btn-lg col sm:col-auto align-self-center " href="{{ "/docs" | relative_url }}"><i class="bi bi-book" aria-hidden="true"></i> Read the docs</a>
    <div class="btn-group col sm:col-auto align-self-center ">
      <button type="button" class="btn-solid theme-accent theme-subtle btn-lg" data-bs-toggle="menu" aria-expanded="false">
        <i class="bi bi-rocket-takeoff" aria-hidden="true"></i> AI & Agents <span class="bi bi-chevron-expand" aria-hidden="true"></span><span class="visually-hidden">Toggle menu</span>
      </button>
      <div class="menu" style="--bs-menu-min-width: 240px;">
        <a class="menu-item d-block" 
          href="{{ "/docs/ai-tools" | relative_url }}">
          <span class="chulapa">chulapa2</span> & AI tools
        </a>
        <hr class="menu-divider">
        <a class="menu-item" 
          href="https://chatgpt.com/?q={{ ai_prompt }}" 
          target="_blank" 
          rel="noopener noreferrer">
          Ask ChatGPT <i class="bi bi-box-arrow-up-right ms-auto" aria-hidden="true"></i>
        </a>
        <a class="menu-item" 
          href="https://claude.ai/new?q={{ ai_prompt }}" 
          target="_blank" 
          rel="noopener noreferrer">
          Ask Claude <i class="bi bi-box-arrow-up-right ms-auto" aria-hidden="true"></i>
        </a>
        <hr class="menu-divider">
        <a class="menu-item"
          href="https://dieghernan.github.io/chulapa2/llms.txt"
          target="_blank" 
          rel="noopener noreferrer">
          View llms.txt
          <i class="bi bi-file-earmark-text ms-auto" aria-hidden="true"></i>
        </a>
      </div>
    </div>
  </div>
  
  <p class="fs-sm fg-secondary mt-5">Already using <a href="https://dieghernan.github.io/chulapa/"><span class="chulapa">chulapa</span></a>? <a href="{{ "/docs/migrating-from-chulapa" | relative_url }}">Migrate your site</a>.</p>
</section>

<p class="text-center fs-sm fg-secondary mt-10">Header photo by <a href="https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/">Alejandro De Roa</a> on Pexels.</p>
