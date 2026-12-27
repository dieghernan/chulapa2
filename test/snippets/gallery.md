---
layout: default
title: Gallery snippets
subtitle: Masonry and carousel with light and dark photos of Madrid
header_type: base
permalink: /test/snippets/gallery/
published: false
gallery_alts:
  /test/_fixtures/bas-van-der-linden-m9GyQa8Ylmo-unsplash.jpg: A nighttime view of Madrid
  /test/_fixtures/gallery/pelayo-arbues-JtvlCing_GU-unsplash.jpg: A view of Madrid
gallery_previews:
  /test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg: /test/_fixtures/gallery/pelayo-arbues-JtvlCing_GU-unsplash.jpg
---

Photos from the [chulapa2 collection on Unsplash](https://unsplash.com/es/colecciones/Cb6qszx7yKU/chulapa2).
The external images load from the Unsplash CDN, and the internal ones are
the fixtures under `test/_fixtures`. The internal galleries opt into
PhotoSwipe; the external galleries remain ordinary images.

## Masonry, external

{% include snippets/masonry.html external="https://images.unsplash.com/photo-1458909760068-5a3e1baf59c6?w=800&q=80&fm=jpg, https://images.unsplash.com/photo-1741353171152-5a9cfc05e094?w=800&q=80&fm=jpg, https://images.unsplash.com/photo-1654712780549-23e9cd6d96f8?w=800&q=80&fm=jpg, https://images.unsplash.com/photo-1574556462575-eb106a5865a0?w=800&q=80&fm=jpg, https://images.unsplash.com/photo-1790458080857-f8cd8772c439?w=800&q=80&fm=jpg, https://images.unsplash.com/photo-1581614915522-8a73eee6f752?w=800&q=80&fm=jpg" %}

## Masonry, internal

{% include snippets/masonry.html internal="madrid" image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}

## Carousel, external

{% include snippets/carousel.html external="https://images.unsplash.com/photo-1768988799508-50401910c300?w=1200&q=80&fm=jpg, https://images.unsplash.com/photo-1711052251313-5eafe9c9b192?w=1200&q=80&fm=jpg, https://images.unsplash.com/photo-1773731914131-9a1b29fda396?w=1200&q=80&fm=jpg, https://images.unsplash.com/photo-1592304367067-f2cac632764a?w=1200&q=80&fm=jpg, https://images.unsplash.com/photo-1683369327811-e8d44aa54058?w=1200&q=80&fm=jpg" controls=true indicators=true %}

## Carousel, internal

{% include snippets/carousel.html internal="madrid" image_alts=page.gallery_alts label="Madrid gallery" index_sort="basename" index_sort_asc=true controls=true indicators=true interval=60000 photoswipe=true %}

## Carousel, manual navigation

{% include snippets/carousel.html internal="madrid" image_alts=page.gallery_alts label="Manual gallery" index_items=3 controls=true indicators=true interval=0 photoswipe=true %}

## Repeated carousels

The same include twice renders the same HTML and the same `id`, as
jekyll-include-cache's `include_cached` does.

{% include snippets/carousel.html internal="madrid" label="Repeated gallery" index_items=3 controls=true indicators=true interval=0 %}

{% include snippets/carousel.html internal="madrid" label="Repeated gallery" index_items=3 controls=true indicators=true interval=0 %}

## Lighter previews

{% include snippets/masonry.html external="/test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg" image_previews=page.gallery_previews photoswipe=true %}

{% include snippets/carousel.html external="/test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg, /test/_fixtures/bas-van-der-linden-m9GyQa8Ylmo-unsplash.jpg" image_previews=page.gallery_previews label="Preview gallery" interval=0 photoswipe=true %}
