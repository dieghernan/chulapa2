---
layout: default
title: Bootstrap 6 showcase
subtitle: Preview Bootstrap components in the current site skin
header_type: hero
permalink: /skins/demo
skin_preview: true
show_sidetoc: true
h_max: 3
include_on_search: false
show_breadcrumb: true
breadcrumb_list:
  - label: Skins
    url: /skins
social_image: /assets/img/site/skins-card.webp
social_title: Skin preview
social_description: Compare the bundled chulapa2 skins on the same Bootstrap components.
series:
  - id: demos
    order: 2
  - id: appearance-previews
    order: 1
project_links:
  - label: "<span class='chulapa'>chulapa2</span> on GitHub"
    url: "https://github.com/dieghernan/chulapa2"
    icon: bi bi-github
  - label: Skin variables
    url: /variables
    icon: bi bi-sliders2-vertical
---

{% include snippets/series-chapters.html series_id="appearance-previews" %}

## Use this skin

Choose a skin and copy its settings into the `chulapa-skin` section of your
`_config.yml`. Keep your existing overrides. `use-dual-mode: true` enables the
alternate color mode, which you can try from the navbar.

## Customize and check

Check colors, links and keyboard focus with your own overrides in both modes.
See [Theming and skins]({{ '/docs/theming#skin-settings' | relative_url }}) for details.

<h2 id="skin-selector">Select a skin</h2>
<p>Pick a skin in the bar at the bottom of the screen. Compare the <a href="#bsd-navbars">Bootstrap examples</a> in the current site skin,
with Bootstrap defaults or with a bundled skin. Browse <a href="{{ '/skins' | relative_url }}">all skins</a>
to compare the thumbnails, or see the <a href="https://getbootstrap.com/docs/6.0/">Bootstrap 6 documentation</a> for component details.</p>

{% include catalog/skin-setup.md show_details=true %}

<p id="skin-preview-credit" hidden>Design by <a id="skin-preview-author"></a><span id="skin-preview-adaptation" hidden>. Adapted by <a id="skin-preview-adapter"></a></span>.</p>

{% include catalog/skin-demo.html %}
