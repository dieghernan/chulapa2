---
layout: default
title: <span class="chulapa">chulapa2</span> components sink
subtitle: Every <span class="chulapa">chulapa2</span> feature rebuilt so far
header_type: post
project_links:
  - label: Read the guide
    url: /sink#the-market
    icon: bi bi-book
date: 2026-03-05
last_modified_at: 2026-11-20
tags: [madrid]
show_tags: true
show_breadcrumb: true
breadcrumb_list:
  - label: Demos
    url: /
show_date: true
show_sociallinks: true
show_author: true
citation: true
author:
  name: Guest Author
  url: https://example.com/guest/
  avatar: "https://github.com/dieghernan.png"
  location: Madrid
  links:
    - url: https://github.com/example
      icon: bi bi-github
      label: GitHub
    - url: https://twitter.com/example
      icon: fab fa-twitter
      label: Twitter
show_toc: true
show_sidetoc: true
mathjax: true
mermaid: true
permalink: /sink
gallery_alts:
  /assets/img/kitchen-sink/dunes.webp: Illustrated dunes
  /assets/img/kitchen-sink/forest.webp: Illustrated green woodland
  /assets/img/kitchen-sink/harbor.webp: Illustrated harbor
series:
  - id: demos
    order: 2
---

* Kramdown index
{:toc}

## The market

The stalls open early, and [the shared tables](#the-tables) fill before noon.

### The tables

Visitors compare prices and stay for a second round.

<figure>
  <blockquote class="blockquote">
    <p>The market is the heart of the square.</p>
  </blockquote>
  <figcaption class="blockquote-footer">A local vendor</figcaption>
</figure>

> Ask for the market's own bread.
>
> > A nested quote keeps its indent without a second border.
>
> Then find a table outside.

<figure class="figure">
  <img class="figure-img img-fluid rounded" src="https://picsum.photos/id/289/800/500" width="800" height="500" alt="A test photograph">
  <figcaption class="figure-caption">Stalls at opening time</figcaption>
</figure>

![A test photograph](https://picsum.photos/id/289/800/500)

Stalls at closing time, after the last round of the day.
{: .caption}

## Callouts

Review the [opening hours](#task-list-and-footnotes) before you go.
{: .callout-note role="note" aria-label="Note"}

Arrive early to [find a table](#task-list-and-footnotes).
{: .callout-tip role="note" aria-label="Tip"}

Some stalls [close on Mondays](#task-list-and-footnotes).
{: .callout-important role="note" aria-label="Important"}

Card payments may need a [minimum amount](#task-list-and-footnotes).
{: .callout-warning role="note" aria-label="Warning"}

Do not leave [bags](#task-list-and-footnotes) unattended.
{: .callout-caution role="note" aria-label="Caution"}

## Task list and footnotes

- [x] Check the opening hours.
- [ ] Bring a reusable bag.

The market opens on Sundays and public holidays.[^hours]

[^hours]: Some stalls open later in winter.

## Table

| Stall | Opens | Closes |
| --- | --- | --- |
| Fruit | 08:00 | 14:00 |
| Bakery | 07:30 | 13:30 |

## Code

```ruby
puts "The market opens at 08:00"
```

## Mathematics

For a right triangle, the Pythagorean theorem states that $$a^2 + b^2 = c^2$$.

The area under the line $$y = x$$ on the unit interval is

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

### External

{% assign externalgallery = "https://picsum.photos/id/1015/1200/800,https://picsum.photos/id/1016/800/1200,https://picsum.photos/id/1018/1200/800,https://picsum.photos/id/1019/800/1000,https://picsum.photos/id/1036/1200/800,https://picsum.photos/id/1039/800/1200" %}


{% include snippets/masonry.html external=externalgallery %}

### Internal

{% include snippets/masonry.html internal="kitchen-sink" image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}

## Masonry

### Carousel

{% include snippets/carousel.html external=externalgallery label="External gallery" interval=4000 controls=true indicators=true %}

### Internal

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
