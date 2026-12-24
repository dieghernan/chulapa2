---
title: Choose a skin and color modes
subtitle: Give the site a ready-made look and let visitors switch between light and dark
series:
  - id: how-to
    order: 3
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

A skin sets the site's colors, fonts and component styles. Pick one from
the catalog, then decide whether visitors can switch to a dark (or light)
version. All settings go in `_config.yml`. Restart `jekyll serve` after
changing them.

## Set the skin

Browse the [skin catalog](../skins) and note the skin's name, shown in its
settings. Set it under `chulapa-skin`:

```yaml
chulapa-skin:
  skin: journal
```

Keep one `chulapa-skin` section and any other keys under it, such as `vars`.
An unknown name builds without a skin, on Bootstrap's defaults.

## Add a color mode selector

Turn on the alternate appearance with `use-dual-mode`:

```yaml
chulapa-skin:
  skin: journal
  use-dual-mode: true
```

The navbar gains a button, shown at every width, with **Light theme**,
**Dark theme** and **System theme**. The alternate appearance comes from:

- The skin's named counterpart, when it has one, such as `gitdev-dark` for
  `gitdev`. The [theming reference](theming#bundled-skins) lists the pairs.
- A variant generated from the skin otherwise. It keeps the skin's fonts,
  shapes and primary color, with surfaces and text for the other mode.

To pick the alternate yourself, define it in `chulapa-skin-dark` instead.
It is a full configuration of its own, with `skin`, `highlight`,
`autothemer` and `vars`:

```yaml
chulapa-skin:
  skin: flatly
chulapa-skin-dark:
  skin: slate
```

`chulapa-skin-dark` takes precedence over `use-dual-mode`. Copy any `vars`
you want in both modes: each section is independent.

## How visitors switch

- A first visit shows the main skin. A dark main skin starts dark. Set
  `initial-mode: system` within `chulapa-skin` to start in the visitor's
  device mode instead.
- **System** follows the device setting and changes with it.
- The browser remembers the choice across pages and applies it to the
  site's other open tabs.
- Without JavaScript, the site shows the main skin and hides the selector.

Without `use-dual-mode` or `chulapa-skin-dark`, the site has one appearance
and loads no selector script.

## Match the code highlighting

Code blocks follow the skin's colors by default. To use a fixed palette, or
`plain` for uncolored code, set `highlight` with one of the
[palette names](theming#syntax-highlighting-palettes):

```yaml
chulapa-skin:
  skin: gitdev
  highlight: github
chulapa-skin-dark:
  skin: gitdev-dark
  highlight: github.dark
```

An alternate appearance without `highlight` uses the main palette.

## Check both modes

Open the home page and a post in each mode, including on a narrow screen.
Look at code blocks, images with transparent backgrounds, diagrams and
embedded widgets: custom CSS and external content do not follow the
selector by themselves.

To change one color or generate a palette from your own primary color, see
the [theming reference](theming#configure-tokens).
