---
published: false
---

# Skins

How the bundled skins are built, how to review one, and the design decisions
that a review must not undo. [AGENTS.md](../AGENTS.md#4-auto-themer-and-skins)
says who can change each skin, and the [test guide](../test/README.md#skin-checks)
explains the tests.

The measured contrast exceptions are in the registers that the tests read:
[`third-party-contrast.json`](../test/browser/third-party-contrast.json) for
Bootswatch, Academia and Universal, and
[`tophat-contrast.json`](../test/browser/tophat-contrast.json) for TopHat.
This page only records the ones that the tests cannot see. The history of the
migration from chulapa is in this file's Git log, under its former name,
`skin-migration.md`.

## Files

| File in `_includes/skins/` | Contents |
| --- | --- |
| `catalog.html` | One line per skin: name, main mode, counterpart and web fonts. A skin that names itself has both palettes; one without a counterpart gets a generated one. |
| `<skin>.css` | The skin's tokens and component rules. Its own fixes go here. |
| `navbar.css`, `controls.css`, `roles.css` | Shared rules. A change here affects every skin that includes them. |
| `adapt-scheme.css` | Generates the other mode of a skin that has only one. |
| `subtle-callouts.css`, `filled-callouts.css` | Callouts that match tinted or filled alerts. |
| `navbar-ink.css` | Menus and focus rings in the navbar's text color, for navbars on the primary. |
| `bootswatch-forms.css`, `bootswatch-typography.css` | Form controls, and headings, vertical pills and tables, that several Bootswatch skins define alike. When a new Bootswatch revision changes them in one skin, give it an option or its own rules. |
| `darkly-flatly-common.css` | Utilities and custom layers that Darkly and Flatly share. |
| `bootswatch-hues.css` | Rebuilds the color scales from each 500 step that Bootswatch changes. |
| `tophat.css` | Shared base of the TopHat skins. |

The skin catalog of the site is `docs/_data/skin_catalog.yml`. After changing
a skin's look, [regenerate its images](../test/README.md#skin-catalog-images).

## Review a skin

1. Compare the computed styles with the skin's source, using the same markup,
   color mode and state. Let CSS transitions settle before measuring.
2. Go through the [component checks](#component-checks) at 390 and 1280 px, in
   both color modes.
3. Decide where each difference comes from. A stock reading of a third-party
   skin is recorded, not fixed. A problem in chulapa2's compositions is fixed
   in the skin's file.
4. Run the skin's tests and update the registers, with the component, state
   and measured ratio.

### Component checks

- **Navbar menus.** Open a submenu and the color mode menu. Check labels and
  focus rings on the menu surface, including the selected item, hover and
  keyboard focus.
- **Drawer.** Its title repeats the site brand and takes the brand color. It
  needs 4.5:1, as do its links, except the stock colors in the registers. The close button draws its focus ring in
  the navbar's text color.
- **Project links.** Check them on a regular page and on heroes with and
  without a photo: label, boundary and focus ring at rest, on hover, on
  keyboard focus and pressed.
- **Callouts.** All five take the surface, border and corners of the skin's
  alerts, and the font, weight, letter spacing and capitalization of its
  article headings. Check the text, title, links and focus.
- **Wordmark.** The `.chulapa` ligatures work in the navbar brand and in the
  drawer title.

A heading's custom letter spacing and capitalization go in
`--chulapa-heading-letter-spacing` and `--chulapa-heading-text-transform`, so
callout titles can follow them.

## Shared behavior

- **Navbar.** It uses the skin's own surface, and the footer and hero default
  to it. Menus take the navbar's colors. The settings in `vars` override the
  skin in both modes, and a configured background derives the colors that the
  site leaves out.
- **Footer.** Text and links are blended from its surface. Butterfly Dark,
  Butterfly Dim, GitDev, Listen, Media and the Twitter skins set their own
  colors, and Electro, Hollar, Lymcha, Preptor and Wandoo use stronger blends
  to reach 4.5:1.
- **Hero without a photo.** It computes its foreground from its surface.
  Twitter, Mickie and Wandoo pin black text, because white reads 3.0:1 to
  4.4:1 there.
- **Generated modes.** Role foregrounds, links and navbar states keep their
  OKLCH hue, with the chroma capped at 0.14. Only the lightness changes: at
  most 0.42 on light surfaces and at least 0.78 on dark ones, or 0.34 and 0.86
  on hover. Skins with a gray primary keep gray links, except Media.
- **Series progress bar.** It uses the primary foreground on `--bs-bg-3`.
  Skins with their stock palette blend in 30% of the primary base.
- **Callout bands on landing pages.** They mix 55% of the role color with the
  text, and 40% in Towards. Preptor, Lymcha and Electro stay at 1.72 to
  2.54:1, which is accepted because the title names the type.
- **Search.** The dialog and the search page share one composition. In Vapor,
  Quartz, Solar, Superhero, Cyborg and Slate the dialog takes the page's
  surface, because their dialog fill hides links and muted text. The search
  box keeps the skin's own field colors.
- **Code on landing pages.** It keeps the page's code surface, because the
  highlighter's palette is not mixed for the landing color.
- **Blockquotes.** They follow Bootstrap's quote style by design. Do not add
  the surfaces or borders that chulapa's skins gave them.
- **Filled cards.** In Bootstrap 6 alpha, `.card.theme-primary` colors the
  border, header and footer but not the card's background. Skins that adjust
  filled cards do it on explicit `.bg-*` cards.
- **Unknown skin names.** They add no declarations, and `main.css` has a
  comment that names them.

## Bootswatch

The 27 skins follow Bootswatch 6.0.0-alpha.2 at revision
[`5f700abb`](https://github.com/thomaspark/bootswatch/commit/5f700abb4757c9d7e1d5f12bfcef0f58012b8fee),
in both of its palettes. Each one restates the tokens and component rules
that its compiled `bootstrap.css` changes from Bootstrap 6, including the
stock contrast. [Issue #236](https://github.com/dieghernan/chulapa2/issues/236)
records the source of each skin.

### Keep the cascade

- Put each rule in the layer where Bootswatch compiles it, such as
  `@layer forms`, `components` or `custom`, with its own selector after
  `:where(&)`, so it keeps its specificity.
- A later Bootstrap rule of equal specificity wins in the compiled theme.
  Leave the property out where that rule has the same selector, and otherwise
  exclude its selector with `:where(:not(...))`. Lux's transparent button
  background, for example, skips `.btn-solid`.
- Leave out differences that come from Bootswatch compiling against another
  Bootstrap revision and that no theme source sets.

### Callouts

| Alerts | Include | Skins |
| --- | --- | --- |
| Tinted | `subtle-callouts.css` | Cerulean, Journal, Minty, Pulse, Simplex, Spacelab, United, Yeti, Zephyr and, in light mode, Quartz |
| Filled | `filled-callouts.css` | Brite, Cyborg, Darkly, Flatly, Litera, Lumen, Materia, Morph, Sandstone, Slate, Solar and Vapor |

### Decisions by skin

These apply to chulapa2's compositions. The Bootstrap components inside them
keep Bootswatch's reading.

| Skin | Decision |
| --- | --- |
| Brite | The breadcrumb uses dark text in light mode and white in dark mode. The transition of the hero's Project links stops with reduced motion. |
| Cerulean | Links and titles of the compositions use the cyan one step darker, because the stock one is below 4.5:1 on white. Headings stay cyan and the navbar keeps its gradient in dark mode. |
| Cosmo, Lux | Square corners, as in Bootswatch's compiled CSS, also in callouts. Lux and Pulse keep taller navbars. |
| Cyborg, Slate, Solar | The focus ring of the tables of contents uses a color that reads on their surface, as in Materia, Minty and Yeti. |
| Cyborg, Materia, Minty | Menus, drawer and Project links use black text on the primary. The expanded navbar keeps Bootswatch's light links. |
| Materia | Transitions run only without a reduced motion preference. |
| Morph | Navbar, footer and plain hero use the primary blue with dark text. The side table of contents, series and tag cloud use darker text on light surfaces. |
| Quartz | See [below](#quartz). |
| Sandstone | Content links keep its green in dark mode, and navigation keeps the blue primary. |
| Sketchy | Compositions repeat its hand-drawn corners: code blocks the framed `pre`, panels and images the cards, callouts the alerts, table of contents links the pills, the avatar the radios. The full-screen search dialog has square corners. Card groups keep square joins. |
| Slate, Solar | Text on raised and tinted surfaces uses the skin's lighter gray. |
| Solar | In light mode, the links of the tables of contents take its green two steps darker on hover and focus, 6.58:1 instead of 2.75:1. |
| Vapor | Focus rings of the compositions use the body text, as in Sketchy, and the footer has no blend. |
| Yeti | Menus, drawer title, tags and Project links use black on the primary. The footer has no blend. |

### Progress bar labels

Bootstrap writes them in white, whatever the primary. Lux and Versa have a
white primary in dark mode, where the labels read 1:1, so both take the
primary's label color: 17.4:1 and 18.1:1. It is an exception to Bootswatch,
by maintainer decision. Their primary navbar stays dark in dark mode, and so
its label color stays white. The other skins keep the stock reading:

| Below 4.5:1 | Label |
| --- | ---: |
| Cerulean | 3.02:1 |
| Cosmo | 3.97:1 |
| Cyborg | 3.04:1 |
| Journal | 3.14:1 |
| Litera | 3.71:1 |
| Lumen | 3.82:1 |
| Materia | 3.12:1 |
| Minty | 2.08:1 |
| Morph | 3.29:1 |
| Quartz | 4.03:1 |
| Sketchy | 1.61:1 |
| Slate | 3.91:1 |
| Solar | 3.21:1 |
| Superhero | 3.40:1 |
| United | 3.65:1 |
| Yeti | 3.85:1 |

### Quartz

- Its menus, alerts, cards, list groups, toasts and popovers keep the frosted
  glass. chulapa2's raised boxes, callouts and table headers sit on
  `purple-600`, with white text and focus rings. In dark mode the callouts do
  not copy the alerts, which are transparent, so their text does not depend on
  the gradient.
- **Known limitation:** white text straight on the page reads 2.33:1 at the
  cyan start of the gradient, 5.45:1 in its purple middle and 4.41:1 at its
  pink end. Article text and compositions without a surface fall below 4.5:1
  near the edges. It is Bootswatch's design, and the audit cannot see it,
  because it composites background colors only
  ([issue #247](https://github.com/dieghernan/chulapa2/issues/247)).

## TopHat

Compare the 12 skins with the [TopHat distribution][tophat] at commit
`2274176` and its [demos][tophat-demos]: the Sass for the declared values and
the Bootstrap 4.3.1 CSS for the result. Carry over what the Sass declares and
use Bootstrap 6's defaults for the rest. Text may stay down to 4:1 to keep the
original look; readings below 4.5:1 go in the register.

- **Palette.** The eight colors of each skin match TopHat. Its Light and Dark
  swatches map to Bootstrap 6's inverse role, which changes with the mode.
- **Type.** Mickie keeps Bootstrap's root size instead of TopHat's responsive
  scale. Minco uses Nunito with Crete Round headings, and Electro keeps its
  display weight of 600.
- **Buttons.** Bootstrap 6 derives the solid labels, all at 4.5:1 or more.
  Hollar is the exception: it keeps TopHat's white on `#528165`, at 4.48:1.
  Outline buttons use Bootstrap's role foregrounds, because TopHat's own fall
  below 4:1 in 43 of 72 cases. Graymor keeps square buttons, fields and cards.
- **Callouts.** All 12 include `subtle-callouts.css`.
- **Progress bars.** Deeply, Mickie, Skeeblu and Wandoo use the primary's label
  color, because the original labels read 1.46:1 to 3.63:1. Hollar's white
  stays at 4.48:1.

### Filled cards

These keep white text, because the dark body text falls below 4:1. Mickie
keeps the dark text, at 5.92:1.

| Skin | Card | Dark text | White text |
| --- | --- | ---: | ---: |
| Electro | Primary | 2.17:1 | 7.11:1 |
| Graymor | Primary | 1.37:1 | 11.29:1 |
| Graymor | Secondary | 3.74:1 | 4.13:1 |
| Lymcha | Primary | 2.56:1 | 6.02:1 |
| Minco | Primary | 1.19:1 | 12.92:1 |
| Monotone | Primary | 1.03:1 | 15.91:1 |
| Monotone | Secondary | 2.69:1 | 5.74:1 |
| Sunset | Primary | 1.45:1 | 10.63:1 |

### Navbars

Each demo uses Bootstrap 4's dark navbar. chulapa2 keeps its background and
applies equivalent text colors, with 4:1 as the lower bound:

| Skin | Background | Demo rest / hover | chulapa2 rest / hover |
| --- | --- | ---: | ---: |
| Deeply | `#111111` | 5.33 / 18.88 | 5.33 / 18.88 |
| Electro | `#1633FF` | 2.74 / 4.52 | 7.11 / 4.56 |
| Graymor | `#2F3C48` | 4.16 / 7.13 | 4.12 / 7.14 |
| Hollar | `#528165` | 2.32 / 3.27 | 4.34 / 4.48 |
| Lymcha | `#07689F` | 2.69 / 4.10 | 6.02 / 4.11 |
| Mickie | `#F6648C` | 1.73 / 2.26 | 7.12 / 7.12 |
| Minco | `#083358` | 4.39 / 7.86 | 4.38 / 7.92 |
| Monotone | `#222222` | 5.05 / 9.41 | 5.05 / 9.51 |
| Preptor | `#D80E70` | 2.07 / 3.23 | 4.98 / 4.98 |
| Skeeblu | `#27A2FC` | 1.67 / 2.14 | 7.66 / 5.52 |
| Sunset | `#2F414A` | 3.99 / 6.76 | 4.09 / 6.78 |
| Wandoo | `#FF304F` | 1.78 / 2.55 | 5.79 / 5.79 |

Graymor and Minco use the opaque equivalent of half-strength white, and
Sunset uses 51%. Mickie, Skeeblu and Wandoo use dark text, since even white
falls below 4:1. Electro and Lymcha follow the demo on hover and use stronger
text at rest. Hollar's resting links and hero use TopHat's `#FDFBF7`.

### Deeply

Deeply follows the original TopHat theme by maintainer decision:

- The `#111111` navbar with Bootstrap 4's dark navbar links, transparent
  pagination, and the danger `#FF304F` and info `#0F81C7` colors.
- Table stripes at 5% white, row hover at 7.5% and borders at 30%. Role rows
  follow Bootstrap 6, because TopHat's read about 1.1:1.
- Card headers and footers on `#6e6e6e` with white text, since its `#cccccc`
  reads 3.18:1 there.
- The `#0d0d0d` dialog, and tabs with a transparent active one. The active
  tab's text is Bootstrap 6's.
- Fields with a black background and a `#cccccc` disabled surface.
- Raised solid buttons have no shadow: Bootstrap 6 reads it only on
  `.btn-styled`, which also adds a gradient.

## Skins adapted by the maintainer

### Academia

It adapts [Academic Pages](https://academicpages.github.io/), with both modes
in one skin through `light-dark()`.

- **Light:** `#494e52` text and navbar, and a `#f2f3f3` footer.
- **Dark:** `#474747` background, white text, `#0ea1c5` primary and `#bdc1c4`
  borders. Bootstrap's own dark border reads 1.05:1 there.
- Content links keep the source's colors, with their exceptions in the
  register. chulapa2's compositions use teal shades that pass.

### Universal

Its source is the [violet style][universal-violet] of
[hugo-universal-theme][universal-hugo], under the MIT license.

| Origin | Values |
| --- | --- |
| Hugo theme | Primary `#986dbd`, link hover `#724599`, Roboto, the white navbar with uppercase `#555555` links, the `#333` footer with `#ccc` text, and the white label on filled primary buttons. |
| Maintainer | The other roles, `#212529` body text, uppercase headings, buttons, breadcrumbs and tables of contents, the centered header without a divider, the purple hero with black text, Roboto Mono, and the outline colors. |
| chulapa2 | Link and active navbar link `#8962aa`, navbar hover `#404040` and light inline code `#627c0c`, because the originals read below 4:1. |

## Maintainer skins

### Expressive

It adapts the tactics of [Material 3 Expressive][m3-expressive] in CSS only.
Material's new components, such as split buttons and toolbars, stay out.

- **Palette.** Material's baseline tokens, in both modes. The baseline has no
  success, warning or info, so chulapa2 adds them in the same tones. Role
  labels are fixed, because `contrast-color()` would turn them black in dark
  mode.
- **Surfaces.** Cards, alerts and callouts are tonal, with transparent borders
  that forced colors still draw. Fields keep an outline, since Material's
  soft border reads 1.62:1 on the light page.
- **Shape and motion.** The radius tokens follow Material's corner scale. The
  pressed buttons use its spring curves for the web, only without a reduced
  motion preference.
- **Avatar.** The scalloped author avatar is the only shape taken from
  Material's library.

### Glass

It adapts Apple's [Human Interface Guidelines][apple-hig] with CSS and two
static SVG filters. The effect requires no additional JavaScript.

- **Glass.** Only what floats is translucent, as the guidelines ask: the
  navbar, its drawer, menus, dialogs, the floating menu button and "On this
  page". The table of contents drawer stays opaque, and so does
  everything with `prefers-reduced-transparency` or `prefers-contrast: more`,
  and a dialog that fills a phone's screen. Check the glass with that
  preference off: Windows sets it when its transparency effects are off.
- **Opacity.** The navbar blurs the page by 3px under a 25% or 40%
  tint of the configured navbar background. The brand, links and controls
  add 47% or 55%. Over black in light mode and white in dark mode, the active
  link reads at least 5.06:1 and 4.91:1 in Chromium and WebKit. Recheck
  after a change.
- **Panels.** Dropdowns, including the color mode menu, the mobile navbar
  drawer and the search dialog use an 8px blur and the navbar highlights.
  Full-screen search stays opaque without blur or highlights. Other dialogs
  keep their 20px blur.
- **Floating buttons.** The menu and table of contents buttons share the
  navbar's 3px blur and highlights. Their focus rings sit inside the tint.
  On the same extreme backgrounds, the menu icon and table of contents label
  read at least 5.26:1 in light mode and 4.90:1 in dark mode.
- **Experimental refraction.** Only the floating menu and table of contents
  buttons use the SVG maps in `assets/svg/`. The maps stretch to fit each
  button, so longer labels also stretch the curved ends. Check the five
  bundled translations against stripes. The `-webkit-app-region` query
  currently selects Chromium. Check the rendered result in all three engines
  because accepting a filter URL does not guarantee that it renders.
  Firefox and WebKit should keep the plain CSS blur.
- **Rim.** A faint line follows the outline of each surface. On the floating
  buttons it reads 1.32:1 on the light page and 2.16:1 on the dark one, below
  the 3:1 of other control boundaries. Their icon and label identify them, and
  read 4.9:1 or more. With `prefers-contrast: more`, the rim takes the color of
  the fields' outline, above 3:1.
- **Navbar.** Its glass is a `::before` layer, as in Bootstrap's
  `.navbar-translucent`, so its own background reads as transparent.
- **Palette.** Apple's grays and its increased-contrast system colors, because
  white on the default blue reads 3.52:1. Links are darker still, since that
  blue reads 4.10:1 on the light cards.
- **Typeface.** The device's own. San Francisco is not served, because Apple
  offers it for its own platforms.

### Charcoal

It adapts IBM's [Carbon Design System][carbon] in CSS only, with the colors of
its White and Gray 100 themes.

- **Header.** The navbar, hero and footer are Gray 100 in light mode. In dark
  mode they go one layer up, to Gray 90, because the page is already Gray 100.
- **Roles.** Carbon uses blue for both links and information, so info takes its
  cyan. Warning keeps Carbon's yellow with a dark label.
- **Text.** Tertiary text is `#5e5e5e` and not Carbon's `#6f6f6f`, which reads
  3.81:1 on the third layer.
- **Shape.** Square corners. Badges and switches keep their pill, as in Carbon,
  and checkboxes and close buttons the small corners of Bootstrap.

### Other skins

- **Typefaces.** GitDev and Focal have heavier navigation, and Media uses its
  heading font there. GitDev's footer uses the navbar's Inter Tight. The
  Chulapa skin uses the Chulapa typeface in headings, buttons, link buttons
  and the footer, but not in the navbar.
- **Icons.** Academia and Media color the icons of text-colored links with the
  primary foreground, and GitDev with the link color.
- **White labels.** Many role colors were darkened until white read at
  4.5:1, but `contrast-color()` still chose black by a few hundredths. Their
  `-bg` tokens are 1% or 2% darker, which tips it to white and lets a site's
  own colors keep their automatic label.
- **Raised surfaces.** Butterfly Dim, Twitter Dim, Listen and GitDev Dark
  define `--bs-bg-1` to `--bs-bg-4`, lighter than their pages, and a
  `--bs-fg-3` that reads on them. Bootstrap's are darker than those pages or
  blend with them. GitDev Dark's first one is as light as the function names in
  code allow.
- **Progress bars.** Skins with a light primary, in one mode or both, give the
  labels the primary's label color, because Bootstrap's white disappears on it.
  Universal keeps white, at 3.99:1.
- **Pill buttons.** The Butterfly skins, Listen and Media include
  `pill-buttons.css`, after Bluesky, Spotify and Medium.
- **Butterfly.** Bluesky's `#006aff` and its bluish grays. Links are darker
  than the primary on white and lighter in the dark skins, to read on the
  raised surfaces.
- **Navi.** Algolia's `#003dff`. Headings, buttons and the navbar use Sora, and
  the text uses Inter.
- **Listen.** Figtree stands in for Spotify's own typeface.
- **GitDev.** The primary's tints and border derive from its gray. In GitDev
  Dark, marked lines of code take the page's surface instead.
- **GitDev Dark.** The series bar uses its lavender info color.
- **Media.** Links take the text color in both modes, as in Medium's articles,
  and turn gray on hover. The drawer's hover background reads 1.12:1, but its
  text stays readable. Its dark palette is Medium's own, where the primary is
  light, so navbars and progress bars on it take the primary's label color.

[apple-hig]: https://developer.apple.com/design/human-interface-guidelines
[carbon]: https://carbondesignsystem.com/
[m3-expressive]: https://m3.material.io/blog/building-with-m3-expressive
[tophat]: https://github.com/ThemesGuide/top-hat/tree/2274176073d2e4783c78df080c6c3396e2abc2b4
[tophat-demos]: https://themesguide.github.io/top-hat/dist/
[universal-hugo]: https://github.com/devcows/hugo-universal-theme
[universal-violet]: https://github.com/devcows/hugo-universal-theme/blob/d3000904ec2dfe7cae2a2d09320444cfccd3f5fc/static/css/style.violet.css
