---
layout: default
title: Image captions
subtitle: Captions that take their image's width
header_type: base
permalink: /test/snippets/figures/
published: false
---

A 600px image, narrower than the 95% box from `md` up:

![A blue square with a sun]({{ '/test/_fixtures/figures/figure-600.svg' | relative_url }})

The caption starts at the image's left edge and wraps to its width, even when the caption is long enough to need several lines.
{: .caption}

A linked image:

[![A linked blue square]({{ '/test/_fixtures/figures/figure-600.svg' | relative_url }})](https://example.org/)

A caption under a linked image.
{: .caption}

A narrow image:

![A small brown square]({{ '/test/_fixtures/figures/figure-120.svg' | relative_url }})

A narrow image keeps a readable caption width.
{: .caption}

A large photograph that fills the 95% box:

![Rooftops of Madrid]({{ '/test/_fixtures/juan-gomez-XO3v5IAeAR4-unsplash.jpg' | relative_url }})

A caption under a photograph wider than the column.
{: .caption}

These stay as written:

A caption before its image.
{: .caption}

![A blue square before its caption]({{ '/test/_fixtures/figures/figure-600.svg' | relative_url }})

![A square with a class]({{ '/test/_fixtures/figures/figure-600.svg' | relative_url }}){: .img-fluid}

A caption after an image with a class.
{: .caption}

An image with text ![inline]({{ '/test/_fixtures/figures/figure-120.svg' | relative_url }}) in its paragraph.

A caption after a paragraph with text.
{: .caption}
