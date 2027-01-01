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
  https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=compress&fm=webp&fit=crop&w=1200&q=80: Cars driving through a lit tunnel
  https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=compress&fm=webp&fit=crop&w=1200&q=80: A modern skyscraper against a blue-green sky
  https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=compress&fm=webp&fit=crop&w=1200&q=80: A building covered in graffiti
  https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=compress&fm=webp&fit=crop&w=1200&q=80: Blurred city lights at night with green buildings
  https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=compress&fm=webp&fit=crop&w=1200&q=80: A dark street at night with glowing streetlights
  https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=compress&fm=webp&fit=crop&w=1200&q=80: The corner of a skyscraper against the night sky
  /assets/img/kitchen-sink/dunes.webp: Illustrated dunes
  /assets/img/kitchen-sink/forest.webp: Illustrated green woodland
  /assets/img/kitchen-sink/harbor.webp: Illustrated harbor
gallery_previews:
  https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=compress&fm=webp&fit=crop&w=800&q=70
  https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=compress&fm=webp&fit=crop&w=800&q=70
  https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=compress&fm=webp&fit=crop&w=800&q=70
  https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=compress&fm=webp&fit=crop&w=800&q=70
  https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=compress&fm=webp&fit=crop&w=800&q=70
  https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=compress&fm=webp&fit=crop&w=1200&q=80: https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=compress&fm=webp&fit=crop&w=800&q=70
---

{% include snippets/series-chapters.html %}

{% assign madrid = "https://images.unsplash.com/photo-1765217506720-387adfcb1634?auto=compress&fm=webp&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1775259690369-f0d85a262b1e?auto=compress&fm=webp&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1651902519113-1d4be44ffb53?auto=compress&fm=webp&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1772641913818-bf98485b6299?auto=compress&fm=webp&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1783880130468-040cada9bf87?auto=compress&fm=webp&fit=crop&w=1200&q=80,https://images.unsplash.com/photo-1790925925365-568b67407d8e?auto=compress&fm=webp&fit=crop&w=1200&q=80" %}

Two includes turn a list of images into a gallery. Pass `external` with a
comma-separated list of URLs, or `internal` with a value of `image_col`
that a front matter default gives to the images of a folder. With
`photoswipe=true`, a click opens the image in a full-screen viewer, with
its alternative text as a caption.

See the [gallery guide]({{ '/docs/rich-content' | relative_url }}#image-galleries-and-carousels)
and the [include parameters]({{ '/docs/includes' | relative_url }}#galleries).

Add `gallery_alts` and `gallery_previews` to the page's front matter. The
previews are lighter copies to show in the page. For the external examples,
assign `madrid` in the page body before the first include.

<details markdown="1" class="mt-3 mb-6">
  <summary class="fs-xs">View gallery setup</summary>

```yaml
gallery_alts:
{% for image in page.gallery_alts %}  {{ image[0] | jsonify }}: {{ image[1] | jsonify }}
{% endfor -%}
gallery_previews:
{% for image in page.gallery_previews %}  {{ image[0] | jsonify }}: {{ image[1] | jsonify }}
{% endfor -%}
```

```liquid
{% raw %}{% assign madrid = {% endraw %}{{ madrid | jsonify }}{% raw %} %}{% endraw %}
```

</details>

## Masonry

```liquid
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews photoswipe=true %}

## Carousel

```liquid
{% raw %}{% include snippets/carousel.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews label="Madrid at night" interval=4000 controls=true indicators=true photoswipe=true %}{% endraw %}
```

{% include snippets/carousel.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews label="Madrid at night" interval=4000 controls=true indicators=true photoswipe=true %}

## A gallery from a folder

Put the images in a folder and give them an `image_col` value with a front
matter default in `_config.yml`. If `defaults` is already present, append
this entry to its list.

```yaml
defaults:
  - scope:
      path: assets/img/kitchen-sink
    values:
      image_col: kitchen-sink
```

Pass that value as `internal` and sort the images by file name. All three
illustrations measure 800 × 400 pixels, so the browser can reserve their
space before they load.

```liquid
{% raw %}{% include snippets/masonry.html internal="kitchen-sink" preview_width=800 preview_height=400 image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html internal="kitchen-sink" preview_width=800 preview_height=400 image_alts=page.gallery_alts index_sort="basename" index_sort_asc=true photoswipe=true %}

## Without PhotoSwipe

Leave out `photoswipe` and the images stay on the page:

```liquid
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews %}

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
{% raw %}{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews random=true index_items=3 photoswipe=true %}{% endraw %}
```

{% include snippets/masonry.html external=madrid image_alts=page.gallery_alts image_previews=page.gallery_previews random=true index_items=3 photoswipe=true %}

{% include photo-credit.html id="madrid-gallery" %}
