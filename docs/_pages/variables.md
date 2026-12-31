---
layout: default
title: Skin variables
subtitle: Explore the colors, typography and spacing behind each skin
description: >-
  Inspect resolved CSS variables for bundled chulapa2 skins in light and dark
  mode, and copy matching colors and fonts for Disfora.
header_type: base
permalink: /variables
skin_preview: true
include_on_search: true
show_sidetoc: true
h_max: 2
social_title: Skin variables · chulapa2
social_image: /assets/img/site/skins-card.webp
social_image_alt: "chulapa2 skins: Pick your look. 50+ skins in light and dark, or a palette from your color."
social_image_width: 1200
social_image_height: 630
social_image_type: image/webp
show_breadcrumb: true
breadcrumb_list:
  - label: Skins
    url: /skins
series:
  - id: appearance-previews
    order: 3
---

{% include snippets/series-chapters.html series_id="appearance-previews" %}

Choose a bundled skin in the bar at the bottom of the screen to see its resolved CSS variables, or compare it
with Bootstrap defaults and the current documentation site skin. Use the
color mode menu in the site navigation to inspect light and dark values.
The links below carry your skin choice to the other previews.

{% include catalog/skin-setup.md variables=true %}

<noscript><p>Enable JavaScript to inspect the resolved values.</p></noscript>

{% assign colors = 'Page background|bg-body,Page text|fg-body,Raised surface|bg-1,Muted text|fg-3,Link|link-color,Link hover|link-hover-color,Border|border-color,Code text|code-color' | split: ',' %}
{% assign theme_colors = 'Primary|primary-base,Accent|accent-base,Secondary|secondary-base,Success|success-base,Danger|danger-base,Warning|warning-base,Info|info-base,Inverse|inverse-base' | split: ',' %}
{% assign primary_colors = 'Solid primary|primary-bg,Text on solid primary|primary-contrast,Subtle primary|primary-bg-subtle,Text on subtle primary|primary-fg' | split: ',' %}
{% assign fonts = 'Body font|body-font-family|font-family,Heading font|heading-font-family|font-family,Monospace font|font-mono|font-family,Body font size|body-font-size|font-size,Body line height|body-line-height|line-height,Heading weight|heading-font-weight|font-weight' | split: ',' %}
{% assign lengths = 'Border width|border-width|border-top-width,Small corner radius|radius-3|border-top-left-radius,Large corner radius|radius-5|border-top-left-radius,Small spacing|spacer-3|padding-top,Medium spacing|spacer-5|padding-top' | split: ',' %}
{% assign disfora_colors = 'Surface|bg-body|fg-body,Surface alt|bg-1|fg-1,Accent|primary-fg-emphasis|bg-body,Fill|fg-body|bg-body' | split: ',' %}
{% assign disfora_corners = 'Cards|card,Buttons|button,Inputs|input,Avatars|avatar,Menus|menu' | split: ',' %}

<div id="skin-variables" hidden>
  <p>Color mode <strong data-skin-mode></strong></p>

  <h2 id="colors">Colors</h2>
  <p>Select any hex value to copy it. Use the variable name in custom CSS
    when you want the color to follow the skin and color mode. To change
    a value in your site's configuration, see
    <a href="{{ '/docs/theming#configure-tokens' | relative_url }}">Configure tokens</a>.</p>
  <p>Base colors define the palette. The primary roles show how it is used.
    For example, pair <code>--bs-primary-bg</code> with
    <code>--bs-primary-contrast</code> for a solid primary button.</p>
  {% assign color_groups = 'Page and content,Theme base colors,Primary roles' | split: ',' %}
  {% for heading in color_groups %}
    {% case forloop.index %}
      {% when 1 %}{% assign palette = colors %}
      {% when 2 %}{% assign palette = theme_colors %}
      {% when 3 %}{% assign palette = primary_colors %}
    {% endcase %}
  <h3>{{ heading }}</h3>
  <div class="row g-2 mb-5">
    {% for entry in palette %}
      {% assign color = entry | split: '|' %}
      <div class="col-12 sm:col-6">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border rounded p-2 h-100">
          <div>
            <strong>{{ color[0] }}</strong>
            <code class="d-block">--bs-{{ color[1] }}</code>
          </div>
          <button type="button" class="btn btn-outline btn-sm d-inline-flex align-items-center gap-1"
                  data-copy-skin="{{ color[0] }}" data-chulapa-copy="">
            <span class="border rounded p-2" data-color-swatch aria-hidden="true"></span>
            <code class="fg-reset" data-skin-value="--bs-{{ color[1] }}" data-css-property="background-color"></code>
            <i class="bi bi-copy" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    {% endfor %}
  </div>
  {% endfor %}

  <h2 id="typography">Typography</h2>
  <div class="border rounded-5 p-4 mb-4 bg-1">
    <p class="h4">A heading in the selected skin</p>
    <p>Body text uses the skin's font stack, size and line height.</p>
    <p class="mb-0"><code>font-family: var(--bs-font-mono);</code></p>
  </div>
  <dl>
    {% for entry in fonts %}
      {% assign font = entry | split: '|' %}
      <dt>{{ font[0] }} <code class="fw-normal">--bs-{{ font[1] }}</code></dt>
      <dd><code class="text-break" data-skin-value="--bs-{{ font[1] }}" data-css-property="{{ font[2] }}"></code></dd>
    {% endfor %}
  </dl>

  <h2 id="borders-and-spacing">Borders and spacing</h2>
  <p>The preview above uses the skin's default border width, large corner
    radius and the same spacing scale as the rest of the site.</p>
  <dl>
    {% for entry in lengths %}
      {% assign length = entry | split: '|' %}
      <dt>{{ length[0] }} <code class="fw-normal">--bs-{{ length[1] }}</code></dt>
      <dd><code data-skin-value="--bs-{{ length[1] }}" data-css-property="{{ length[2] }}"></code></dd>
    {% endfor %}
  </dl>

  <h2 id="disfora">Match a Disfora widget</h2>
  <p><span class="chulapa">chulapa2</span> styles the Disfora widget with
    these values. If you set <code>comments.disfora.theme_styles: false</code>,
    open <a href="https://disfora.com/docs/styles">Styles</a> in your Disfora
    project and copy the suggested values into the matching fields. If the
    dashboard offers separate light and dark palettes, select the same mode
    on both pages and repeat for the other mode. Check the widget in Disfora's
    live preview, then save your styles.</p>
  <p>If you use the Auto Themer or override a skin on your site, use the
    computed styles from your own site to match those settings.</p>
  <table class="table table-sm align-middle">
    <caption class="visually-hidden">Suggested Disfora colors for the selected skin and color mode</caption>
    <thead>
      <tr>
        <th scope="col">Colour</th>
        <th scope="col">Background</th>
        <th scope="col">Text on it</th>
      </tr>
    </thead>
    <tbody>
      {% for entry in disfora_colors %}
        {% assign pair = entry | split: '|' %}
        <tr data-disfora-pair>
          <th scope="row">
            {{ pair[0] }}
            <small class="d-block fw-normal" data-disfora-contrast></small>
          </th>
          {% for field in pair offset:1 %}
            {% assign label = 'Text on ' | append: pair[0] %}
            {% if forloop.first %}{% assign label = pair[0] | append: ' background' %}{% endif %}
            <td>
              <button type="button" class="btn btn-outline btn-sm text-nowrap" data-copy-skin="{{ label }}" data-chulapa-copy="">
                <code class="fg-reset" data-skin-value="--bs-{{ field }}" data-css-property="background-color"></code>
                <i class="bi bi-copy" aria-hidden="true"></i>
              </button>
            </td>
          {% endfor %}
        </tr>
      {% endfor %}
    </tbody>
  </table>
  <p>These suggestions use sRGB hex colors. If a pair falls below 4.5:1
    contrast, the table uses black or white for the text and shows the
    resulting ratio.</p>
  <p>Under <strong>Typography</strong>, use the body font stack and size.
    Custom fonts need to be available to the widget for the first font in
    the stack to render.</p>
  <ul class="list-unstyled">
    <li class="mb-2">
      <button type="button" class="btn btn-outline btn-sm flex-wrap justify-content-start text-start" data-copy-skin="Font family" data-chulapa-copy=""
              style="max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere;">
        <span class="text-nowrap">Font family</span> <code class="fg-reset" data-skin-value="--bs-body-font-family" data-css-property="font-family"></code>
        <i class="bi bi-copy" aria-hidden="true"></i>
      </button>
    </li>
    <li>
      <button type="button" class="btn btn-outline btn-sm" data-copy-skin="Font size" data-chulapa-copy="">
        Font size <code class="fg-reset" data-skin-value="--bs-body-font-size" data-css-property="font-size"></code>
        <i class="bi bi-copy" aria-hidden="true"></i>
      </button>
    </li>
  </ul>
  <h3 id="disfora-corners">Corners and containers</h3>
  <p>Under <strong>Corners</strong>, match the widget to the skin's cards,
    primary buttons, input fields, avatars and menus.</p>
  <ul class="list-unstyled d-flex flex-wrap gap-2">
    {% for entry in disfora_corners %}
      {% assign corner = entry | split: '|' %}
    <li>
      <button type="button" class="btn btn-outline btn-sm" data-copy-skin="{{ corner[0] }} radius" data-chulapa-copy="">
        {{ corner[0] }} <code class="fg-reset" data-skin-value="{{ corner[1] }}"
                              data-css-property="border-top-left-radius"></code>
        <i class="bi bi-copy" aria-hidden="true"></i>
      </button>
    </li>
    {% endfor %}
  </ul>
  <p>For <strong>Widget container</strong> or <strong>Polls</strong>, use these
    settings to give the outer box the shape and spacing of a card. Leave
    the widget background transparent if it should sit directly on the page.</p>
  <ul class="list-unstyled d-flex flex-wrap gap-2">
    <li>
      <button type="button" class="btn btn-outline btn-sm" data-copy-skin="Container corner radius" data-chulapa-copy="">
        Corner radius <code class="fg-reset" data-skin-value="card"
                             data-css-property="border-top-left-radius"></code>
        <i class="bi bi-copy" aria-hidden="true"></i>
      </button>
    </li>
    <li>
      <button type="button" class="btn btn-outline btn-sm" data-copy-skin="Container padding" data-chulapa-copy="">
        Padding <code class="fg-reset" data-skin-value="card-body"
                       data-css-property="padding-left"></code>
        <i class="bi bi-copy" aria-hidden="true"></i>
      </button>
    </li>
  </ul>
  <div class="visually-hidden" aria-hidden="true" inert>
    <span data-skin-probe style="border-top-style: solid;"></span>
    <div class="card" data-component-probe="card">
      <div class="card-body" data-component-probe="card-body"></div>
    </div>
    <button type="button" class="btn btn-solid theme-primary" data-component-probe="button"></button>
    <input type="text" class="form-control" data-component-probe="input">
    <span class="avatar" data-component-probe="avatar"></span>
    <div class="menu" data-component-probe="menu"></div>
  </div>
</div>
<script type="module" src="{{ '/assets/js/skin-variables.js' | absolute_url }}"></script>
