---
title: Generate a theme from your color
subtitle: Build a palette from one primary color with the Auto Themer, and set your own fonts
series:
  - id: how-to
    order: 4
render_with_liquid: false
---

The Auto Themer turns one primary color into a full palette: buttons,
links, status colors, page surfaces and text, with readable contrast in
light and dark modes. Use it when no skin in the [catalog](../skins) fits
your brand. All settings go in `_config.yml`.

## Generate the palette

Select `skin: auto` and give the primary color as `primary-base`:

```yaml
chulapa-skin:
  skin: auto
  use-dual-mode: true
  vars:
    primary-base: "#285d70"
```

- Quote hexadecimal colors: YAML reads an unquoted `#` as a comment.
  Other CSS colors work too, such as `"oklch(0.5 0.1 230)"`.
- `use-dual-mode: true` adds a generated dark mode and the color mode
  selector. Leave it out for a light site only.
- chulapa's `primary` key also works and sets `primary-base`.

To start from a bundled skin and only fill the colors it leaves unset, keep
its name and add `autothemer: true` instead of `skin: auto`.

## Use another color in dark mode

The dark mode reuses the light primary. To choose a lighter one, define the
dark mode in its own section and turn on generation there:

```yaml
chulapa-skin:
  skin: auto
  vars:
    primary-base: "#285d70"
chulapa-skin-dark:
  autothemer: true
  vars:
    primary-base: "#8bb8c9"
```

`chulapa-skin-dark` replaces `use-dual-mode`.

## Override single colors

Any color in `vars` wins over the generated one. Set a status color, the
page background or the link color:

```yaml
chulapa-skin:
  skin: auto
  use-dual-mode: true
  vars:
    primary-base: "#285d70"
    success-base: "#2e7d32"
    bg-body: "#f7f3eb"
    link-color: "light-dark(#1d4f61, #9cc9da)"
```

With `use-dual-mode`, the page background, body text and link colors apply
to the main mode only, and the dark mode generates its own. To set both, use
`light-dark()` with the light and the dark value, as `link-color` does.

## Change the fonts

Load the fonts from Google Fonts with `google_fonts`, then apply them with
the font tokens:

```yaml
google_fonts:
  - url: https://fonts.googleapis.com/css2?family=Rubik:wght@400;700&family=Raleway:wght@700&display=swap

chulapa-skin:
  skin: auto
  vars:
    primary-base: "#285d70"
    body-font-family: "Rubik, sans-serif"
    heading-font-family: "Raleway, sans-serif"
    font-mono: "ui-monospace, monospace"
```

Loading a font does not apply it: set the token for each family you load.
chulapa's `googlefonts`, `font-family-base` and `headings-font-family` also
work.

## Check the result

Restart `jekyll serve` and open the home page and a post in both modes.
Check buttons, links, alerts and code blocks. Colors you set by hand skip
the generator's contrast adjustments, so check those in each mode.

The [theming reference](theming#configure-tokens) lists every token and how
the generator, skins and your settings take precedence.
