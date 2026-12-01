---
layout: default
title: Reboot elements
subtitle: The Markdown elements that chulapa's reboot styled, from its kitchen sink
header_type: base
permalink: /test/article/reboot/
published: false
---

Each section repeats an example from chulapa's
[Kitchen Sink](https://dieghernan.github.io/chulapa/demo/15-kitchen-sink)
or its documentation, to compare the rendering of the elements that
`_sass/chulapa/_reboot.scss` styled.

## Images

![Madrid rooftops at dusk]({{ '/test/_fixtures/gallery/javygo-mnItwT1ogBM-unsplash.jpg' | relative_url }})

Rooftops of the Centro district at dusk, seen from a terrace above the old
market, with the towers of the cathedral in the distance.
{: .caption}

<figure>
  <img src="{{ '/test/_fixtures/gallery/pelayo-arbues-JtvlCing_GU-unsplash.jpg' | relative_url }}" alt="A street in Madrid">
  <figcaption>A figure caption describes the image above.</figcaption>
</figure>

## Tables

A short table pairs each file with its purpose.

| File | Purpose |
| --- | --- |
| `_config.yml` | Site settings |
| `index.md` | Home page |

| Check | Status | Time |
| :--- | :---: | ---: |
| Links | Done | 2 min |
| Mobile view | Done | 5 min |
| Keyboard | Pending | 4 min |

| Option | Example | Asset |
| --- | --- | --- |
| `chulapa_skin.highlight_theme` | `chulapa-light-github` | `/assets/css/highlight/chulapa-light-github.css` |
| `og_image` | `/test/_fixtures/gallery/javygo-mnItwT1ogBM-unsplash.jpg` | `/assets/img/site/og-default.png` |

## Horizontal rule

The paragraph above the rule.

---

The paragraph below the rule.

## Blockquotes

> Preview the article at the width your readers are likely to use.

<blockquote>
  <p class="mb-0">Check the preview with a keyboard before signing off.</p>
  <footer class="blockquote-footer">Alex Rivera, <cite>Sample editorial checklist</cite></footer>
</blockquote>

> A quote can hold another quote.
>
> > Nested quotes indent without a second border.
>
> And the outer quote continues.

## Code

```yaml
layout: default
show_toc: true
mermaid: true
```

## Lists

1. Write the draft.
2. Preview the generated page.
3. Publish after review.

- Check the article metadata.
- Review the media:
  - Check image descriptions.
  - Try the video controls.

Draft
: An article still being edited.

Preview
: A build you can inspect before publication.

### Task list

- [x] Save a backup or migration branch and record important URLs.
- [ ] Review local layouts, includes and assets for old theme overrides.

## Card

<div class="card mb-5">
  <img class="card-img-top" src="{{ '/test/_fixtures/gallery/juan-domenech-F2bHDQzdjQA-unsplash.jpg' | relative_url }}" alt="">
  <div class="card-body">
    <h3>A card heading</h3>
    <p>Cards keep their own spacing.</p>
  </div>
</div>

## Footnotes

Preview the draft locally,[^preview] check its public URL after deployment,[^canonical]
and sign off after a keyboard pass.[^keyboard]

[^preview]: A local preview shows your current files before they reach the public site.
[^canonical]: The canonical URL is the preferred public address for a page.
[^keyboard]: Test Tab and Enter on links and controls, and check that focus is visible.
