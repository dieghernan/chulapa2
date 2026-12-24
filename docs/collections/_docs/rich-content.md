---
title: Add rich content
subtitle: Callouts, quotes, galleries, carousels, video, diagrams, math, footnotes and icons
series:
  - id: how-to
    order: 8
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

Write posts and pages in Markdown, and add these components where the text
needs them. The [components page](../sink) shows each one rendered.

## Callouts

Put a class on the paragraph after it:

```markdown
Back up your site before upgrading.
{: .callout-warning}
```

The classes are `callout-note`, `callout-tip`, `callout-important`,
`callout-warning` and `callout-caution`. Each shows its title and icon.

## Quotes with a source

A Markdown quote takes Bootstrap's quote style without a class. To name its
source, end it with a paragraph that has the `blockquote-footer` class:

```markdown
> Read the article aloud once before publishing it.
>
> The editorial checklist
> {: .blockquote-footer}
```

The source then sits inside the quote. To keep it outside, as HTML
recommends, write the quote in HTML with the `blockquote` class on a
`<figure>`:

```html
<figure class="blockquote">
  <blockquote>
    <p>Check the preview with a keyboard before signing off.</p>
  </blockquote>
  <figcaption class="blockquote-footer">Alex Rivera, <cite>Sample editorial checklist</cite></figcaption>
</figure>
```

Both look the same. Bootstrap's
[blockquote documentation](https://getbootstrap.com/docs/6.0/content/typography/#blockquotes)
shows other alignments.

## Image galleries and carousels

Give a folder of images a gallery name in `_config.yml`:

```yaml
defaults:
  - scope:
      path: assets/img/gallery
    values:
      image_col: gallery
```

Then show them as a masonry grid or a carousel:

```liquid
{% include snippets/masonry.html internal="gallery" %}

{% include snippets/carousel.html internal="gallery" controls=true indicators=true %}
```

- `external="https://…/a.jpg, https://…/b.jpg"` takes images from other
  sites instead.
- The carousel advances every 5 seconds and has a pause button. Set
  `interval=0` to change slides only by hand.
- `photoswipe=true` on either include opens the images full screen in
  [PhotoSwipe](https://photoswipe.com/), which loads only on that page.
  The viewer shows each image's alternative text from `image_alts` as a
  caption below it.
- `image_previews=page.gallery_previews` shows lighter copies in the page
  and opens the originals in the viewer. See
  [Optimize your images](optimize-images#use-lighter-copies-in-a-gallery).

See the [gallery demos](../demo/12-image-galleries) for working examples.
For a single image with a caption, see
[Add a post, a page and an image](first-post-and-page#3-write-a-post).

To open a single image in PhotoSwipe, link it to its file and mark the link
with `data-photoswipe="image"`:

```markdown
[![Rooftops of Madrid](/assets/img/rooftops.jpg)](/assets/img/rooftops.jpg){: data-photoswipe="image"}
```

The image opens on its own, with its alternative text as the caption. Write
that text: it also names the link, which otherwise gets a numbered "Open
image" label once the script runs. A caption paragraph below the image still
works. Without JavaScript, the link opens the file.

## Video and audio

```liquid
{% include snippets/video.html provider="youtube" id="1hXYuWTWVww" name="Menorca, Isla Bonita" %}

{% include snippets/video.html fileurl="/assets/video/walk.mp4" name="A walk in Retiro" %}

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" type="track" title="Belief by John Mayer on Spotify" %}
```

`provider` accepts `youtube`, `vimeo`, `dailymotion`, `google-drive` and
`bilibili`. YouTube shows a preview and loads the player when the reader
selects Play. The preview links directly to the video without JavaScript.
If the video is the main content of the page, use `nolazy=true` on
`snippets/video.html` to include the player in the initial HTML. Other
iframe players load lazily. `name` labels the player for screen readers.
Spotify's `type` is `track`, `album` or `playlist`.

Try the [YouTube and Spotify demo](../demo/13-video-and-audio).

## Diagrams

Set `mermaid: true` in the front matter and write a
[Mermaid](https://mermaid.js.org/) diagram in a fenced block:

````markdown
```mermaid
flowchart LR
  accTitle: Publishing flow
  accDescr: A commit starts a build, which publishes the site.
  A[Commit] --> B[Build] --> C[Publish]
```
````

`accTitle` and `accDescr` describe the diagram to screen readers. The
diagram follows the color mode. The [Mermaid demo](../demo/11-mermaid-diagrams)
shows both a flowchart and a sequence diagram with their source.

## Line numbers

Write a code block with Jekyll's `highlight` tag and `linenos` to number its
lines:

```liquid
{% highlight python linenos %}
from pathlib import Path
{% endhighlight %}
```

The numbers sit in a gutter beside the code, and the copy button leaves them
out. Add `mark_lines="3 4"` to highlight lines 3 and 4, with or without
`linenos`.

## Copy buttons

Code blocks get a copy button. For two seconds after each copy, its icon
turns into a check mark, or a cross if the copy failed, and devices with a
mouse also show a tooltip. To copy any other text, such as a command, add a
hidden button with the text in `data-chulapa-copy`:

```html
<button class="btn-outline btn-sm align-items-baseline" type="button" data-chulapa-copy="bundle exec jekyll serve" hidden>
  Copy the command <i class="bi bi-copy" aria-hidden="true"></i>
</button>
```

The theme shows the button once its script runs, and its `bi-copy` icon
confirms each copy in the same way. Keep the button inside the page content.

## Math

Write formulas in one of two ways:

- **MathJax** reads LaTeX, the usual notation for formulas. It suits pages
  with many formulas, and loads a script on the pages that use it.
- **MathML** is HTML that browsers draw themselves. It needs no setting and
  no script, so it suits pages with a few formulas.

### LaTeX with MathJax

Set `mathjax: true` in the front matter and write the formula between `$$`:

```markdown
The area of a circle is $$A = \pi r^2$$.

$$
e^{i\pi} + 1 = 0
$$
```

A formula on its own lines shows as a centered block. See both forms in
the [math demo](../demo/04-hero-project#mathematics).

### MathML without a script

Write a `<math>` element in the Markdown file. Add `display="block"` to show
the formula as a centered block:

```html
The area of a circle is <math><mi>A</mi><mo>=</mo><mi>π</mi><msup><mi>r</mi><mn>2</mn></msup></math>.

<math display="block">
  <mfrac><mn>1</mn><mn>2</mn></mfrac>
  <mo>+</mo>
  <mfrac><mn>1</mn><mn>3</mn></mfrac>
  <mo>=</mo>
  <mfrac><mn>5</mn><mn>6</mn></mfrac>
</math>
```

In these elements, `mi` is a variable, `mn` a number and `mo` an operator.
MDN lists [every MathML element](https://developer.mozilla.org/en-US/docs/Web/MathML/Reference/Element).
To avoid writing long formulas by hand, paste the LaTeX into
[Temml](https://temml.org/) and copy the MathML that it returns.

- Leave `mathjax` out of the page's front matter. With `mathjax: true`,
  MathJax also redraws the MathML on that page.
- Wrap a wide formula in `<div class="overflow-x-auto py-1">`, so that it
  scrolls on small screens.
- Browsers use the math fonts on the reader's device, so formulas can look
  different on each one. Without a math font, large symbols and parentheses
  may stay small.

See the [MathML demo](../demo/16-mathml).

## Footnotes

```markdown
Madrid has been the capital since 1561.[^capital]

[^capital]: Except from 1601 to 1606, when the court moved to Valladolid.
```

The notes collect at the end of the page, with links back to the text.

## Icons

Use any [Bootstrap Icons](https://icons.getbootstrap.com/) class:

```html
<i class="bi bi-geo-alt" aria-hidden="true"></i> Madrid
```

Hide decorative icons with `aria-hidden="true"`. An icon that stands alone,
such as in a link, needs a text label for screen readers. For Font Awesome,
see the [icons reference](configuration#icons).
