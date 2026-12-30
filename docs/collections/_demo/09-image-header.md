---
title: Image header
subtitle: A centered image above the title
excerpt: The image header centers a logo or illustration above the title.
categories: [layouts]
tags: [layout-default, header-image, image]
header_type: image
header_image: /assets/img/site/brand-color.webp
header_image_width: 512
header_image_height: 512
header_image_alt: chulapa2 logo with an LA ligature and a superscript 2
---

An `image` header centers `header_image` above the title, for a logo or an
illustration. An image with its own background, or a transparent one, looks
right in both color modes. The logo is 512 pixels wide and tall. Giving
both dimensions keeps the title in place while the logo loads.

See the [header settings]({{ '/docs/front-matter' | relative_url }}#header).

```yaml
---
title: Image header
header_type: image
header_image: /assets/img/site/brand-color.webp
header_image_width: 512
header_image_height: 512
header_image_alt: chulapa2 logo with an LA ligature and a superscript 2
---
```
