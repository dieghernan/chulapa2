---
published: false
---

# Migrating skins from Chulapa

Use this guide when adapting a Chulapa skin to chulapa2. It records
component differences and compatibility work still pending. Check the
[theming reference](theming.md) for the Bootstrap version and token precedence.
Follow the [skin migration issue](https://github.com/dieghernan/chulapa2/issues/10)
for the checklist by skin family.

Use the [migration agent](../.github/agents/skin-migration.agent.md) for the
workflow and the [test guide](../test/README.md) for verification.

When a migration finds a problem in chulapa itself, such as a contrast
failure, fix chulapa2 and add the chulapa problem as a checkbox item to
[dieghernan/chulapa#235](https://github.com/dieghernan/chulapa/issues/235).
Bootstrap 6 problems go in [issue #24](https://github.com/dieghernan/chulapa2/issues/24).

## Layouts, includes, and assets

`default` inherits from `minimal`. The shared `head.html`, `navbar.html`,
and `footer.html` includes use Chulapa's original entry-point names.
`components/` holds the markup and script includes. `snippets/` keeps the
original paths for page language, explicit dark-skin detection, and the
Bootstrap demo. The demo uses the current Bootstrap 6 component set.
The theme styles, including code highlighting, are published at Chulapa's
`assets/css/main.css` path.
The original HTML compression layout remains a separate migration decision.

The `base` page header keeps Chulapa's centered title and optional banner
cropped to 20% of the viewport height. The banner is an image element with
`object-fit: cover`. Set `header_img_alt` for a meaningful image and leave
it empty for decoration. The title uses Bootstrap's fluid `fs-4xl` size
and keeps Chulapa's 1.5rem space above it. Project buttons wrap when space
is limited.

The `post` page header shares the banner and title styles with `base`.
It aligns titles, subtitles and project buttons to the start of the reading
column. The `default` layout centers this column at eight Bootstrap grid
columns from `lg` and uses the full container width below that breakpoint.
The home page kitchen sink uses `minimal` and keeps the full container width.

The article options in `default` keep Chulapa's placement. The breadcrumb
and dates sit above the reading column, and the share links sit at its right
edge. The author card sits to the left from `lg` and above the article on
smaller screens. The breadcrumb uses Bootstrap 6's native component with
`px-0` links in the primary foreground color and no hover background, so it
reads as Chulapa's inline links and aligns with the dates. Bootstrap's
tertiary text color for breadcrumb links fell below 4.5:1 on Deeply's
breadcrumb surface, and its light-mode link color does too without a skin.
Butterfly Dim and Twitter Dim define their own `--bs-fg-3`, mixed from their
text and background, because Bootstrap's gray fell below 4.5:1 on their
backgrounds for captions, quote footers and other tertiary text. Share links and author links keep the text color
until hovered. Translated dates are in lower case, as in Chulapa, and `<s>` marks the
publication date when `last_modified_at` is set. Share and author icons use
Bootstrap Icons, without Chulapa's square brand variants. The author avatar
uses Bootstrap's `avatar-xl` (4rem) instead of Chulapa's `8vmax`, and
`.chulapa-author` keeps its links in the text color until hovered.

Both tables of contents use the vendored jekyll-toc 1.2.0 include, unchanged
from Chulapa, so they work without JavaScript. `show_toc` renders a shaded
box above the article with bold sections and smaller subsections, and
Kramdown's `{:toc}` index shares that look. `show_sidetoc` uses Bootstrap 6's
responsive drawer (`lg:drawer drawer-bottom`) in the page colors. From `lg` it
shows in place in a sticky column to the right of the article; below `lg` a
floating "On this page" pill opens it as a bottom drawer. Bootstrap's
ScrollSpy replaces Chulapa's script to mark the current section with a bar on
the list's guide line, and following an entry closes the drawer. The
navigation landmarks are named "Table of contents" and "Side table of
contents".

Content headings get a permalink, as Chulapa's script added. chulapa2 uses
the vendored jekyll-anchor-headings 1.0.13 include in `_includes/vendor/`,
unchanged, so the links exist without JavaScript. The indexes read the
headings before the links are added. Each link is named "Permalink to" and
its section title. The icon appears on hover and keyboard focus in the heading
color, takes the link color when hovered, and stays visible on touch screens. Add `no_anchor` to a
heading's classes to skip it.

The article column does not use Bootstrap 6's `.prose`. `.prose` is a flex
column, so inline content that Markdown or an include leaves at the top
level, such as text next to an image, splits into separate rows. The article
uses Bootstrap's base typography instead, as Chulapa did with Bootstrap 4.

The skip link targets `#chulapa-content`, which `minimal` inserts before the
content, as in Chulapa. Layouts that render their own page header set
`header_in_content: true`, so `minimal` does not add another one.

The `image` header centers the uncropped image above the title and keeps its
intrinsic aspect ratio. Bootstrap 6's `lg` breakpoint switches the maximum
image height from 30% to 25% of the viewport. Chulapa interpolated the
height across the medium-to-large range. With no photo, the centered title
and divider remain aligned with the editorial column.

The `hero` header has a 40vh minimum height, centered text, a short divider
and project links in a Bootstrap `.btn-group-vertical`, as in Chulapa.
Bootstrap 6's `btn-lg` keeps the body font size, so the links are smaller
than Chulapa's 1.25rem desktop buttons. Header sizes use Bootstrap 6 fluid
font utilities: base titles use `fs-4xl` and the hero uses `fs-5xl`, with
`fs-lg` and `fs-2xl` subtitles. Chulapa's 3.5rem and 4.5rem titles become
3rem and 4rem at desktop widths, keeping their hierarchy. On a 390px screen,
the hero title is about 51px instead of Chulapa's 40px and the subtitle 28px
instead of 24px; base titles stay close at about 38px. A fixed
`heading-line-height` in `vars` can make large titles overlap. Titles use the
skin's heading weight instead of Chulapa's light weight, which came from
Bootstrap 4 display headings. Subtitles use the body weight for the same
reason. Focal keeps its Fira Sans title at 600, the treatment it applies to
display text. Base and post project links use `btn-solid theme-primary`.
See [Project CSS classes](#project-css-classes) for the renamed header
classes.

The photo keeps the cover crop and Chulapa's subtle shadow behind the text
and divider. The shadow is black in every skin; Chulapa tinted it with each
skin's `$black`, which is visually equivalent. The stronger overlay keeps
white text readable over bright images. Hovering a project button over a
photo inverts white and the overlay color, matching the hero without a
photo, instead of using each skin's dark and light grays. The image element
exposes `header_img_alt` when set.

The `splash` header is the hero with `.chulapa-splash`. As in Chulapa, it
fills the screen and places the project links 3rem below the subtitle.
It uses `100svh` so mobile browser bars do not hide its lower edge. The
title uses `fs-6xl` and the subtitle `fs-3xl`. Chulapa's 6rem title becomes
5rem at desktop widths and about 64px instead of 48px on a 390px screen;
the 2.5rem subtitle is unchanged at desktop widths.

Without a photo, the hero defaults to the navbar surface and computes its
own contrasting foreground. Academia derives its original darker blue from
the primary color and Twitter uses its primary blue. Chulapa, Listen,
Media and Twitter Lights Out keep their original foregrounds. Twitter,
Mickie and Wandoo pin black text on their original surfaces.
Chulapa used white, which measured about 3.0:1 to 4.4:1 on those colors.
Hollar's hero uses TopHat's light swatch on the original green at 4.34:1,
as in the [Hollar demo](https://themesguide.github.io/top-hat/dist/hollar/).
Skeeblu uses a dark foreground on its original blue, where the light
foreground from the demo measures 2.38:1.
Generated alternate skins derive their hero from their own navbar surface.

In `chulapa-skin.vars`, `hero-chulapa-bg-color` and `hero-chulapa-text-color`
map to `--chulapa-hero-bg` and `--chulapa-hero-color`. An explicit custom
property takes precedence over its alias. The same foreground styles the
title, subtitle, divider, and outline buttons. Hovering a project button
inverts the two colors.

## Project CSS classes

Style components with Bootstrap 6 classes, utilities and tokens first. Add a
project class only for a requirement Bootstrap cannot meet, such as a skin
color or a viewport-relative height, or as a public hook. Name it
`.chulapa-<name>`. The `.chulapa` brand class is the exception.

Chulapa's Kramdown callout classes, such as `.callout-note`, keep their
names. The public Chulapa documentation told authors to write them in
Markdown, so renaming them would break existing content. Classes generated
by third-party tools, such as Rouge's `.highlight`, also keep their names.

Chulapa classes that placed the prefix last are renamed. Record each rename
in the [site migration guide](migrating-from-chulapa.md#update-custom-css).
YAML options such as `hero-chulapa-bg-color` and `navbar-chulapa-bg-color`
are configuration, not classes, and keep their names.

## Unsupported Chulapa skins

chulapa2 bundles every Chulapa skin except `none` and `dark-bg`. A `skin`
name outside the catalog adds no skin declarations, and the generated
stylesheet, `main.css`, has a comment naming it. For `none`, omit `skin`.
For `dark-bg`, set `bg-body: "#000"`, `fg-body: "#fff"` and
`code-color: "#e9468e"`.

## Bootswatch v6

Brite, Cerulean, Cosmo, Cyborg, Darkly, Flatly, Journal, Litera, Lumen, Lux,
Materia, Minty, Morph, Pulse, Quartz, Sandstone, Simplex, Sketchy, Slate, Solar,
Spacelab, Superhero, United,
Vapor, Versa, Yeti and Zephyr follow Bootswatch 6.0.0-alpha.2 at revision
[`5f700abb`](https://github.com/thomaspark/bootswatch/commit/5f700abb4757c9d7e1d5f12bfcef0f58012b8fee).
Each skin restates the
tokens and component rules that its compiled `bootstrap.css` changes from
Bootstrap 6, including the stock contrast of its colors and states.
`skins/bootswatch-hues.css` rebuilds the color scales from each changed 500
step.

The component rules keep the cascade of the compiled theme. Each rule sits
in the layer where Bootswatch compiles it, such as `@layer forms`,
`components` or `custom`, with its own selector after `:where(&)`, so it
keeps its natural specificity. Bootstrap's more specific rules, such as
`.form-control.is-invalid`, and the utilities, such as `.fs-md`, still win
over them. A later Bootstrap rule of equal specificity that sets the same
property wins in the compiled theme on every element it matches. The skin
leaves the property out where that rule has the same selector, and
otherwise excludes its selector with `:where(:not(...))`, which keeps the
specificity. Lux's transparent button background, for example, skips
`.btn-solid` and the other filled and outlined buttons, and Cerulean's nav
hover skips `.navbar-nav`. Differences that come from Bootswatch compiling
against another Bootstrap revision, and that no theme source sets, are
left out.

The navbar takes Bootswatch's dark navbar on the primary, with the theme's
navbar padding: Lux and Pulse keep their taller navbars, as in Chulapa.
Cerulean keeps its navbar gradient. The footer, hero and other `.chulapa-*`
compositions are chulapa2's own. Bootswatch does not style them, so they
keep the template's behavior: the navbar surface with foregrounds derived
from it. Cerulean's link, primary foreground and heading colors read
below 4.5:1 on white, so its skin gives the template's link and title
compositions, such as the breadcrumb, author card, archive, index cards,
recommendations and tables of contents, the cyan one step darker. The
Bootstrap components inside them keep the stock reading. Slate and Solar
do the same with text: their body grays read below 4.5:1 on the template's
raised and tinted surfaces, such as callouts, code blocks, tables of
contents and, in Solar, index cards, recommendations and series, so text
there takes the skin's lighter gray. Cyborg, Slate and Solar draw the focus
ring of the tables of contents in a color that reads on their surface, as
do Materia, Minty and Yeti. Minty fills the series progress bar in a darker
mint, and Yeti drops the footer's blend so its text reads on the navbar's
blue. Materia's transitions run only without a reduced motion preference,
as Bootstrap's own do.

Cerulean, Flatly, Darkly and Cyborg use readable foregrounds in their
navbar menus and stronger focus rings on Project links. The Project link
in page headers also uses a readable label and control boundary on its
surface. Flatly, Darkly and Cyborg use filled, borderless callouts with the
alert colors and corners while retaining their semantic icons.

Sketchy keeps its hand-drawn borders and corners and its Neucha and Cabin
Sketch typography. [Bootswatch's card fix](https://github.com/thomaspark/bootswatch/commit/0af5803032480fdad0ce896f6a0e63bffdfd6f4a)
derives the inner corners of headers, footers and edge images from the
card's border width. Card groups keep their square joins.
[Bootswatch's radius fix](https://github.com/thomaspark/bootswatch/commit/5f700abb4757c9d7e1d5f12bfcef0f58012b8fee)
gives buttons, badges, chips, avatars, accordions, ranges, password
strength meters, one-time code slots and stepper marks their own
hand-drawn corners, and keeps Bootstrap's radius scale for the rest.
The template's own compositions draw the same corners:
code blocks take its framed `pre` shape, with no frame on the two inner
`pre` elements of numbered blocks; panels, article and gallery images,
players and thumbnails take its card corners; callouts and table of
contents links take its alert and pill outlines; the series bar its
progress outline; the copy button its button corners; and the author's
avatar the uneven circle of its radios. The full-screen search dialog below
`sm` has square corners. Quartz keeps its gradient page and the frosted glass of
its menus, alerts, cards, list groups, toasts and popovers, and Vapor its
neon glows, gradient page and borderless controls. Quartz's purple page
leaves white at 4.77:1, and its secondary text, link hover and focus colors
read 1.06:1 to 4.11:1 there. The template's own compositions take the body
white for secondary text, footnotes, breadcrumb links and link hovers, and
draw focus rings in white. Their raised boxes, callouts and table headers
sit on `purple-600`, callout titles are white, the footer drops its blend
and the series bar fills in `pink-100` on a darker track. Sketchy and Vapor
draw the focus rings of those compositions in the body text, and Vapor's
footer drops its blend.

Morph keeps its pale surfaces and soft shadows. Its stock body text reads
at 2.63:1 in light mode, and its primary button focus ring reads at 1.54:1.
The navbar, footer and plain hero use the primary blue with dark text.
The side table of contents, series navigation and tag cloud use darker
text on light surfaces. Known limitations recorded for the remaining
compositions include article
navigation links at 2.63:1 and pagination links from 2.63:1 to 3.29:1.
The inverse alert reads 2.05:1 in light mode with Bootswatch's
`#212529` gray-900.

Brite keeps its lime primary, black outlines and raised buttons. Its
stock primary button focus ring reads at 1.23:1 in light mode. The
breadcrumb uses dark text in light mode and white in dark mode, and
the series controls use a stronger progress fill and focus outline.
In the generated dark mode, the stock black outline button borders read
at 1.23:1 on the generated surface.

The [contrast register](../test/browser/third-party-contrast.json) lists
the measured exceptions for both skins, including their generated dark
variants. Entries for the theme's own compositions record known local
limitations alongside the stock Bootswatch readings.

Sandstone keeps Bootswatch's blue primary, warm grays, DM Sans typography
and uppercase control labels. Its light body text uses the stock
`#3e3f3a`. In the generated dark mode, content links use Sandstone's
green and navigation uses the blue primary. In light mode, the white label
on a success fill reads at 2.55:1 and the primary button focus ring reads
at 2.34:1. The contrast register includes the matching stock readings
and the generated dark variant, where the focused field outline reads
at 1.52:1. Chulapa2 uses
stronger focus outlines in its own compositions and keeps the footer
links at full contrast on the blue surface.

Versa keeps its near-black primary, system typeface, fine borders and
small control shadows. Its stock outline button borders read at 1.26:1
in light mode and 1.21:1 on the generated dark surface. Zephyr keeps
its blue primary, Inter typography, uppercase table headings and soft
shadows. Its stock success button label reads at 3.01:1 in both modes.
The [contrast register](../test/browser/third-party-contrast.json) records
the other stock and generated readings. Chulapa2 gives its project and
tag cloud links stronger focus rings in both skins. Zephyr also uses
high-contrast text in the navbar and footer and a lighter active
navbar tint on the primary blue. Callouts take the surface, border and
corners of each skin's alerts and keep their semantic accent and icon.

Superhero defaults to Bootswatch's navy surface and uses the source's native
light palette as its alternate mode. Both keep the orange primary, Barlow
type and filled alerts. Stock primary alert text reads at 3.40:1 in both
modes, and the light content link reads at 3.40:1 at rest. The contrast
register records these readings. Chulapa2's own callouts use the alert
fills with readable text and focus rings.

Callouts follow the skin's alerts. Skins whose alerts are tinted include
`skins/subtle-callouts.css`, which gives each callout the surface, border
and corners of its role's alert: Cerulean, Journal, Minty, Pulse, Simplex,
Spacelab, United, Yeti, Zephyr and, in light mode, Quartz. Skins whose alerts are filled include
`skins/filled-callouts.css`: Brite, Cyborg, Darkly, Flatly, Litera, Lumen,
Materia, Morph, Sandstone, Slate, Solar and Vapor. Both keep the callout's band,
title and icon. Before these includes, the callouts of 15 Bootswatch skins
had smaller corners than their alerts, and six had a pale tint instead of
the alert fill.

Callout titles follow the skin's article headings for font family, style,
weight, letter spacing and capitalization. Keep the callout's text size
and reserve underlining for links. Use the Bootstrap heading tokens for
family, style and weight. Share any custom heading letter spacing and
capitalization through `--chulapa-heading-letter-spacing` and
`--chulapa-heading-text-transform`.

Quartz's page gradient is a known limitation. White text straight on the
page reads 2.33:1 at the cyan start of the gradient, 5.45:1 at its purple
middle and 4.41:1 at its pink end, so article text and the compositions
without a surface of their own, such as the breadcrumb, author, dates and
archive lists, read below 4.5:1 near the edges of the viewport. This is
Bootswatch's design and chulapa2 keeps it. The contrast audit composites
background colors only, so it reads these against the purple body color.
Lumen keeps the raised controls, uppercase button labels and Source Sans 3.
Its native dark palette uses cyan links. The stock primary alert text reads
at 3.82:1 in both modes. The contrast register records the stock readings,
and Chulapa2 uses stronger foregrounds and focus rings in its compositions.

Cosmo keeps its Metro-style alert stripe, Simplex keeps its red primary and
fine borders, and Spacelab keeps the sheen on its filled buttons. Their
Chulapa2 compositions follow the same contrast checks as the other skins.
The stock readings include Cosmo's primary button text at 3.97:1, the
Simplex dark content link on hover at 4.32:1 and Spacelab's secondary
button text at 4.27:1 on its base fill.

Cerulean, Cosmo, Darkly, Flatly, Journal, Litera, Lumen, Lux, Pulse,
Simplex, Spacelab, Superhero and United use both palettes from Bootswatch.
Cosmo and Lux keep the square corners of Bootswatch's compiled CSS, which
leaves out the component radii, on Bootstrap controls and Chulapa2
callouts.
In dark mode its Chulapa2 Project and tag cloud links use pale text on the
black hover and pressed fills. Chulapa2 generates the other alternate
palettes with its skin adapter. Bootswatch sets heading colors for both modes
with `light-dark()`, so Cerulean's headings stay cyan in dark mode, and
Cerulean's primary navbar keeps its gradient there. The
[Bootswatch migration issue](https://github.com/dieghernan/chulapa2/issues/236)
records each source revision, the component mappings and the measured
contrast limitations.

### Component checks

For every skin migration or review, check these Chulapa2 components in both
color modes at mobile and desktop widths:

- Open the navbar's navigation submenus and color mode menu. Check item
  labels and focus rings on the open menu surface, including the selected
  item, hover and keyboard focus.
- Open the mobile drawer in both color modes and check that its heading
  reaches 4.5:1 against the drawer background. Check skins that set heading
  colors explicitly. In Lux, the light-mode heading had 1:1 contrast on
  the dark drawer before it inherited the navbar foreground.
- Check Project links on a regular page and on heroes with and without a
  photo. Check the label, control boundary and focus ring in their normal,
  hover, keyboard focus and pressed states.
- Check all five callouts. Compare the surface, border and corners with the
  corresponding alerts and the title typography with the article headings.
  Check the body, title, links and keyboard focus on the callout surface.

### Reviewing earlier Bootswatch migrations

- Compare computed styles with the pinned Bootswatch CSS using the same
  markup, color mode and interaction state. Check palette steps that feed
  more than one component. Restoring Morph's explicit gray-900 brought
  its inverse alert from 2.03:1 to Bootswatch's 2.05:1 in light mode.
- Let CSS transitions settle before measuring focus, hover and active
  states. Brite's inverse buttons measured about 1.13:1 during the focus
  transition and 3.50:1 afterward. Record the settled reading for any
  remaining exception and document whether it comes from Bootswatch or
  from the adaptation.
- Test Chulapa2's own compositions on their rendered surfaces. Prioritize
  the navbar and its menus, the footer and project links on heroes with
  and without photos. Check mobile and desktop widths, keyboard focus
  and both color modes.
- Check which authored choices the generated variant keeps. Sandstone
  carries its green content links into dark mode and keeps the navbar
  states on the blue primary. Use measured differences like this to
  guide targeted changes to earlier skins.

#### Review batches

This review covers every Bootswatch skin at revision `5f700abb`, with each
skin's native light and dark palettes. For each batch, compare the pinned
source and the rendered skin, run the [component checks](#component-checks)
at 390 and 1280 px in both color modes, and record any stock contrast
exceptions with the component, state and measured ratio. Report the
findings at the end of the batch and wait for maintainer direction before
applying fixes or starting another batch. An earlier pass reviewed
Cerulean, Cyborg, Flatly and Darkly, then Journal, Litera, Lux, Pulse and
United, then Quartz, Slate, Solar and Vapor; its findings follow the table.

| Batch | Skins | Status |
| --- | --- | --- |
| 0 | All | Done. Updated every pin to `5f700abb`, which changes Morph's border width and control height and Sketchy's component corners. The skin fixtures add the search dialog and a navigation submenu to every skin. |
| 1 | Cerulean, Cosmo, Flatly, Darkly, Lumen | Done. Flatly and Darkly use their own native palettes. Corrected Cosmo's square corners and Lumen's normal-weight `.btn-link` to match Bootswatch. Cerulean's menus and drawer title take black ink in both modes (1.38:1 before). Flatly's dark Project link boundary (1.40:1) and series bar (2.64:1) and its dark navbar focus ring (1.79:1) now pass. Darkly's navbar links take 75% white (3.74:1 before, now 4.87:1) with a white focus ring. Cosmo and Lumen draw the drawer close focus ring in the navbar ink. Recorded the stock readings of Cerulean's and Flatly's dark palettes and Darkly's light palette. |
| 2 | Journal, Litera, Lux, Pulse, United | Done. Corrected Lux's square checks, pills and avatars to match Bootswatch. The drawer close button draws its focus ring in the menu ink in Journal, Litera, Pulse and United (1.34 to 2.20:1 before). Litera's and United's dark menu items turn to the body text on hover and focus (4.32 and 4.44:1 before). Lux's and Pulse's Project and tag cloud links take a body-colored focus ring (1.53 and 2.64:1 before) and a pale dark-mode hover and pressed boundary (1.10 and 1.90:1 before). Pulse's dark series bar takes the emphasized primary. Lux's drawer title takes the white brand color instead of the 50% white link ink. The `.chulapa` wordmark resets letter spacing, which turned off the Chulapa ligatures under Lux's tracked headings and navbar and other skins' heading tracking. The light drawer links keep Bootswatch's 55% white navbar ink, recorded at 1.90 to 3.91:1. |
| 3 | Simplex, Spacelab, Sandstone, Yeti, Zephyr | Done. Yeti takes its native dark palette. Zephyr's `.btn-link` returns to the normal weight, and its small and large pagination keep their own padding, as in Bootswatch. The drawer close button draws its focus ring in the navbar ink in all five (1.85 to 2.93:1 before). Spacelab's and Zephyr's drawer titles take the white brand color (2.70 to 3.12:1 before). Sandstone's menus take white ink on the primary navbar (2.04:1 before). Yeti's menus and drawer title take black ink (2.62:1 before), and its Project links, tags, archive badges and pagination take black labels on the primary (3.85:1 before) with a body-colored focus ring (1.84 to 1.99:1 before). Sandstone's dark Project link boundary and Zephyr's dark hover boundary take the emphasized primary (2.51 to 2.96:1 before), and both dark series bars take it too (2.14 and 2.82:1 before). Yeti's drawer links keep Bootswatch's 70% white navbar ink, recorded at 2.62:1. Zephyr's dark hover links (3.99:1), Sandstone's dark breadcrumb (2.44:1) and the stock component readings of the three dark modes are recorded. |
| 4 | Materia, Minty, Brite, Morph, Sketchy, Versa | Done. Materia and Minty take their native dark palettes. Brite takes Bootswatch's full radius scale (its corners were 8 and 12 px instead of 6 and 9 px). Morph's small, large and extra-small buttons, link buttons, sized pagination and stacked progress bars, Sketchy's large buttons, Versa's link buttons, sized pagination and active page shadow, and Materia's small and large fields match Bootswatch again. Materia and Minty take black menu, drawer and Project-link ink on the primary (1.52 to 3.12:1 before); their expanded navbar keeps Bootswatch's white links, recorded at 1.52 to 3.12:1. Morph's drawer title takes the brand color (1.53:1 before), its article Project links the emphasized primary (3.86:1 before), and its tags and category badges black labels (2.63 to 3.29:1 before). Brite's and Versa's hero Project links keep the hero color for their border (1.13 to 1.29:1 before), and Brite's drops Bootswatch's transition when reduced motion is requested. The navbar, drawer close button and template focus rings take the navbar ink or text color in all six (1.07 to 2.79:1 before). Minty's and Morph's dark landing breadcrumbs (1.42 and 1.36:1) and the stock readings of the new dark modes are recorded. |
| 5 | Cyborg, Slate, Solar, Superhero | Done. The Bootstrap components of all four already matched Bootswatch `5f700abb`. Cyborg takes its native light palette: its navbar stays on the primary, so its menus, drawer title and drawer links take black ink in both modes (1.84 to 3.04:1 before), and the template's primary labels and focus rings follow Materia (3.04 and 1.65:1 before). Its expanded navbar keeps Bootswatch's 55% white links, and the stock link colors of its light mode (2.99 to 3.88:1) are recorded. Solar's dark drawer links take black ink (1.98 to 2.46:1 before), and Superhero's dark menus take black ink (2.85:1 before). The drawer close button of all four, and Slate's dark navbar links, draw their focus ring in the navbar ink (1.65 to 2.89:1 before). Slate's and Solar's photo heroes keep the light focus ring of their Project links (1.29:1 before). Superhero's filled callouts take the alerts' corners. A visual check of the navbar brand and the open drawer in batches 4 and 5 found Sketchy's drawer title in the dimmed 55% white link ink, as Lux's was; it now takes the brand color. The wordmark keeps its ligatures in all ten skins. |
| 6 | Quartz, Vapor | Done. The Bootstrap components of both already matched Bootswatch `5f700abb`. Their dark drawer links take the ink of the drawer title, black in Quartz and white in Vapor (2.1 and 3.12:1 before), and the navbar links and drawer close button draw their focus ring in that ink (1.08 to 2.29:1 before). Their photo heroes keep the light focus ring of their Project links (1.29:1 before), and Vapor's plain hero fills its hovered Project link with white text in light mode (3.23:1 before). Callouts follow the alerts: Vapor's take the alert fill and glow through `skins/filled-callouts.css`, and Quartz's take the tinted alert in light mode through `skins/subtle-callouts.css`. In dark mode, Quartz's alerts are transparent glass on the page gradient, so its callouts keep the darker purple surface that holds their white text at 4.5:1. Bootstrap's search field border reads 2.94:1 on Quartz's dark search dialog. The navbar brand and the drawer title keep the wordmark ligatures. |

The earlier Quartz, Slate, Solar and Vapor pass found dark drawer headings at 2.10:1 in Quartz, 1.98:1 in Solar,
3.12:1 in Vapor and just under 4.5:1 in Slate. Dark menu labels fell below
4.5:1 in Quartz, Solar and Vapor. The article Project links had low text
contrast in Quartz and Solar and weak outlines or focus rings in all four
skins. The callouts were readable but differed from their companion alerts
in fills, borders or corners.

After the fixes, the lowest measured menu and drawer text ratios were
4.58:1 and 5.22:1. Article Project links reached at least 4.57:1 for text,
3.08:1 for the control boundary and 4.60:1 for the focus ring. Slate and
Solar callouts use their alert fills and corners with semantic icons. Vapor
uses the alert corners on its callouts. Quartz keeps an opaque callout
surface so its text contrast is independent of the page gradient. Across
the four skins, callout text, titles and links reached at least 4.61:1.

The four native light palettes now use Bootswatch's `light-dark()` values;
the dark-only composition fixes remain scoped to dark mode. Solar's native
light link is teal, unlike its generated light alternate's ochre. The
contrast register keeps generated and native light readings separate.
Native-light audits record the stock Bootswatch exceptions: Quartz's link is
4.03:1 and its weakest outline focus is 1.00:1; Slate's weakest tested text
is 2.18:1 and its outline focus is 1.42:1; Solar's body text is 4.13:1,
its link is 2.93:1 and its weakest outline focus is 1.37:1; Vapor's weakest
text is 2.12:1 and its outline focus is 1.14:1. These are source-palette
limitations in Bootstrap controls or body links, not chulapa2 overrides.
Chulapa2's own navbar labels, focus rings and Project link boundaries were
adjusted where needed. In native light, the Chulapa Project-link focus outline
uses black where the stock outline did not reach 3:1. The four skins' selected
submenu items, callouts, Project-link labels, boundaries and focus indicators
passed their two-mode component checks.

## Contrast rules for maintainer-authored skins

Look for an import of `chulapa/skins/authored-contrast` in the original skin.
Chulapa's shared stylesheet runs its defaults before the component styles
and applies the contrast overrides after them. Inspect the compiled skin
alongside the Sass variables to recover the effective styles.
[Authored contrast rules][legacy-authored-contrast] · [Chulapa stylesheet][legacy-stylesheet]

| Area | What the original rules add |
| --- | --- |
| Navbar and footer | Derive link, hover and active colors from each background. The navbar brand uses the active contrast color. Readability adjustments use 4.6:1 by default. |
| Callouts | For variants selected by the skin, adjust the accent border against the tinted callout surface to at least 3.05:1. |
| Series index | If enabled by the skin, adjust link and hover/focus colors against the tinted series index surface. |
| Badges, filled cards and outline buttons | Apply the extra rules only when the effective palette still matches the original stock values. Check badge hover and focus, links inside filled cards, and outline button states. |

All 16 skins credited to dieghernan in Chulapa import the partial.
Academia, Butterfly, Chulapa, Focal, GitDev Dark, Media, Navi, Pear, Towards
and Twitter opt into callout border adjustments. Butterfly Dim and Twitter
opt into series index contrast.

chulapa2 needs neither adjustment. Callouts mark their type with a band in the
role's foreground, which stays at 4.35:1 or more on the callout surface in
every skin. The skin audit checks the series index links in each state. On
landing pages, the band mixes 55% of the role color with the landing text.
Towards' navy surface needs 40% to keep every type at 3:1; Preptor, Lymcha
and Electro keep their landing bands at 1.72 to 2.54:1, since the callout
title names the type.
Hollar's landing note uses a 4% background tint to keep its text at 4.57:1
on the original green.

## TopHat

Compare TopHat skins with the [TopHat distribution][tophat] at commit
`2274176`: its Sass for the declared values, its Bootstrap 4.3.1 CSS for the
compiled result and the [public demos][tophat-demos] for the visual
reference. Carry over the values the Sass declares and use Bootstrap 6's
defaults for the values it leaves to Bootstrap. TopHat colors may stay
down to 4:1 for text to keep the original look. Record readings below
4.5:1 in [`tophat-contrast.json`][exceptions]. The footer, hero, series
navigation and author card are chulapa2 compositions and adapt to the
palette through their own styling. Hollar is TopHat's name for Chulapa's
`hootstrap`.

### Palette and typography

The eight palette values of the 12 skins match TopHat. Chulapa had changed
these colors, from the Chulapa value to the TopHat value:

| Skin | Restored colors |
| --- | --- |
| Graymor | Secondary `#687884` → `#6F7F8C`, Info `#639498` → `#5C8F94` |
| Hollar | Primary `#528078` → `#528165` |
| Mickie | Danger `#FF4953` → `#FF444F`, Info `#3B78BA` → `#3F81C7` |
| Minco | Danger `#FF475D` → `#FF4057`, Warning `#FC4C4C` → `#FC3C3C` |
| Preptor | Danger `#FA4A5C` → `#FA4659` |
| Skeeblu | Danger `#DF2667` → `#E8286B` |
| Sunset | Danger `#D83E0C` → `#F2460D` |
| Wandoo | Info `#0E7BBE` → `#0F81C7` |

[Deeply](#deeply) records its own palette changes.

Minco uses its original Nunito for body text and Crete Round for headings.
Mickie keeps Bootstrap 6's root font size instead of TopHat's responsive
`0.8rem` to `1.1rem` scale. Electro keeps its display weight of 600, with
Bootstrap 6's display sizes. Wandoo's `#e0e0e0` gray-300 is a token.
Bootstrap 6 has one inverse role, so TopHat's Light and Dark swatches map to
the mode-dependent inverse base.

### Buttons

Electro's radii match TopHat at 12.8px, 20.8px and 25.6px for small,
regular and large buttons. Graymor keeps square buttons, fields and cards.
Hollar's Sass sets no button radius, so its buttons take Bootstrap 6's 8px.

The [pinned TopHat sources][legacy-tophat] supply the role colors and, in
Electro, the button radii. Bootstrap 4 supplies the button variants.
A solid button takes its label from `color-yiq()`. An outline button takes
its resting text and border from the role color. Chulapa's skin wrappers
retain their own palette adjustments and add higher-contrast outline colors
through [shared Sass rules][legacy-buttons].

The remaining solid label override preserves white where Bootstrap 6 can
choose a dark label for the same role. Hollar uses TopHat's primary `#528165`
for its palette and solid buttons. It keeps the original white label at
4.48:1 at rest and on keyboard focus. The other TopHat skins use
Bootstrap 6's derived labels. Chulapa's Hootstrap used `#528078` for the
palette and `#517e77` for the solid primary button. The outline overrides
were contrast adjustments. Bootstrap 6 now uses the skin's role foreground
and border tokens for those buttons. The resulting outline buttons met the
4.5:1 text and 3:1 border and focus targets in Chromium at 390px and 1280px,
in both the original and generated modes.

| TopHat skin | Solid labels kept white | Outline roles returned to Bootstrap 6 |
| --- | --- | --- |
| Deeply | | Secondary, Success |
| Electro | | Secondary, Info, Warning, Danger |
| Graymor | | Info, Warning |
| Hollar | Primary | Primary, Secondary, Success, Info, Warning |
| Lymcha | | Secondary, Success, Info, Warning, Danger |
| Mickie | | Primary, Secondary, Warning, Danger |
| Minco | | Secondary, Info, Warning, Danger |
| Preptor | | Secondary, Success, Info, Warning, Danger |
| Skeeblu | | Primary, Secondary, Success, Info, Warning, Danger |
| Sunset | | Secondary, Info, Warning |
| Wandoo | | Primary, Secondary, Warning |

Without fixed labels, Bootstrap 6 derives all 72 TopHat solid labels at
4.5:1 or more at 390px and 1280px in every state. The lowest is Mickie's
Info label at 4.58:1. Hollar's white primary label is a fidelity choice.
Deriving the labels removed Electro's white Danger and Warning labels,
1.44:1 on `#00F900`. Copying Bootstrap 4's outline rule would bring back
readings such as Hollar's `#EED75A` secondary outline at 1.45:1, now
`#57532F` at 7.83:1. The [shared control rules][controls] also set outline
borders, focus rings, hover and active labels and checked controls for every
named skin. A change there affects skins outside TopHat.

### Cards

TopHat colors only the background of `.bg-primary` and `.bg-secondary`, so
a filled card inherits the `#212529` body text. Every demo adds
`text-white` to its primary card. Electro, Graymor, Lymcha, Minco, Monotone
and Sunset keep white text on their filled cards, where the dark text falls
below 4:1:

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

Mickie's demo puts white on `#F6648C` at 2.95:1, so Mickie keeps the dark
text at 5.92:1.

### TopHat navbars

The demos use Bootstrap 4's dark navbar: 50% white links at rest, 75% on
hover and focus, and white when active. chulapa2 keeps each demo's
background and applies the equivalent colors through the navbar tokens,
with 4:1 as the lower bound. Readings at 390px and 1280px:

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
Sunset uses 51% to stay above 4:1. Mickie, Skeeblu and Wandoo use dark
text, since even white falls below 4:1 on their backgrounds. Electro and
Lymcha follow the demo on hover and use stronger text at rest. Preptor keeps
white links in every state. Hollar's brand and hover links match the
[demo's][hollar-demo] white at 4.48:1, and its resting links and hero use
TopHat's `#FDFBF7` at 4.34:1. Skeeblu's hero and footer take dark text from
the blue surface: 7.66:1 for the hero subtitle and 5.46:1 for the footer.

### Remaining differences

- 43 of the 72 original resting outline labels fall below 4:1 in TopHat.
  chulapa2 uses Bootstrap 6's role foregrounds instead of per-role
  corrections.
- Deeply's raised solid buttons lose their Bootstrap 4 shadow. Bootstrap 6
  reads the idle button shadow only on `.btn-styled`, which also adds a
  gradient. The input and progress shadows are mapped.
- Other radii, padding and interaction effects follow Bootstrap 6.

### Universal

Universal is a hybrid. Its source is the [violet style][universal-violet]
of [hugo-universal-theme][universal-hugo], a port of Bootstrapious
Universal under the MIT license. The [Chulapa adaptation][legacy-universal]
is maintainer-authored. The Hugo values follow the fidelity rules for
third-party skins. The adaptation follows the rules for maintainer-authored
skins.

| Origin | Values |
| --- | --- |
| Hugo theme | Primary `#986dbd`, link hover `#724599`, Roboto, the white navbar with `#555555` uppercase, underlined and `0.08em`-spaced links, the `#333` footer with `#ccc` text, and the white label on the filled primary button. |
| Chulapa adaptation | The other roles (Success `#97bf13` and Bootstrap 4's Info, Warning and Danger), `#212529` body text instead of Hugo's `#555555`, uppercase headings, table headers, buttons, breadcrumbs and tables of contents, the centered header, the purple hero with black text, Roboto Mono, the green inline code and the Primary, Success, Info and Warning outline colors. |
| Bootstrap 4 | The white labels on the filled Secondary, Info and Danger buttons, from `color-yiq()`. |
| chulapa2 | The link color `#8962aa`, the active navbar link `#8962aa`, the navbar link hover `#404040`, the light-mode inline code `#627c0c` and the footer link colors. |

The original primary measures 3.99:1 on white, below the 4:1 fidelity
bound, so links and the active navbar link take the adaptation's outline
purple. The navbar links follow the Hugo theme instead of Chulapa's
Bootstrap 4 50% black, about 3.95:1 on white. The Hugo hover background,
`#cab3dd`, measures 3.91:1 with the link text, so the links darken on hover
instead. The filled Primary and Info labels keep their original white and stay
in `test/browser/third-party-contrast.json`.

## Navbar

In Chulapa, `navbar-chulapa-bg-color` defaults to the primary color.
`navbar-chulapa-text-color` controls links and
`navbar-chulapa-brand-color` controls the brand. The original stylesheet
derives these colors and the interaction states from the background unless
the skin or configuration supplies values. The footer and hero also default
to the navbar background. [Chulapa variable dictionary][legacy-vars]

In chulapa2, the TopHat adapter uses the primary base color for the main
variant's navbar background and the primary contrast token for the foreground.
The generated alternate uses its body surface and foreground for the navbar.
The shared rules apply to `.chulapa-navbar`, which both the site header and the
Kitchen Sink example use.

The brand keeps Chulapa's bold 1.25rem with Bootstrap's `fs-lg` and
`fw-bold` utilities, and the active link and the menu toggle that contains
the current page are bold. Links use the body font and weight unless the
skin changes them: GitDev and Focal keep their heavier navigation and Media
uses its heading font, as in Chulapa. The Chulapa skin keeps its body font in
the navbar; only headings, buttons and the footer use the Chulapa typeface.
Pear scaled its brand to its 1.125rem body size in Chulapa; chulapa2 uses
the shared 1.25rem.

Chulapa's classic dropdowns share the navbar's background and link colors.
In chulapa2, map those values to `--bs-menu-bg` and `--bs-menu-color`
on menus inside `.chulapa-navbar`. Map the hover, focus, active and disabled
item tokens to the corresponding navbar states. Use the skin's hover
background when provided and keep the navbar background otherwise. Active
items use a heavier weight, hovered items are underlined, and keyboard focus
has an outline. Check both link submenus and the theme selector on desktop
and inside the mobile drawer. Verify normal-size text at 4.5:1 and visible
keyboard focus at 3:1 against the menu surface.
[Chulapa dropdown rules][legacy-navbar] · [Pinned Bootstrap CSS][bootstrap-dist]

The menus inherit the navbar colors. Graymor, Hollar, Minco and Sunset use
resting link colors between 4.09:1 and 4.38:1 to match the TopHat demos.
Mickie and Skeeblu use dark text on their original surfaces.

Compare the background, brand, link, hover, active and disabled colors in
Chulapa's compiled CSS. Include the mobile drawer in the visual check.
Chulapa and Pear derive their navbar from the primary base, Navi uses the
secondary base, and Focal uses its own dark background. Keep skin-specific
backgrounds before adapting the colors of generated variants. In the browser
tests, pin the original variant's background and brand for every bundled skin
and check link contrast in the themed fixtures.

Wandoo illustrates the difference in text contrast. The original background
is `#FF304F`, and Chulapa's contrast function can select white because its
default threshold is 3:1. White on that pink measures 3.63:1. Chulapa2 uses
black on the same background for readable normal-size text.
[Chulapa contrast function][legacy-contrast]

Keep the TopHat palette values and apply demo foregrounds through the navbar
tokens. TopHat skins allow measured text exceptions down to 4:1 for
visual fidelity. Electro's normal link mix is below that floor while its
hover mix is readable. The [TopHat navbars](#tophat-navbars) section
records the readings for every TopHat skin.

Towards also inherits the primary background in Chulapa. Its wrapper derives
separate colors for the brand, links and interaction states. The chulapa2
adapter keeps the original blue background, white brand and lighter blue link
colors in the main variant. Check the shared defaults as well as explicit
assignments when migrating a skin. [Towards preview in Chulapa][legacy-towards]

The legacy `navbar-chulapa-*` names in `vars` map to the
`--chulapa-skin-nav-*` properties and override the skin in both modes. A
configured navbar background derives the colors the site leaves out, as
Chulapa did. See the [theming reference](theming.md#configure-tokens).

## Body links

Bootstrap 4 sets `$link-color` to the primary. Butterfly Dark,
Listen, Towards and Twitter Lights Out leave it unset, so their links use
the original primary color in chulapa2 as well. Each pair already
measures at least 5.7:1 on its page background.

Academia adapts the palette and typography of
[Academic Pages](https://academicpages.github.io/).
In light mode, the body text and navbar use the source's `#494e52` gray
and the footer uses its `#f2f3f3` surface. Its native dark palette uses the
source's `#474747` background, white text and `#0ea1c5` primary through
`light-dark()`, so one skin supplies both modes. Dark mode also takes the
source's `#bdc1c4` border color: Bootstrap's dark border measured 1.05:1 on
`#474747`, so form fields, tables and rules disappeared, and the source
color reaches 5.13:1.
Both modes keep the source's `#2f7f93` info and `#ee5f5b` danger colors.
Content links keep the upstream colors. In light mode, `#52adc8` on white
measures 2.57:1 at rest and on keyboard focus. In dark mode, `#0ea1c5` on
`#474747` measures 3.06:1 at rest and on keyboard focus, and the original
darkened color measures 1.85:1 on hover and while pressed. The
[browser contrast audit](../test/browser/third-party-contrast.json) records
these exceptions at mobile and desktop widths.
Chulapa2's own compositions, including the navbar, footer, table of
contents and search dialog, use teal shades that meet their contrast
targets. In dark mode, the darker hover and pressed fills of the primary
Project and tag cloud links measured 2.76:1 against the page, so their
border takes the composition link color, at 5.56:1.

Generated variants keep each role's OKLCH hue and chroma, capped at 0.14,
for role foregrounds, body links and the navbar's hover and active links.
Only the lightness changes: at most 0.42 on a light surface and at least
0.78 on a dark one, as in the Auto Themer. Hover uses 0.34 and 0.86,
since Bootstrap underlines links in every state. Listen's light variant
uses green. Skins with a gray primary keep gray links in their generated
variants.

## Footer and attribution

Chulapa's footer centers its links, copyright and theme attribution.
Chulapa2 retains that order. The footer defaults to the navbar background
and derives text, link and hover colors from its own surface. CSS
`color-mix()` reproduces the original blend weights for most skins.
Electro, Hollar, Lymcha, Preptor and Wandoo use stronger foreground
blends to reach 4.5:1 on their original backgrounds.

GitDev and Media keep their original footer surfaces. Butterfly Dark,
Butterfly Dim, GitDev, Listen, Media and the Twitter variants retain their
explicit text and link colors. Skeeblu derives dark text and links from its
original blue surface. The focus outline uses the surface contrast
independently. Named variants use their own footer
palette. Generated variants derive it from their generated body surface.

Custom CSS can set `--chulapa-footer-bg`, `--chulapa-footer-color`,
`--chulapa-footer-link-color` and `--chulapa-footer-link-hover-color`.
Both layouts link to the Chulapa2 project in the attribution. The attribution
uses 80% of the base text size, as in Chulapa. Use the public `.chulapa` class
to apply the Chulapa typeface and its ligatures to selected text, including
when the skin disables ligatures on body copy.

Footer links use visible text in Chulapa2. Email links open a new message
without a preset subject. Footer icons show the symbol alone, in the footer
link color. Chulapa's Font Awesome icon stacks, which showed a circle under
the symbol on hover, are not migrated: the circle's mid tone fell below 3:1,
and the hover detail did not justify its own settings. Academia's primary
footer icons belonged to that circle design and are not migrated either.
Comment providers and the automatic top border when the footer matches the
body still need migration.
[Original footer markup][legacy-footer]

## Component styles of maintainer skins

Academia and Media set the icons of links that keep the text color in the
primary color: the author card, share links, cloud entries and index cards,
and, in Media, the page's date. Chulapa2 uses the primary's foreground, so
the icons stay readable. Chulapa's own skin drew the series panel with
square corners. GitDev's code font for dates, the Focal and Towards link
underlines and the heading fonts of Focal, Media and Towards were already
migrated. Rules for Bootstrap 4's `.card.bg-primary` and the floating navbar
apply to markup that chulapa2's components do not use.

### Reviewing the maintainer and TopHat skins

After the Bootswatch review, the remaining skins go through the same checks
in batches: navbar, menus, drawer, Project links, search dialog, callouts,
comments, the brand and drawer captures, and a comparison with each skin's
Chulapa stylesheet. Universal and Academia count as maintainer adaptations.

| Batch | Skins | Status and findings |
| --- | --- | --- |
| 1 | Chulapa, Focal, Media, Navi, Pear, Towards | Done. The drawer title repeats the site brand, so `layout.css` now gives it the brand color in every skin; skins that set their own drawer ink keep it, and the per-skin rules of Lux, Morph, Sketchy, Spacelab and Zephyr became redundant. The light drawer titles of Chulapa, Focal, Navi, Pear and Towards no longer take the dimmed link or heading color, and every skin reads 4.5:1 or more except Hollar's light stock white (4.48:1, 4.34:1 before). The article Project link takes an emphasized primary border in Chulapa and Focal light (1.56 and 2.16:1 before) and in Media and Towards dark (1.26 and 2.59:1 before). Focal, Navi and Towards draw the drawer close focus ring in the navbar ink (1.33 to 1.76:1 before). Chulapa's link buttons, such as the article Project link, take the Chulapa typeface as its buttons did. Callouts, giscus and the wordmark ligatures passed. Media's drawer hover background reads 1.12:1; its text stays readable. |
| 2 | Butterfly, Butterfly Dark, Butterfly Dim, Listen | Done. Every composition, callout, the giscus links and button and the wordmark passed in both modes. Listen's generated light mode gives its article Project link an emphasized primary border (1.88:1 before). Their Chulapa stylesheets add nothing that chulapa2 lacks. |
| 3 | GitDev, GitDev Dark, Twitter, Twitter Dim, Twitter Lights Out, Universal | Done. The Twitter skins passed every check. GitDev's dark article Project link takes an emphasized primary border (1.36:1 before) and its light drawer close focus ring the navbar ink (2.89:1 before). Universal's light article Project link takes a black label (3.99:1 before); Bootstrap's filled buttons keep the Hugo theme's white, recorded in `third-party-contrast.json`. From their Chulapa stylesheets, GitDev's site footer takes the navbar's Inter Tight face and weight, its author, share, cloud and index card icons take the link color, and Universal hides the header divider. GitDev's square, link-colored quote border is not carried over: chulapa2's quotes follow Bootstrap's quote style by design. |
| 4 | Deeply, Electro, Graymor, Hollar, Lymcha, Mickie | Done. Callouts follow the tinted alerts through `skins/subtle-callouts.css`: surface, border and corners match the alert of each role in both modes, with Graymor's square corners. The drawer close button of Electro, Graymor and Lymcha draws its focus ring in the navbar ink (1.47 to 2.58:1 before). The article Project link takes an emphasized primary border in Electro, Graymor and Lymcha dark (1.62 to 2.93:1 before) and in Mickie light (2.95:1 before). The menus and drawer links keep the TopHat navbar ink of Graymor (4.12:1), Hollar (4.34 to 4.48:1) and Lymcha's hover (4.11:1), and Hollar's Project links keep Hootstrap's white on green (4.34 and 4.48:1), as recorded. |
| 5 | Minco, Monotone, Preptor, Skeeblu, Sunset, Wandoo | Done. Callouts follow the tinted alerts through `skins/subtle-callouts.css`, matching their surface, border and corners in both modes. The drawer close button of Minco, Monotone and Sunset draws its focus ring in the navbar ink (1.08 to 1.55:1 before). The article Project link takes an emphasized primary border in Minco, Monotone and Sunset dark (1.19 to 1.83:1 before) and in Skeeblu light (2.38:1 before). The menus and drawer links keep the TopHat navbar ink of Minco (4.38:1) and Sunset (4.09:1), as recorded. |

## Blockquotes

TopHat leaves blockquotes unstyled. Chulapa's reboot gave every quote a
recessed surface, and Deeply and Preptor set its color. chulapa2 drops that
surface from the TopHat skins, so their quotes use the Bootstrap quote style
on the page surface in both modes. Maintainer skins that set a quote surface
in Chulapa, such as Butterfly, Listen and Twitter, keep it.

## Deeply

Deeply follows the original TopHat theme rather than Chulapa's adaptation,
by maintainer decision. It keeps TopHat's danger (`#FF304F`) and info
(`#0F81C7`) colors, the `#111111` surface of `.navbar-dark.bg-primary` with
Bootstrap 4's navbar-dark link colors, and transparent pagination. Chulapa's
filled table rows, alerts and themed cards, breadcrumb and toast surfaces,
inverted code blocks, link underlines and primary previous and next links are
gone, so Bootstrap 6 draws those components. TopHat sets only the table
stripes (5% white), row hover (7.5% white) and borders (30% white), and
chulapa2 keeps them. Its own Bootstrap 4 rows, pale role tints
under `#cccccc` text, read at about 1.1:1, so the rows follow Bootstrap 6. Card headers and footers keep TopHat's
`#6e6e6e` surface with white text, because its `#cccccc` text reads at 3.18:1
there.

The `#0d0d0d` modal surface with its 20% black header border and the tabs'
30% white borders with a transparent active tab also match TopHat. TopHat
leaves the active tab text, the modal footer border and the close button to
Bootstrap, so they use Bootstrap 6's defaults. Bootstrap 4 gave the active
tab `#495057`, 2.57:1 on black. Deeply's text fields keep the black
background and `#cccccc` disabled surface, with text at 13.08:1 instead of
TopHat's 2.57:1.

## Series progress bar

The series bar uses the primary foreground on the `--bs-bg-3` track.
Bundled skins with their stock palettes blend 30% of the primary base into
that foreground in OKLCH. Auto Themer palettes and skins with configured
`vars` use the semantic foreground. GitDev Dark sets the bar's
`--bs-progress-bar-bg` to its lavender info base.

## Cards and breadcrumbs

- Bootstrap 4 uses `.card.bg-primary` for an explicitly filled card. In
  the pinned Bootstrap 6 alpha, `.card.theme-primary` themes the border and
  can color the header and footer while the card keeps its default
  `--bs-card-bg`. The body reads `--bs-card-color`, which defaults to
  `inherit`. Keep TopHat's legacy text overrides on explicit `.bg-*` cards.
  Apply the same distinction to secondary cards. [Bootstrap 4 cards][bs4-cards]
  · [Pinned Bootstrap CSS][bootstrap-dist]
- Bootstrap 6 puts `aria-current="page"` on the current
  `.breadcrumb-item`; `.breadcrumb-link.active` goes on the inner
  element. Test both elements so the check matches the accessible markup.
  [Bootstrap 6 breadcrumbs][bs6-breadcrumbs]

[legacy-vars]: https://dieghernan.github.io/chulapa/docs/variable-dictionary
[legacy-contrast]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_bootstrapv5.scss#L18
[legacy-authored-contrast]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/skins/_authored-contrast.scss
[legacy-stylesheet]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa-master.scss
[legacy-tophat]: https://github.com/dieghernan/chulapa/tree/main/_sass/vendor/tophat
[legacy-buttons]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_buttons.scss
[legacy-universal]: https://github.com/dieghernan/chulapa/blob/9736f3ac37a9083e2f12ceb70084521acb1faabc/_sass/skins/universal.scss
[universal-hugo]: https://github.com/devcows/hugo-universal-theme
[universal-violet]: https://github.com/devcows/hugo-universal-theme/blob/d3000904ec2dfe7cae2a2d09320444cfccd3f5fc/static/css/style.violet.css
[legacy-towards]: https://dieghernan.github.io/chulapa/skins/towards
[legacy-navbar]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_classes.scss#L278-L301
[legacy-footer]: https://github.com/dieghernan/chulapa/blob/main/_includes/components/footer-content.html
[bs4-cards]: https://getbootstrap.com/docs/4.6/components/card/#background-and-color
[bootstrap-dist]: https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.css
[bs6-breadcrumbs]: https://getbootstrap.com/docs/6.0/components/breadcrumb/#accessibility
[tophat]: https://github.com/ThemesGuide/top-hat/tree/2274176073d2e4783c78df080c6c3396e2abc2b4
[tophat-demos]: https://themesguide.github.io/top-hat/dist/
[hollar-demo]: https://themesguide.github.io/top-hat/dist/hollar/
[controls]: ../_includes/skins/controls.css
[exceptions]: ../test/browser/tophat-contrast.json
