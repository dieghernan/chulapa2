---
title: Components
subtitle: Every Markdown element and editorial component, rendered by <span class="chulapa">chulapa2</span>
header_type: base
permalink: /sink
show_sidetoc: true
mathjax: true
mermaid: true
include_on_search: true
show_breadcrumb: true
breadcrumb_list:
  - label: Demos
    url: /demo
gallery_alts:
  /assets/img/kitchen-sink/dunes.webp: Illustrated dunes
  /assets/img/kitchen-sink/forest.webp: Illustrated green woodland
  /assets/img/kitchen-sink/harbor.webp: Illustrated harbor
series:
  - id: demos
    order: 1
---


{%- assign catalog_skins = site.skins | where_exp: "item", "item.skin" | sort: "skin" %}
{%- assign all_skins = "none" -%}
{%- for doc in catalog_skins %}
  {%- assign all_skins = all_skins | append: "," | append: doc.skin -%}
{% endfor %}
{%- assign all_skins = all_skins | split: ',' %}
{%- assign current_skin = site.chulapa-skin.skin | default: "none" %}
{%- assign current_skin_label = site.chulapa-skin.skin | default: "" %}

Pick a skin to preview it on the page below. The selector changes only
this page. To use a skin on your site, copy the setting it shows into
`_config.yml`, as [Theming and skins]({{ "./docs/theming#skin-settings" | relative_url }})
explains.

<div class="catalog-picker sticky-top my-7" style="top: 4.5rem;">
  <form class="theme-info theme-subtle theme-border p-4 rounded-5" id="skin-preview" aria-label="Skin preview">
    <div class="row align-items-center">
      <div class="col-auto">
        <label for="skin-palette" class="col-form-label-sm">Skin preview</label>
      </div>
      <div class="col-auto flex-fill">
        <select class="form-control form-control-sm" id="skin-palette">
          {%- for skin in all_skins %}
          <option value="{{ skin }}"{% if skin == current_skin %} selected{% endif %}>{{ skin }}</option>
          {%- endfor %}
        </select>
      </div>
    </div>
  </form>
</div>


<output form="skin-preview" for="skin-palette" class="d-block">
<div class="language-yaml highlighter-rouge"><div class="highlight"><pre class="highlight"><code><span class="na">chulapa-skin</span><span class="pi">:</span>
  <span class="na">skin</span><span class="pi">:</span> <span class="s" id="skin-palette-name">{{ current_skin_label }}</span></code></pre></div></div>
</output>

If no value is provided, <span class="chulapa">chulapa2</span> uses the 
[Bootstrap 6 color system](https://getbootstrap.com/docs/6.0/customize/color/),
than can be further customized with `autothemer` and `vars`.

{% include catalog/picker-style.html %}
<link rel="stylesheet" id="skin-palette-css" disabled>
<script>
  (() => {
    const select = document.getElementById("skin-palette");
    const stylesheet = document.getElementById("skin-palette-css");
    const name = document.getElementById("skin-palette-name");
    const base = "{{ '/assets/css/skins/' | relative_url }}";
    select.addEventListener("change", () => {
      const palette = select.value;
      if (palette === "none") {
        stylesheet.disabled = true;
        name.textContent = '';
        return;
      }
      name.textContent = palette;
      stylesheet.href = `${base}${palette}.css`;
      stylesheet.disabled = false;
    });
  })();
</script>



This page renders each element that Markdown and the theme's includes
produce, in the current skin. Switch the color mode in the navbar to check
both. The [rich content guide]({{ '/docs/rich-content' | relative_url }}) explains how to add them.

## Headings and text

Paragraphs keep a comfortable measure. Text can be **bold**, *italic*,
~~struck through~~, `inline code`, <kbd>Ctrl</kbd> + <kbd>K</kbd>,
<mark>highlighted</mark> or a [link to the next section](#images).

### A third-level heading

#### A fourth-level heading

Every heading gets a permalink on hover or focus.

## Images

![A narrow cobbled street in Madrid lined with tall historic buildings](https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=format&fit=crop&w=1200&q=80)

A Markdown image followed by a line with `{: .caption}` becomes a figure
with a caption.
{: .caption}

<figure class="figure">
  <img class="figure-img img-fluid rounded" src="https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=format&fit=crop&w=1200&q=80" width="1200" height="800" alt="A narrow cobbled street in Madrid lined with tall historic buildings">
  <figcaption class="figure-caption">Bootstrap's figure, written in HTML.</figcaption>
</figure>

## Blockquotes

> Preview the article at the width your readers are likely to use.
>
> > A nested quote keeps its indent without a second border.

> Read the article aloud once before publishing it.
>
> The editorial checklist
> {: .blockquote-footer}

<figure class="blockquote">
  <blockquote>
    <p>Check the preview with a keyboard before signing off.</p>
  </blockquote>
  <figcaption class="blockquote-footer">Alex Rivera, <cite>Sample editorial checklist</cite></figcaption>
</figure>

## Callouts

Review the [opening hours](#lists) before you go.
{: .callout-note role="note" aria-label="Note"}

Arrive early to [find a table](#tables).
{: .callout-tip role="note" aria-label="Tip"}

Some stalls [close on Mondays](#tables).
{: .callout-important role="note" aria-label="Important"}

Card payments may need a [minimum amount](#tables).
{: .callout-warning role="note" aria-label="Warning"}

Do not leave [bags](#lists) unattended.
{: .callout-caution role="note" aria-label="Caution"}

## Lists

1. Write the draft.
2. Preview the generated page.
3. Publish after review.

- Check the article metadata.
- Review the media:
  - Check image descriptions.
  - Try the video controls.

- [x] Check the opening hours.
- [ ] Bring a reusable bag.

Draft
: An article still being edited.

Preview
: A build you can inspect before publication.

## Tables

| Stall | Opens | Closes |
| --- | --- | --- |
| Fruit | 08:00 | 14:00 |
| Bakery | 07:30 | 13:30 |

| Check | Status | Time |
| :--- | :---: | ---: |
| Links | Done | 2 min |
| Mobile view | Done | 5 min |
| Keyboard | Pending | 4 min |

Wide tables scroll sideways on narrow screens:

| Stall | Speciality | Note |
| --- | --- | --- |
| `north-corner` | `seasonal-fruit-and-vegetables-from-the-valley` | Opens before the bakery and closes after the last delivery |
| `south-arcade` | `cured-meats-cheese-and-preserves-in-jars` | Shares its tables with the café on rainy mornings |

## Code

```yaml
layout: default
show_toc: true
mermaid: true
```

```ruby
puts "The market opens at 08:00"
```

## Horizontal rule

The paragraph above the rule.

---

The paragraph below the rule.

## Disclosures

<details>
  <summary>Additional information</summary>
  <p>The native <code>&lt;details&gt;</code> element opens without JavaScript.</p>
</details>

## Card

<div class="card mb-5">
  <img class="card-img-top" src="https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=format&fit=crop&w=800&h=200&q=80" alt="">
  <div class="card-body">
    <h3>A card heading</h3>
    <p class="mb-0">Cards keep their own spacing.</p>
  </div>
</div>

## Footnotes

Preview the draft locally,[^preview] check its public URL after deployment,[^canonical]
and sign off after a keyboard pass.[^keyboard]

[^preview]: A local preview shows your current files before they reach the public site.
[^canonical]: The canonical URL is the preferred public address for a page.
[^keyboard]: Test Tab and Enter on links and controls, and check that focus is visible.

## Mathematics

For a right triangle, the Pythagorean theorem states that $$a^2 + b^2 = c^2$$.

$$
\int_0^1 x\,dx = \frac{1}{2}.
$$

## Diagrams

```mermaid
flowchart LR
  accTitle: Planning a market visit
  accDescr: Check the opening hours, then browse the stalls and find a table.
  A[Check the hours] -->|Market is open| B[Browse the stalls]
  B --> C[Find a table]
```

## Series navigation

{% include snippets/series-chapters.html %}

## Media

{% include snippets/video.html provider="youtube" id="1hXYuWTWVww"
   name="Menorca - Isla Bonita"
   description="Aerial footage of Menorca, filmed in 2019 with a Mavic Pro drone."
   thumbnail_url="https://img.youtube.com/vi/1hXYuWTWVww/hqdefault.jpg"
   upload_date="2019-07-27T12:44:00-07:00"
   duration="PT2M52S" %}

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" title="Belief by John Mayer on Spotify" %}

## Galleries

Select an image to open it full screen in PhotoSwipe.

{% include snippets/masonry.html internal="kitchen-sink" image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}

{% include snippets/carousel.html internal="kitchen-sink" image_alts=page.gallery_alts label="Landscape illustrations" index_sort="basename" index_sort_asc=true interval=4000 controls=true indicators=true photoswipe=true %}

## Map

A Leaflet map, as in <span class="chulapa">chulapa</span>'s skin demo. Its tiles and markers keep
Leaflet's square corners.

<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
  integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous">
<div id="sink-leaflet-map" class="leaflet-container my-3" style="height: 22rem" role="region" aria-label="Leaflet map" hidden></div>
<p><span id="sink-leaflet-status" role="status"></span><a href="https://www.openstreetmap.org/#map=13/40.4153/-3.7074">Open the map on OpenStreetMap</a></p>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
  integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous" defer></script>
<script>
  document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("sink-leaflet-map");
    // Leaflet needs its stylesheet to position and clip the map tiles.
    if (!window.L || getComputedStyle(container).overflowX !== "hidden") return;
    container.hidden = false;
    const map = L.map(container, { scrollWheelZoom: false }).setView([40.4153, -3.7074], 13);
    const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    let loadedTile = false;
    tiles.once("tileload", () => { loadedTile = true; });
    tiles.once("load", () => {
      if (!loadedTile) document.getElementById("sink-leaflet-status").textContent = "Map imagery could not be loaded. ";
    });
    tiles.addTo(map);
    L.marker([40.4153, -3.7074]).addTo(map).bindPopup("Plaza Mayor").openPopup();
  });
</script>

<small>Street photo by [@katerinatomislav](https://unsplash.com/@katerinatomislav) on [Unsplash](https://unsplash.com/photos/uBy-FkvMP8c).</small>

## Kramdown ToC

* TOC
{:toc}