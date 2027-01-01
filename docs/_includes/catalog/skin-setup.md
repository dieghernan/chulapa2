{% assign catalog_skins = site.data.skin_catalog | sort %}
<div class="catalog-picker">
  <div class="catalog-picker-status fs-sm p-3" id="skin-preview-status" role="status"></div>
  <div class="collapse catalog-picker-strip" id="skin-strip">
    <div class="catalog-picker-row">
      <a class="catalog-picker-item" href="{{ '/skins' | relative_url }}">
        <i class="bi bi-grid" aria-hidden="true"></i>
        <span class="text-truncate">All skins</span>
      </a>
      <form class="d-contents" id="skin-preview" role="radiogroup" aria-label="Skin"
            data-preview-base="{{ '/assets/css/preview-base.css' | absolute_url }}"{% if include.show_details %} data-skin-details{% endif %}>
        <label class="catalog-picker-item">
          <input type="radio" name="skin" value="current" data-label="Site skin" autocomplete="off" checked{% if include.show_details %}
                 data-title="{{ page.title | escape }}" data-subtitle="{{ page.subtitle | escape }}"{% endif %}>
          <i class="bi bi-house" aria-hidden="true"></i>
          <span class="text-truncate">Site skin</span>
        </label>
        <label class="catalog-picker-item">
          <input type="radio" name="skin" value="none" data-label="Bootstrap" autocomplete="off"{% if include.show_details %}
                 data-title="{{ page.title | escape }}" data-subtitle="Preview Bootstrap components with Bootstrap's default colors and styles"{% endif %}>
          <i class="bi bi-bootstrap" aria-hidden="true"></i>
          <span class="text-truncate">Bootstrap</span>
        </label>
        {%- for entry in catalog_skins %}
        {%- assign slug = entry[0] -%}
        {%- assign skin = entry[1] %}
        <label class="catalog-picker-item">
          <input type="radio" name="skin" value="{{ slug | escape }}" data-label="{{ slug | escape }}" autocomplete="off"
                 data-stylesheet="{{ '/assets/css/skins/' | append: slug | append: '.css' | absolute_url }}"{% if include.show_details %}
                 data-title="{{ skin.title | strip_html | escape }}" data-subtitle="{{ skin.subtitle | escape }}"
                 data-author="{{ skin.author | escape }}" data-author-url="{{ skin.url | escape }}"
                 data-adapter="{{ skin.adapter | escape }}" data-adapter-url="{{ skin.adapter_url | escape }}"{% endif %}>
          <img src="{{ skin.image | relative_url }}" width="960" height="540" loading="lazy" alt="">
          <span class="text-truncate">{{ slug | escape }}</span>
        </label>
        {%- endfor %}
      </form>
    </div>
  </div>
  <div class="btn-group catalog-picker-bar shadow" role="group" aria-label="Skin preview">
      <button type="button" class="btn-solid theme-inverse" data-skin-step="-1" aria-label="Previous skin"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
      <button type="button" class="btn-solid theme-inverse catalog-picker-name" id="skin-strip-toggle"
              data-bs-toggle="collapse" data-bs-target="#skin-strip" aria-expanded="false" aria-controls="skin-strip">
        <i class="bi bi-palette" aria-hidden="true"></i><img width="960" height="540" alt="" hidden>
        <span class="text-truncate"><span class="visually-hidden">Choose a skin: </span><span id="skin-picker-name">Site skin</span></span>
        <i class="bi bi-chevron-up" aria-hidden="true"></i>
      </button>
      <button type="button" class="btn-solid theme-inverse" data-skin-step="1" aria-label="Next skin"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
      {% include catalog/picker-toc.html %}
  </div>
</div>

<div id="skin-preview-config" hidden>
<div class="language-yaml highlighter-rouge"><div class="highlight"><pre class="highlight"><code><span class="na">chulapa-skin</span><span class="pi">:</span>
  <span class="na">skin</span><span class="pi">:</span> <span class="s" id="skin-palette-name"></span>{% if include.show_details %}
  <span class="na">use-dual-mode</span><span class="pi">:</span> <span class="kc">true</span>{% endif %}</code></pre></div></div>
</div>

{%- capture sink_link %}<a data-skin-preview-link href="{{ '/sink' | relative_url }}">Components</a>{% endcapture -%}
{%- capture showcase_link %}<a data-skin-preview-link href="{{ '/skins/demo' | relative_url }}">Bootstrap 6 showcase</a>{% endcapture -%}
{%- capture variables_link %}<a data-skin-preview-link href="{{ '/variables' | relative_url }}">skin variables explorer</a>{% endcapture %}
{%- if include.variables %}
<p>See this skin on {{ sink_link }} or in the {{ showcase_link }}.</p>
{%- elsif include.show_details %}
<p>See this skin on {{ sink_link }} or in the {{ variables_link }}.</p>
{%- else %}
<p>See this skin in the {{ showcase_link }} or in the {{ variables_link }}.</p>
{%- endif %}

{% include catalog/picker-style.html %}
<script type="module" src="{{ '/assets/js/skin-preview.js' | absolute_url }}"></script>
