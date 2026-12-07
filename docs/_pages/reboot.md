---
layout: default
title: Reboot elements
subtitle: The Markdown elements that <span class="chulapa">chulapa</span>'s reboot styled, from its kitchen sink
header_type: base
permalink: /reboot
series:
  - id: demos
    order: 1
---

{% include snippets/series-chapters.html %}

Each section repeats an example from <span class="chulapa">chulapa</span>'s
[Kitchen Sink](https://dieghernan.github.io/chulapa/demo/15-kitchen-sink)
or its documentation, to compare the rendering of the elements that
`_sass/chulapa/_reboot.scss` styled.

## Images

![A test photograph](https://picsum.photos/id/289/800/500)

Stalls at closing time, after the last round of the day.
{: .caption}

<figure class="figure">
  <img class="figure-img img-fluid rounded" src="https://picsum.photos/id/289/800/500" width="800" height="500" alt="A test photograph">
  <figcaption class="figure-caption">Stalls at opening time</figcaption>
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

| Stall | Speciality | Note |
| --- | --- | --- |
| `north-corner` | `seasonal-fruit-and-vegetables-from-the-valley` | Opens before the bakery and closes after the last delivery |
| `south-arcade` | `cured-meats-cheese-and-preserves-in-jars` | Shares its tables with the café on rainy mornings |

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

## Code

```yaml
layout: default
show_toc: true
mermaid: true
```

## Disclosures

Use the native HTML `<details>` and `<summary>` elements to create
expandable content. The disclosure marker uses a Bootstrap Icons chevron
that adapts to color modes, RTL layouts, and reduced-motion preferences.
No JavaScript is required.

<details>
  <summary>Additional information</summary>
  <p>This content is displayed when the details element is open.</p>
</details>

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
  <img class="card-img-top" src="https://picsum.photos/id/289/400/100" alt="">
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
