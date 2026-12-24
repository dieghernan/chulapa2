---
title: How the Auto Themer works
subtitle: From one color to a full palette, in the browser
series:
  - id: explanation
    order: 2
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Explanation
    url: /docs#explanation
---

A site's look depends on dozens of colors: buttons, links, borders,
surfaces, alerts, focus rings, in light and dark. Choosing each one by hand
is slow, and it is easy to end up with text that is hard to read. The Auto
Themer derives them all from one color, `primary-base`, so that a single
setting gives a coherent theme. [Generate a theme from your color](auto-themer)
shows how to use it.

## Rules instead of precomputed colors

The theme does not compute the palette when Jekyll builds the site. It
writes CSS rules that describe how each color relates to the primary, and
the browser evaluates them. Two modern CSS features do the work:

- **Relative colors in OKLCH**, such as
  `oklch(from var(--primary) min(l, 0.42) min(c, 0.14) h)`. OKLCH separates
  lightness, chroma and hue, and its lightness matches what eyes perceive.
  Keeping the hue while capping lightness and chroma gives a darker or
  lighter version of the same color that reads well as text.
- **Color mixing**, with `color-mix()`. A surface is mostly white or near
  black with a few percent of the primary, so the page takes a hint of the
  brand color without losing contrast.

Because the rules stay live, changing `primary-base`, even from custom CSS,
updates every derived color without rebuilding the site.

## What it derives

- **Primary roles.** The solid background, text, border and focus ring of
  primary elements. Text and backgrounds are clamped to a lightness that
  keeps contrast on the page; borders and focus rings to one that stands
  out from it.
- **Other theme colors.** Secondary, success, warning, danger and info start
  from Bootstrap's gray, green, yellow, red and cyan, mixed with 14% of the
  primary so they belong to the same family. Each then gets its own roles,
  as the primary does.
- **Page and surfaces.** The body background and text, and the four surface
  steps `bg-1` to `bg-4`, are grays tinted with the primary.
- **Links and controls.** Links and checked checkboxes use the derived
  primary text and background instead of the raw color, which may be too
  light or too dark to read.

## Light and dark from one rule

Each derived color is written with `light-dark()`, which picks its first
value in light mode and its second in dark mode. In light mode, primary text
is clamped dark; in dark mode, light. The same `primary-base` therefore
gives two readable palettes, and the color mode selector switches between
them instantly.

## Your choices win

The generated palette is the first layer, not the last. A bundled skin
comes after it, then any base color you set, then the rest of your `vars`.
Each layer only overrides what it sets. A skin keeps its authored colors
and the Auto Themer fills the roles it leaves open; a single `vars` entry,
such as `success-bg`, changes that role and nothing else.

The trade-off is that an explicit color is not checked. If you set a color
yourself, check its contrast in both modes. The [theming reference](theming#precedence)
lists the order of the layers.
