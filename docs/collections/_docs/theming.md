---
title: Theming and skins
subtitle: Skins, the Auto Themer, color modes and theme tokens
series:
  - id: reference
    order: 3
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

<span class="chulapa">chulapa2</span> styles pages with Bootstrap
**6.0.0-alpha.2**, loaded from its CDN. Colors, fonts, borders and spacing
are CSS custom properties, or tokens, that a skin, the Auto Themer and your
settings can change. Token names on this page refer to that release.
[Bootstrap CSS][bootstrap-dist] · [CSS variables][bootstrap-vars] · [Theme][bootstrap-theme]

## Skin settings

Set these under `chulapa-skin`, for the main appearance, and
`chulapa-skin-dark`, for the alternate one.

| Setting | Effect |
| --- | --- |
| `skin` | A [bundled skin](#bundled-skins), or `auto` for a palette generated from `primary-base`. An unknown name adds no skin. |
| `autothemer` | `true` generates a palette from `primary-base`. See [How the Auto Themer works](#auto-themer). |
| `vars` | [Tokens](#configure-tokens) that override the skin and the generated palette. |
| `highlight` | A [code highlighting palette](#syntax-highlighting-palettes). |
| `use-dual-mode` | Only under `chulapa-skin`. `true` adds an alternate appearance and the color mode selector. |
| `initial-mode` | Only under `chulapa-skin`. `system` starts first visits in the device's mode. By default they start with the main appearance. |

The selector appears with `use-dual-mode: true` or a `chulapa-skin-dark`
section, which takes precedence. Without either, the site has one
appearance and loads no selector script. [Choose a skin](choose-a-skin)
walks through the options.

Open the [skin variables explorer](../variables) to inspect resolved colors,
font stacks and spacing in the bundled skins before choosing overrides.

## What you can customize

| To change | Set these tokens in `vars` |
| --- | --- |
| Theme colors | `primary-base`, `secondary-base`, `success-base`, `warning-base`, `danger-base` and `info-base`. With the Auto Themer, `primary-base` alone derives the others. Override one role, such as `success-bg`, to change only it. |
| Page and surfaces | `bg-body`, `fg-body`, `fg-3` for muted text, and `bg-1` to `bg-4` for surfaces. |
| Text | `body-font-family`, `body-font-size`, `body-font-weight`, `body-line-height`, `font-mono`, `heading-font-family`, `heading-font-weight`, `heading-line-height` and `heading-color`. |
| Links | `link-color`, `link-hover-color` and `link-decoration`. A link color without a hover color also applies on hover. |
| Borders and corners | `border-color`, `border-width`, `border-style` and the `radius-*` scale. |
| Shadows and spacing | `shadow-strength`, `box-shadow-inset`, `spacer` and the size tokens. |
| Focus and forms | `focus-ring-width`, `primary-focus-ring`, `btn-input-padding-x` and `control-checked-bg`, or local tokens such as `control-border-color` on `.form-control`. |
| Code | `code-color` and `font-mono`, and a [highlighting palette](#syntax-highlighting-palettes). |
| Navbar, footer, hero and landing page | The [component properties](#component-properties). |

A token that a component declares itself, such as a button's radius,
changes only when set on that component. Some Bootstrap utilities have
fixed values and need custom CSS.

## Configure tokens

```yaml
chulapa-skin:
  skin: gitdev
  autothemer: true
  vars:
    primary-base: "#285d70"           # Seed for derived primary roles
    success-base: "oklch(0.63 0.18 145)"
    primary-bg: "#18455b"             # Explicit solid background wins
    body-font-family: '"Inter", system-ui, sans-serif'
    heading-font-weight: 700
    "--bs-border-width": "2px"
    btn-input-padding-x: "calc(var(--bs-spacer) * 1.5)"
    ".form-control":
      control-border-color: "#345678"
    ".btn-solid":
      btn-border-radius: "0.75rem"
chulapa-skin-dark:
  autothemer: false
  vars:
    primary-base: "#809bb5"
    primary-bg: "#234063"
```

- A bare name, such as `primary-base`, adds the `--bs-` prefix. A name
  starting with `--` is written as it is.
- Values are CSS: colors in any notation, font stacks, lengths, `calc()`,
  `var()` and `light-dark()`. Quote hexadecimal colors in YAML.
- A key that is a class name, such as `".form-control"`, sets its tokens on
  that component only. Use custom CSS for other selectors.
- `enable-rounded: false` sets every `radius-*` token to `0`.
- A fully prefixed name wins over its bare equivalent.

The theme skips invalid names, lists, multi-line strings and values that
could break out of the declaration. The browser ignores a value that does
not fit the property that uses it.

### Component properties

These <span class="chulapa">chulapa2</span> properties style its own
components. Set them in `vars` or in custom CSS. Skins set some of them.

| Property | Effect |
| --- | --- |
| `--chulapa-skin-nav-bg`, `--chulapa-skin-nav-fg` | Navbar background and text. |
| `--chulapa-skin-nav-border` | Line under the navbar. Skins whose light navbar matches the page set it; in the others it is transparent unless you set it. |
| `--chulapa-skin-nav-hover`, `--chulapa-skin-nav-hover-bg` | Navbar link text and background on hover. |
| `--chulapa-skin-nav-active`, `--chulapa-skin-nav-disabled` | Current and disabled navbar links. |
| `--chulapa-skin-nav-brand` | Navbar brand. It keeps its color on hover. |
| `--chulapa-footer-bg`, `--chulapa-footer-color` | Footer background and text. The footer defaults to the navbar background. |
| `--chulapa-footer-link-color`, `--chulapa-footer-link-hover-color` | Footer links, and on hover. |
| `--chulapa-hero-bg`, `--chulapa-hero-color` | Hero and splash header background and text. |
| `--chulapa-heading-letter-spacing`, `--chulapa-heading-text-transform` | Letter spacing and capitalization of the callout titles. Skins set them to match their headings. |
| `--chulapa-comments-accent`, `--chulapa-comments-fill` | Links and main buttons of the Giscus and Disfora comments, whose button text takes the page background. They default to the emphasized primary and accent colors. |
| `--chulapa-landing-bg`, `--chulapa-landing-color` | Landing page background and text. Without them, the landing page takes the hero's colors. Set both, so the text keeps its contrast. |

With only a navbar or footer background, the missing text, link and brand
colors turn black or white, whichever reads better on it.

## Load fonts

`google_fonts` loads Google Fonts stylesheets, each with a `url`. Then set
the font tokens to use them:

```yaml
google_fonts:
  - url: "https://fonts.googleapis.com/css2?family=Raleway&family=Rubik&display=swap"
chulapa-skin:
  vars:
    body-font-family: '"Rubik", system-ui, sans-serif'
    heading-font-family: '"Raleway", sans-serif'
```

Both appearances can use the loaded families. Bundled skins load their own
fonts.

## Syntax highlighting palettes

`highlight` takes `theme`, `plain` or one of 71 fixed palette names,
case-insensitive. The [palette previews](syntax-highlighting) show each
one, such as `github`, `github.dark`, `dracula`, `gruvbox.dark`,
`nord.darker`, `solarized.light` and `stackoverflow.dark`.

- `theme`, the default, colors code with the skin's palette and follows the
  color mode and the Auto Themer. Keywords, types, functions, strings and
  numbers each take one of the skin's color roles, and keywords are bold.
  Diff changes and marked lines take the skin's subtle surfaces.
- `plain` shows code in the page's text color on a neutral surface, without
  token colors, and follows the color mode. Diff changes and marked lines
  take darker surfaces.
- `default` is Pygments' default palette, on a light background.
- The alternate appearance uses the main palette unless it sets its own.

Only the selected palettes are compiled into `assets/css/main.css`. Fixed
palettes keep their original colors, so some have lower contrast than
`theme`, often in diff lines, and some leave lines marked with `mark_lines`
unmarked. Use `theme` or `plain` when contrast matters.

## Auto Themer

With `autothemer: true`, or `skin: auto`, the theme derives a palette from
`primary-base`, or Bootstrap's blue without one:

- the primary roles: backgrounds, text, borders and focus rings;
- secondary, success, warning, danger and info, blended with the primary;
- the page background, text and surfaces, tinted with the primary;
- link and checked-control colors with enough contrast on the page.

It works in OKLCH, in the browser, so the palette follows the color mode. A
named skin and your `vars` override any generated value.
[Generate a theme from your color](auto-themer) shows it step by step.

## Automatic color variants

With `use-dual-mode: true` and no `chulapa-skin-dark`, the alternate
appearance is:

- the skin's named counterpart, listed in [bundled skins](#bundled-skins);
- otherwise, a variant generated from the skin. It keeps the skin's fonts,
  shapes and primary color, and generates surfaces, text and links for the
  other mode.

The variant shares every `chulapa-skin.vars` token except `bg-body`,
`fg-body`, `link-color` and `link-hover-color`, which it derives from its
own surface. To set one of those for both modes, use `light-dark()`:

```yaml
chulapa-skin:
  skin: auto
  use-dual-mode: true
  vars:
    primary-base: "#285d70"
    bg-body: "#f7f3eb"                          # Light only
    code-color: "light-dark(#123456, #c9e2ff)"  # Both modes
```

Shared colors override generated ones in both modes, so check their
contrast in each. `chulapa-skin-dark` is an independent configuration:
copy the `vars` it needs.

The first visit shows the main skin, so a dark main skin starts dark.
`data-bs-theme` on the page follows the active appearance, and Bootstrap's
rules for that mode apply. A generated variant can only be the alternate
appearance.

## Precedence

The cascade applies these stages in order, the later winning:

1. Bootstrap defaults.
2. The generated palette, when enabled.
3. The skin.
4. Configured bases, such as `primary-base`.
5. Other `vars` tokens, on the root or a component.
6. Custom CSS loaded afterwards, such as `custom.scss`.

The theme writes its stages as unlayered rules at `:root` specificity, so
any later `:root` or component rule overrides them.

A token whose value uses `var()` resolves on the element where it is
declared. Changing `primary-base` on `:root` updates the roles derived
from it there. Changing it on a single component does not: set that
component's own tokens, or the derived token, on the same element.

| Kind | Examples | Where it is declared |
| --- | --- | --- |
| Primitive | `blue-500`, `spacer`, `radius-5` | The root. Changes every token that uses it. |
| Semantic | `primary-base`, `bg-body`, `fg-body`, `link-color` | The root, for each color mode. |
| Derived | `primary-bg`, `primary-fg`, `primary-border` | The root, from the semantic bases. |
| Local | `theme-bg` on `.theme-primary`, `btn-bg` on `.btn-solid`, `control-padding-x` on `.form-control` | The component. Wins over inherited values. |

## Bundled skins

The [skin catalog](../skins) previews every skin. Names in the same family
pair up with `use-dual-mode`:

| Family | Names | Alternate with `use-dual-mode` |
| --- | --- | --- |
| Butterfly | `butterfly`, `butterfly-dark`, `butterfly-dim` | Butterfly Dark from Butterfly, or Butterfly from either dark skin |
| GitDev | `gitdev`, `gitdev-dark` | The other GitDev skin |
| Twitter | `twitter`, `twitter-dim`, `twitter-lights-out` | Lights Out from Twitter, or Twitter from either dark skin |
| Original light | `chulapa`, `focal`, `navi`, `pear`, `towards` | Generated |
| Academic Pages | `academia` | Academic Pages' native dark palette |
| Laurel | `laurel` | Its own dark palette |
| Media | `media` | Its own dark palette |
| Expressive | `expressive` | Its own dark palette |
| Glass | `glass` | Its own dark palette |
| Charcoal | `charcoal` | Its own dark palette |
| Bootswatch, dark | `cyborg`, `darkly`, `quartz`, `slate`, `solar`, `superhero`, `vapor` | Bootswatch's native light palette |
| Bootswatch, light | `cerulean`, `cosmo`, `flatly`, `journal`, `litera`, `lumen`, `lux`, `pulse`, `sandstone`, `simplex`, `spacelab`, `united`, `yeti`, `zephyr`, `materia`, `minty`, `brite`, `morph`, `sketchy`, `versa` | Bootswatch's native dark palette |
| Original dark | `listen` | Generated |
| TopHat | `deeply`, `electro`, `graymor`, `hollar`, `lymcha`, `mickie`, `minco`, `monotone`, `preptor`, `skeeblu`, `sunset`, `wandoo` | Generated |
| Universal | `universal` | Generated |

TopHat skins come from [TopHat](https://github.com/ThemesGuide/top-hat),
Bootswatch skins from [Bootswatch](https://bootswatch.com/) 6 and
Universal from
[hugo-universal-theme](https://github.com/devcows/hugo-universal-theme),
all under the MIT license, whose notice travels in the generated CSS.
The legacy name `hootstrap` selects `hollar`.

### Why Glass can look opaque

When your browser reports reduced transparency or increased contrast, Glass
uses opaque surfaces and removes blur and glass highlights. This is expected.
You can keep your accessibility preferences and site settings as they are.

You can find the transparency setting on your device here.

- **Windows 11** → Settings → Accessibility → Visual effects → Transparency effects
- **macOS** → System Settings → Accessibility → Display → Reduce transparency
- **iOS** → Settings → Accessibility → Display & Text Size → Reduce Transparency
- **Android** — Settings vary by device and manufacturer. On Samsung Galaxy
  devices, go to Settings → Accessibility → Vision enhancements →
  Reduce transparency and blur. Some browsers may not report this preference
  to websites.

<details markdown="1">
<summary>Check what your browser reports</summary>

Run these checks in the browser console. If either returns `true`, Glass
uses opaque surfaces even when the browser supports `backdrop-filter`.

```js
matchMedia("(prefers-reduced-transparency: reduce)").matches
matchMedia("(prefers-contrast: more)").matches
```

</details>

### Contrast exceptions

Skins keep their authored palettes. Where a color measured below 4.5:1 for
text, skins take a readable color of the same hue. These combinations keep
their original colors and stay below the threshold:

- Hollar's white primary button label at rest and on keyboard focus, which
  reads at 4.48:1.
- Resting navigation links in Graymor, Hollar, Minco and Sunset, plus
  Hollar's navbar brand and hero text and Lymcha's hovered and focused
  navigation links. These read at 4.09:1 or higher.
- Bootswatch skins and Universal keep the colors and states of their
  original buttons, badges, alerts, forms and navigation, such as the
  navbar links in Journal and Litera and white labels on light fills.
- Morph and Brite retain some low-contrast Bootstrap states in both color
  modes. In light mode, Morph's body text reads at 2.63:1 and Brite's
  primary button focus ring reads at 1.23:1. Some of Morph's theme components
  also fall below the thresholds, including article navigation and
  pagination.

The [contrast register](https://github.com/dieghernan/chulapa2/blob/main/test/browser/third-party-contrast.json)
lists the measured exceptions by skin, color mode and interaction state.

[bootstrap-dist]: https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.css
[bootstrap-vars]: https://getbootstrap.com/docs/6.0/getting-started/css-variables/
[bootstrap-theme]: https://getbootstrap.com/docs/6.0/customize/theme/
