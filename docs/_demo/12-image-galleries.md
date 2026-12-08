---
title: Image galleries
subtitle: Masonry and carousel galleries, with and without PhotoSwipe
excerpt: Masonry and carousel galleries from a folder or a list of URLs, by hand or on a timer, with an opt-in PhotoSwipe viewer.
categories: [rich-content]
tags: [layout-default, header-base, galleries, photoswipe, image]
header_type: base
series:
  - id: rich-content
    order: 2
gallery_alts:
  https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=format&fit=crop&w=1200&q=80: Cars driving through a lit tunnel
  https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=format&fit=crop&w=1200&q=80: A modern skyscraper against a blue-green sky
  https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=format&fit=crop&w=1200&q=80: A building covered in graffiti
  https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=format&fit=crop&w=1200&q=80: Blurred city lights at night with green buildings
  https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=format&fit=crop&w=1200&q=80: A dark street at night with glowing streetlights
  https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=format&fit=crop&w=1200&q=80: The corner of a skyscraper against the night sky
  /assets/img/kitchen-sink/dunes.webp: Illustrated dunes
  /assets/img/kitchen-sink/forest.webp: Illustrated green woodland
  /assets/img/kitchen-sink/harbor.webp: Illustrated harbor
---

{% include snippets/series-chapters.html %}

{% assign madrid = "https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=format&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=format&fit=crop&w=1200&q=80" %}

Two includes turn a list of images into a gallery. Pass `external` with a
comma-separated list of URLs, or `internal` with a value of `image_col`
that a front matter default gives to the images of a folder. With
`photoswipe=true`, a click opens the image in a full-screen viewer, with
its alternative text as a caption.

## Masonry

```liquid
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts photoswipe=true %}

## Carousel

```liquid
{% raw %}{% include snippets/carousel.html external=madrid image_alts=page.gallery_alts label="Madrid at night" interval=4000 controls=true indicators=true photoswipe=true %}{% endraw %}
```

{% include snippets/carousel.html external=madrid image_alts=page.gallery_alts label="Madrid at night" interval=4000 controls=true indicators=true photoswipe=true %}

## A gallery from a folder

Put the images in a folder and give them an `image_col` value with a front
matter default in `_config.yml`:

```yaml
defaults:
  - scope:
      path: assets/img/kitchen-sink
    values:
      image_col: kitchen-sink
```

Then pass that value as `internal`. `index_sort` orders the images:

```liquid
{% raw %}{% include snippets/masonry.html internal="kitchen-sink" image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html internal="kitchen-sink" image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}

## Without PhotoSwipe

Leave out `photoswipe` and the images stay on the page:

```liquid
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts %}

## A carousel moved by hand

`interval=0` stops the timer, so the slides change only with the buttons:

```liquid
{% raw %}{% include snippets/carousel.html internal="kitchen-sink" image_alts=page.gallery_alts label="Landscape illustrations" index_sort="basename" index_sort_asc=true interval=0 controls=true %}{% endraw %}
```

{% include snippets/carousel.html internal="kitchen-sink" image_alts=page.gallery_alts label="Landscape illustrations" index_sort="basename" index_sort_asc=true interval=0 controls=true %}

## A random selection

`random=true` shuffles the images each time the site is built, and
`index_items` keeps the first ones:

```liquid
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts random=true index_items=3 photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts random=true index_items=3 photoswipe=true %}

`image_alts` maps each image to its alternative text. The
[includes reference]({{ '/docs/includes' | relative_url }}#galleries) lists
every parameter.

<small>Photos on Unsplash by
[Eleazar Glez](https://unsplash.com/photos/pmaJyVpgKko),
[wilson montoya](https://unsplash.com/photos/cOMdSEnUDUE),
[Robert Katzki](https://unsplash.com/photos/W__NdkpmyJY),
[Victor Rosario](https://unsplash.com/photos/-rPlDAh7cA0),
[sara russo](https://unsplash.com/photos/2Ha3DYObY2M) and
[inma santiago](https://unsplash.com/photos/OKJ0tTBF4Bw).</small>
