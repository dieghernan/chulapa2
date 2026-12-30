---
title: Components
subtitle: Every Markdown element and editorial component, rendered by <span class="chulapa">chulapa2</span>
header_type: base
permalink: /sink
skin_preview: true
show_sidetoc: true
h_max: 3
mathjax: true
mermaid: true
date: 2026-11-28
last_modified_at: 2026-12-28
show_date: true
show_sociallinks: true
show_author: true
citation: true
show_bottomnavs: true
# Only documents in a collection have neighbors, so this page names its own.
previous:
  title: Related and random
  url: /demo/10-related-and-random
next:
  title: Mermaid diagrams
  url: /demo/11-mermaid-diagrams
categories: [rich-content]
tags: [layout-default, header-base, image, galleries, video, mermaid]
show_categories: true
show_tags: true
cloudcategory_url: /demo/categories
cloudtag_url: /demo/tags
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
show_comments: true
include_on_search: true
show_breadcrumb: true
breadcrumb_list:
  - label: Demos
    url: /demo
gallery_alts:
  /assets/img/kitchen-sink/dunes.webp: Illustrated dunes
  /assets/img/kitchen-sink/forest.webp: Illustrated green woodland
  /assets/img/kitchen-sink/harbor.webp: Illustrated harbor
masonry_alts:
  https://picsum.photos/id/1015/1200/800.webp: A blue fjord between steep, rocky mountains
  https://picsum.photos/id/1016/800/600.webp: Orange sunlight on a rugged sandstone ridge
  https://picsum.photos/id/1018/600/800.webp: A narrow road winding below green cliffs
  https://picsum.photos/id/1019/800/800.webp: A line of surf under dark storm clouds
  https://picsum.photos/id/1036/600/800.webp: A yellow tent in the snow beneath jagged mountains
  https://picsum.photos/id/1039/800/1200.webp: A waterfall dropping into a mossy gorge below an evergreen forest
  https://picsum.photos/id/718/600/600.webp: A gray coyote looking toward the camera at the edge of a forest
  https://picsum.photos/id/160/800/1000.webp: A close-up of the ports along the bottom edge of a phone
  https://picsum.photos/id/839/900/1200.webp: A cyclist riding past dry grass and hills
series:
  - id: demos
    order: 1
  - id: appearance-previews
    order: 2
---

Pick a skin in the bar at the bottom of the screen. The selector changes only
this page. To use a skin on your site, copy the setting it shows into
`_config.yml`, as [Theming and skins]({{ '/docs/theming#skin-settings' | relative_url }})
explains.

{% include catalog/skin-setup.md %}

Choose **Site skin** to restore the Docs appearance or **Bootstrap**
to preview the components without a skin.

{% include snippets/series-chapters.html series_id="appearance-previews" %}

This page renders each element that Markdown and the theme's includes
produce, in the current skin. Switch the color mode in the navbar to check
both. The [rich content guide]({{ '/docs/rich-content' | relative_url }}) explains how to add them.

## Typography and Markdown

### Headings and text

Paragraphs keep a comfortable measure. Text can be **bold**, *italic*,
~~struck through~~, `inline code`, <kbd>Ctrl</kbd> + <kbd>K</kbd>,
<mark>highlighted</mark> or a [link to the images section](#images-and-figures).

#### A fourth-level heading

Every heading gets a permalink on hover or focus.

### Lists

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

### Blockquotes

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#quotes-with-a-source' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Blockquotes documentation
  </a>
</p>

{% capture example %}

> Preview the article at the width your readers are likely to use.
>
> > A nested quote keeps its indent without a second border.

> Read the article aloud once before publishing it.
>
> The editorial checklist
> {: .blockquote-footer}

{% endcapture %}

{{ example | markdownify }}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown

{{ example | strip }}

```
</details>

<figure class="blockquote">
  <blockquote>
    <p>Check the preview with a keyboard before signing off.</p>
  </blockquote>
  <figcaption class="blockquote-footer">Alex Rivera, <cite>Sample editorial checklist</cite></figcaption>
</figure>

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```html

<figure class="blockquote">
  <blockquote>
    <p>Check the preview with a keyboard before signing off.</p>
  </blockquote>
  <figcaption class="blockquote-footer">Alex Rivera, <cite>Sample editorial checklist</cite></figcaption>
</figure>

```
</details>

<span class="d-block" id="horizontal-rule"></span>

### Horizontal rules

The paragraph above the rule.

---

The paragraph below the rule.

### Tables

{% capture example %}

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

| # | Heading | Heading | Heading | Heading | Heading | Heading | Heading | Heading |
|---|---------|---------|---------|---------|---------|---------|---------|---------|
| 1 | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    |
| 2 | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    |
| 3 | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    | Cell    |

{% endcapture %}

{{ example | markdownify }}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown

{{ example | strip }}

```
</details>

### Code

<p class="fs-xs mt-3">
  <a href="{{ '/docs/theming#syntax-highlighting-palettes' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Syntax highlighting documentation
  </a> · <a href="{{ '/docs/syntax-highlighting' | relative_url }}">
    <i class="bi bi-palette" aria-hidden="true"></i>
    Syntax highlighting palettes
  </a>
</p>

```yaml
layout: default
show_toc: true
mermaid: true
```

```javascript
// Number the guides.
const guides = ["Install", "Publish"];
guides.forEach((title, index) => {
  console.log(`${index + 1}. ${title}`);
});
```

With `linenos`, a block numbers its lines; `mark_lines` highlights some.

{% highlight python linenos mark_lines="3 4" %}
from pathlib import Path

def markdown_pages(directory: Path) -> list[str]:
    """Return the Markdown pages, without drafts."""
    return sorted(
        page.name for page in directory.glob("*.md")
        if not page.name.startswith("_")
    )
{% endhighlight %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

````markdown

```yaml
layout: default
show_toc: true
mermaid: true
```

```javascript
// Number the guides.
const guides = ["Install", "Publish"];
guides.forEach((title, index) => {
  console.log(`${index + 1}. ${title}`);
});
```

With `linenos`, a block numbers its lines; `mark_lines` highlights some.

{% raw %}
{% highlight python linenos mark_lines="3 4" %}
from pathlib import Path

def markdown_pages(directory: Path) -> list[str]:
    """Return the Markdown pages, without drafts."""
    return sorted(
        page.name for page in directory.glob("*.md")
        if not page.name.startswith("_")
    )
{% endhighlight %}
{% endraw %}

````

</details>

A button with `data-chulapa-copy` copies other text, such as a command.

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#copy-buttons' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Copy buttons documentation
  </a>
</p>

<button class="btn-outline btn-sm align-items-baseline" type="button" data-chulapa-copy="bundle exec jekyll serve" hidden>
  Copy <code>bundle exec jekyll serve</code> <i class="bi bi-copy" aria-hidden="true"></i>
</button>

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```html

<button class="btn-outline btn-sm align-items-baseline" type="button" data-chulapa-copy="bundle exec jekyll serve" hidden>
  Copy <code>bundle exec jekyll serve</code> <i class="bi bi-copy" aria-hidden="true"></i>
</button>

```
</details>

### Footnotes

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#footnotes' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Footnotes documentation
  </a>
</p>

{% capture example %}

Preview the draft locally,[^preview] check its public URL after deployment,[^canonical]
and sign off after a keyboard pass.[^keyboard]

[^preview]: A local preview shows your current files before they reach the public site.
[^canonical]: The canonical URL is the preferred public address for a page.
[^keyboard]: Test Tab and Enter on links and controls, and check that focus is visible.

{% endcapture %}

{{ example | markdownify }}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown

{{ example | strip }}

```
</details>

## Editorial components

### Callouts

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#callouts' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Callouts documentation
  </a>
</p>

{% capture example %}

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

{% endcapture %}

{{ example | markdownify }}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown

{{ example | strip }}

```
</details>

### Disclosures

<details>
  <summary>Additional information</summary>
  <p>This disclosure opens and closes without JavaScript.</p>
</details>

<span class="d-block" id="card"></span>

### Cards

  <div class="card card-subtle theme-accent my-5">
    <div class="card-header">Featured</div>
    <img class="card-img"
    src="https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=compress&fm=webp&fit=crop&w=800&h=200&q=80" alt="">
    <div class="card-body">
      <h4 class="card-title">Special title treatment</h4>
      <p class="card-text">With some random text.</p>
    </div>
    <div class="card-footer fg-2">2 days ago</div>
  </div>

### Icons

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#icons' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Icons documentation
  </a>
</p>

<p class="d-flex flex-wrap gap-5">
  <span><i class="bi bi-geo-alt" aria-hidden="true"></i> Madrid</span>
  <span><i class="bi bi-calendar-event" aria-hidden="true"></i> Saturday</span>
  <a href="https://icons.getbootstrap.com/" aria-label="Bootstrap Icons"><i class="bi bi-bootstrap" aria-hidden="true"></i></a>
</p>

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```html
<p class="d-flex flex-wrap gap-5">
  <span><i class="bi bi-geo-alt" aria-hidden="true"></i> Madrid</span>
  <span><i class="bi bi-calendar-event" aria-hidden="true"></i> Saturday</span>
  <a href="https://icons.getbootstrap.com/" aria-label="Bootstrap Icons"><i class="bi bi-bootstrap" aria-hidden="true"></i></a>
</p>
```

</details>

## Images and media

<span class="d-block" id="images"></span>

### Images and figures

Put the caption in a paragraph after the image. Add `{: .caption}` on the
next line. Link the image to its file and add `{: data-photoswipe="image"}`
to open it full screen.

{% capture example %}

[![A narrow cobbled street in Madrid lined with tall historic buildings](https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=compress&fm=webp&fit=crop&w=1200&q=80){: width="1200" height="1800"}](https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=compress&fm=webp&fit=crop&w=1200&q=80){: data-photoswipe="image"}

A cobbled street in Madrid.
{: .caption}

{% endcapture %}

{{ example | markdownify }}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown

{{ example | strip }}

```
</details>

<figure class="figure">
  <img class="figure-img img-fluid rounded" src="https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=compress&fm=webp&fit=crop&w=1200&q=80" width="1200" height="1800" alt="A narrow cobbled street in Madrid lined with tall historic buildings">
  <figcaption class="figure-caption">Bootstrap's figure, written in HTML.</figcaption>
</figure>

{% include photo-credit.html id="components-street" %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```html
<figure class="figure">
  <img class="figure-img img-fluid rounded" src="https://images.unsplash.com/photo-1793362719415-e0c1a844167f?auto=compress&fm=webp&fit=crop&w=1200&q=80" width="1200" height="1800" alt="A narrow cobbled street in Madrid lined with tall historic buildings">
  <figcaption class="figure-caption">Bootstrap's figure, written in HTML.</figcaption>
</figure>
```
</details>

### Galleries

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#image-galleries-and-carousels' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Galleries documentation
  </a> · <a href="{{ '/docs/includes#galleries' | relative_url }}">
    <i class="bi bi-sliders" aria-hidden="true"></i>
    Galleries options
  </a> · <a href="{{ '/demo/12-image-galleries' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    Gallery setup and demo
  </a>
</p>

#### Masonry

Select an image to open it full screen in PhotoSwipe.

{% capture masonry_images -%}
  {%- for image in page.masonry_alts -%}{{ image[0] }}{% unless forloop.last %},{% endunless %}{%- endfor -%}
{%- endcapture %}
{% include snippets/masonry.html external=masonry_images image_alts=page.masonry_alts photoswipe=true %}

{% include photo-credit.html id="components-masonry" %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```yaml
# In the page's front matter
masonry_alts:
{% for image in page.masonry_alts %}  {{ image[0] | jsonify }}: {{ image[1] | jsonify }}
{% endfor -%}
```

{% raw %}
```liquid
{% capture masonry_images -%}
  {%- for image in page.masonry_alts -%}{{ image[0] }}{% unless forloop.last %},{% endunless %}{%- endfor -%}
{%- endcapture %}
{% include snippets/masonry.html external=masonry_images image_alts=page.masonry_alts photoswipe=true %}
```
{% endraw %}

</details>

#### Carousel

{% include snippets/carousel.html internal="kitchen-sink" image_alts=page.gallery_alts label="Landscape illustrations" index_sort="basename" index_sort_asc=true interval=4000 controls=true indicators=true photoswipe=true %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```yaml
# In _config.yml, add this entry to the existing defaults list.
defaults:
  - scope:
      path: assets/img/kitchen-sink
    values:
      image_col: kitchen-sink
```

```yaml
# In the page's front matter, describe each image in the gallery.
gallery_alts:
{% for image in page.gallery_alts %}  {{ image[0] | jsonify }}: {{ image[1] | jsonify }}
{% endfor -%}
```

{% raw %}
```liquid
{% include snippets/carousel.html internal="kitchen-sink" image_alts=page.gallery_alts label="Landscape illustrations" index_sort="basename" index_sort_asc=true interval=4000 controls=true indicators=true photoswipe=true %}
```
{% endraw %}

</details>

<span class="d-block" id="media"></span>

### Video and audio

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#video-and-audio' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Video and audio documentation
  </a> · <a href="{{ '/docs/includes#video-and-audio' | relative_url }}">
    <i class="bi bi-sliders" aria-hidden="true"></i>
    Video and audio options
  </a> · <a href="{{ '/demo/13-video-and-audio' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    Video and audio demo
  </a>
</p>

{% include snippets/video.html provider="youtube" id="1hXYuWTWVww"
   name="Menorca - Isla Bonita"
   description="Aerial footage of Menorca, filmed in 2019 with a Mavic Pro drone."
   thumbnail_url="https://img.youtube.com/vi/1hXYuWTWVww/hqdefault.jpg"
   upload_date="2019-07-27T12:44:00-07:00"
   duration="PT2M52S" %}

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" title="Belief by John Mayer on Spotify" %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

{% raw %}
```liquid
{% include snippets/video.html provider="youtube" id="1hXYuWTWVww"
   name="Menorca - Isla Bonita"
   description="Aerial footage of Menorca, filmed in 2019 with a Mavic Pro drone."
   thumbnail_url="https://img.youtube.com/vi/1hXYuWTWVww/hqdefault.jpg"
   upload_date="2019-07-27T12:44:00-07:00"
   duration="PT2M52S" %}

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" title="Belief by John Mayer on Spotify" %}
```
{% endraw %}

</details>

## Scientific and technical content

### Mathematics

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#math' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Math documentation
  </a> · <a href="{{ '/demo/04-hero-project' | relative_url }}#mathematics">
    <i class="bi bi-window" aria-hidden="true"></i>
    MathJax demo
  </a> · <a href="{{ '/demo/16-mathml' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    MathML demo
  </a>
</p>

For a right triangle, the Pythagorean theorem states that $$a^2 + b^2 = c^2$$.

$$
\int_0^1 x\,dx = \frac{1}{2}.
$$

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View MathJax setup and source</summary>

Add this setting to the page's front matter:

```yaml
mathjax: true
```

```markdown
For a right triangle, the Pythagorean theorem states that $$a^2 + b^2 = c^2$$.

$$
\int_0^1 x\,dx = \frac{1}{2}.
$$

```
</details>

[MathML]({{ '/docs/rich-content#mathml-without-a-script' | relative_url }}) is
a lighter alternative that needs no script. The
[MathML demo]({{ '/demo/16-mathml' | relative_url }}) shows it on a page without
MathJax.

### Diagrams

<p class="fs-xs mt-3">
  <a href="{{ '/docs/rich-content#diagrams' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Diagrams documentation
  </a> · <a href="{{ '/demo/11-mermaid-diagrams' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    Mermaid demo
  </a>
</p>

```mermaid
flowchart LR
  accTitle: Planning a market visit
  accDescr: Check the opening hours, then browse the stalls and find a table.
  A[Check the hours] -->|Market is open| B[Browse the stalls]
  B --> C[Find a table]
```

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View Mermaid setup and source</summary>

Add this setting to the page's front matter:

```yaml
mermaid: true
```

````markdown
```mermaid
flowchart LR
  accTitle: Planning a market visit
  accDescr: Check the opening hours, then browse the stalls and find a table.
  A[Check the hours] -->|Market is open| B[Browse the stalls]
  B --> C[Find a table]
```
````
</details>

<span class="d-block" id="map"></span>

### Interactive maps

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

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```html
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

```

</details>

## Content navigation

### Table of contents

* Placeholder
{:toc}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```markdown
* Placeholder
{:toc}

```

</details>

### Series navigation

<p class="fs-xs mt-3">
  <a href="{{ '/docs/includes#series-navigation' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Series navigation documentation
  </a>
</p>

{% include snippets/series-chapters.html series_id="demos" %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

{% raw %}
```liquid
{% include snippets/series-chapters.html series_id="demos" %}
```
{% endraw %}

</details>

### Document lists

<p class="fs-xs mt-3">
  <a href="{{ '/docs/includes#document-lists' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Document lists documentation
  </a>
</p>

Cards show the image, excerpt, date, categories and tags of each document.

{% assign card_demos = site.demo | slice: 2, 2 %}
{% include components/indexcards.html cacheddocs=card_demos %}

A simple list takes one row for each document.

{% include components/simplelist.html cacheddocs=site.demo cachedlimit=4 heading_level=4 %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

{% raw %}
```liquid
{% assign card_demos = site.demo | slice: 2, 2 %}
{% include components/indexcards.html cacheddocs=card_demos %}

{% include components/simplelist.html cacheddocs=site.demo cachedlimit=4 heading_level=4 %}
```
{% endraw %}

</details>

### Search box

<p class="fs-xs mt-3">
  <a href="{{ '/docs/includes#search-box' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Search box documentation
  </a>
</p>

{% include search/local.html %}

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

{% raw %}
```liquid
{% include search/local.html %}
```
{% endraw %}

</details>

## Around the article

These components have a fixed place in the page, and this page turns them on
in its front matter.

### Article header

<p class="fs-xs mt-3">
  <a href="{{ '/docs/front-matter#article-header' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Article header documentation
  </a> · <a href="{{ '/demo/06-guest-author' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    Guest author demo
  </a>
</p>

Above the article are the breadcrumb, the publication and update dates, and
the share links. The author card is beside the article on wide screens and
above it on narrow ones.

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```yaml
date: 2026-11-28
last_modified_at: 2026-12-28
show_breadcrumb: true
show_date: true
show_sociallinks: true
show_author: true
```

</details>

### Article footer

<p class="fs-xs mt-3">
  <a href="{{ '/docs/front-matter#article-footer' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Article footer documentation
  </a> · <a href="{{ '/docs/front-matter#citation' | relative_url }}">
    <i class="bi bi-book" aria-hidden="true"></i>
    Citation documentation
  </a> · <a href="{{ '/demo/10-related-and-random' | relative_url }}">
    <i class="bi bi-window" aria-hidden="true"></i>
    Related and random demo
  </a>
</p>

After the article come [its citation](#chulapa-citation-label), the links to
the previous and next documents, the categories and tags, the
[related documents](#chulapa-related) and the comments.

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View source</summary>

```yaml
citation: true
show_bottomnavs: true
categories: [rich-content]
tags: [layout-default, header-base, image, galleries, video, mermaid]
show_categories: true
show_tags: true
cloudcategory_url: /demo/categories
cloudtag_url: /demo/tags
show_related: true
related_label: <h2 class="fs-xl">Related demos</h2>
show_comments: true
```

</details>

`show_bottomnavs` works in posts and other collections, where each document
has a previous and a next one. This page belongs to none, so its two links
are examples.
