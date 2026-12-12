{% assign catalog_skins = site.data.skin_catalog | sort %}
{%- if include.show_details -%}
  {%- assign alternative_url = '/sink?skin=current' -%}
  {%- assign alternative_label = 'Components' -%}
{%- else -%}
  {%- assign alternative_url = '/skins/demo?skin=current' -%}
  {%- assign alternative_label = 'Bootstrap' -%}
{%- endif %}
<div class="catalog-picker sticky-top my-7" style="top: 4.5rem;">
  <form class="theme-info theme-subtle theme-border p-4 rounded-5" id="skin-preview" aria-label="Skin preview">
    <div class="d-flex flex-nowrap align-items-center gap-1 sm:gap-2">
      <label for="skin-palette" class="col-form-label-sm flex-shrink-0">Skin</label>
      <select class="form-control form-control-sm flex-grow-1" id="skin-palette"
              data-preview-base="{{ '/assets/css/preview-base.css' | absolute_url }}"{% if include.show_details %} data-skin-details{% endif %}>
        <option value="current"{% if include.show_details %} data-title="{{ page.title | escape }}" data-subtitle="{{ page.subtitle | escape }}"{% endif %}>Current site skin</option>
        <option value="none"{% if include.show_details %} data-title="{{ page.title | escape }}" data-subtitle="Preview Bootstrap components with Bootstrap's default colors and styles"{% endif %}>Bootstrap defaults</option>
        {%- for entry in catalog_skins %}
        {%- assign slug = entry[0] -%}
        {%- assign skin = entry[1] %}
        <option value="{{ slug | escape }}"
                data-stylesheet="{{ '/assets/css/skins/' | append: slug | append: '.css' | absolute_url }}"{% if include.show_details %}
                data-title="{{ skin.title | strip_html | escape }}" data-subtitle="{{ skin.subtitle | escape }}"
                data-author="{{ skin.author | escape }}" data-author-url="{{ skin.url | escape }}"
                data-adapter="{{ skin.adapter | escape }}" data-adapter-url="{{ skin.adapter_url | escape }}"{% endif %}>{{ slug | escape }}</option>
        {%- endfor %}
      </select>
      <a id="alternative-skin-preview" data-skin-preview-link class="d-inline-flex flex-shrink-0 align-items-center gap-1 fs-xs sm:fs-sm text-nowrap" href="{{ alternative_url | relative_url | escape }}">
        {{ alternative_label }} <i class="bi bi-arrow-right d-none sm:d-inline-block" aria-hidden="true"></i>
      </a>
    </div>
    <div id="skin-preview-status" role="status"></div>
  </form>
</div>

<div id="skin-preview-config" hidden>
<div class="language-yaml highlighter-rouge"><div class="highlight"><pre class="highlight"><code><span class="na">chulapa-skin</span><span class="pi">:</span>
  <span class="na">skin</span><span class="pi">:</span> <span class="s" id="skin-palette-name"></span>{% if include.show_details %}
  <span class="na">use-dual-mode</span><span class="pi">:</span> <span class="kc">true</span>{% endif %}</code></pre></div></div>
</div>

{%- if include.variables %}
<p><a data-skin-preview-link href="{{ '/sink' | relative_url }}">See this skin on Components</a></p>
{%- else %}
<p><a data-skin-preview-link href="{{ '/variables' | relative_url }}">Inspect this skin's variables</a></p>
{%- endif %}

{% include catalog/picker-style.html %}
<script type="module" src="{{ '/assets/js/skin-preview.js' | absolute_url }}"></script>
