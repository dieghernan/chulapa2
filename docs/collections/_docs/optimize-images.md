---
title: Optimize your images
subtitle: Prepare photos and figures so pages open quickly, and add lighter copies where they help
series:
  - id: how-to
    order: 9
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

Most sites only need the first section. The others help pages with many
images or large photos. [Accessibility and performance](accessibility-and-performance#fast-by-default)
explains when the theme loads each image.

## Prepare an image

1. Resize it to about 1200 pixels wide, enough for the text column and for
   sharing.
2. Save photos as WebP or JPEG, and drawings and charts as WebP, PNG or
   SVG. An image editor or [Squoosh](https://squoosh.app/) can convert them.
3. For an image in the text, give its size in pixels, so the text below does
   not move when it loads:

   ```markdown
   ![Rooftops of Madrid](/assets/img/rooftops.webp){: width="1200" height="800"}
   ```

   Use the dimensions of the saved file. On a narrow screen, the image
   shrinks to fit the text column and keeps its proportions.

## Reserve space for a header image

For an `image` header, add the original `header_image` file's dimensions in pixels to the
page's front matter so the title stays in place while the photo loads.

```yaml
header_type: image
header_image: /assets/img/rooftops.webp
header_image_width: 1200
header_image_height: 800
```

If you omit `social_image`, the sharing preview uses the header photo.
You can give its dimensions once, either as the header pair above or as
`social_image_width` and `social_image_height` on the page. The header uses
its own complete pair first. The preview inherits the header pair only
when you omit both social dimensions.

With an explicit `social_image`, each image uses its own dimensions.

Reload the page at phone and desktop widths. The photo should stay
centered above the title. If you use `image_small`, keep the same proportions
in both files.

## Speed up a page with many images

Images in the text load with the page and compete with it on slow
connections. Let the ones far down wait until the reader gets close:

```markdown
![Map of the last stage](/assets/img/stage-9.webp){: loading="lazy" width="1200" height="800"}
```

Leave the first images without it, so they are ready when the page opens.

## Add a lighter copy of a header or cover

Listings show the page's image as a thumbnail, and phones show a header
photo in a narrow space. Save a copy about 800 pixels wide, with the same
content and proportions, and name it in the front matter:

```yaml
header_image: /assets/img/rooftops.webp
image_small: /assets/img/rooftops-small.webp
```

With a `social_image`, make the copy from that image instead. The
[`image_small` reference](front-matter#header) lists where it shows.

## Use lighter copies in a gallery

Name the copies in the front matter, each under its original:

```yaml
gallery_previews:
  /assets/img/gallery/park.webp: /assets/img/gallery/small/park.webp
```

Then pass them to the gallery:

```liquid
{% include snippets/masonry.html internal="gallery" photoswipe=true image_previews=page.gallery_previews %}
```

The page shows the copies, and the full-screen viewer opens the originals.

## Check what a page downloads

1. Open the page in a private window, and then the browser's developer
   tools.
2. In the **Network** panel, select **Img** and reload the page.
3. Sort by size. Start with the largest images.

Repeat it with the device toolbar set to a phone, because phones can load
different copies.
