---
title: Architecture on Bootstrap 6
subtitle: How the theme turns settings into pages, and why it is built this way
series:
  - id: explanation
    order: 1
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Explanation
    url: /docs#explanation
---

<span class="chulapa">chulapa2</span> is a Jekyll theme with as little of
its own machinery as possible. Bootstrap 6 supplies the components, the
utilities and the color modes. The theme adds layouts, a few components of
its own and the settings that tie them to `_config.yml`.

## What happens at build time

Jekyll reads your content and settings and writes plain HTML, CSS and
JavaScript files. Three parts of the theme take part:

- **Layouts** wrap each page. `minimal` writes the document, the navbar and
  the footer. `default` builds on it with the header and the article, and
  the listing layouts build on `default`. A custom layout can start from any
  of them.
- **Includes** render the pieces: the header, the author card, the series
  panel, galleries, metadata. The [public includes](includes) are a stable
  interface for your pages. The rest can change between releases.
- **One stylesheet**, `assets/css/main.css`. Liquid writes the skin, the
  Auto Themer and your `vars` as CSS custom properties, and Dart Sass only
  formats the result. Bootstrap itself is not compiled.

The output is a static site. Any host that serves files can publish it.

## Bootstrap from a CDN

Every page loads Bootstrap's compiled CSS and JavaScript from jsDelivr, at a
fixed release with an integrity check, and Bootstrap Icons the same way.
Updating Bootstrap means changing one version number.

Not compiling Bootstrap means Sass variables cannot change it. Bootstrap 6
does not need them: its colors, fonts, spacing and component settings are
CSS custom properties, which the theme sets after Bootstrap loads. A skin
is a list of those properties, so changing the primary color is a change of
one value, not a rebuild of the framework.

## Styles in cascade layers

Bootstrap 6 places its components and utilities in CSS cascade layers. CSS
outside a layer always wins over CSS inside one, whatever its specificity.
The theme keeps its token rules outside the layers, so they override
Bootstrap's defaults, and leaves utilities such as `.w-100` in charge of
the elements they are applied to.

Your `custom.scss` loads last. Rules outside a layer override the theme and
Bootstrap's utilities; rules in the `custom` layer give way to utilities.
[Add your own CSS and HTML](custom-css-and-html) shows both.

## JavaScript on demand

The theme uses no framework and no build step for scripts. Each feature
has a small ES module, and a page loads it only when its content needs it:
the carousel script with a carousel, the copy button with a code block,
Mermaid with a diagram. Large libraries, such as MiniSearch, PhotoSwipe and
Mermaid, load from jsDelivr when a visitor first uses them.

Pages work without JavaScript. Links, navigation, galleries and the search
page form keep their basic behavior, and scripts add to it.

## Color modes

Bootstrap 6 switches colors with the `data-bs-theme` attribute. The theme
writes the tokens of both appearances in the same stylesheet, with CSS's
`light-dark()` function where a value differs by mode. A short script in `<head>` reads the visitor's choice,
stored in the browser, before the page paints, so the page does not flash
in the wrong mode.

## Extending without copying

A site can replace any theme file with its own copy, but the copy stops
receiving fixes. The theme offers smaller entry points instead:
[custom files](configuration#custom-files) for HTML in the head, at the end
of the body or after each article, and `custom.scss` for styles. Keep
copies for the rare cases these do not cover.
