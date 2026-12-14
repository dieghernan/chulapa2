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
Hootstrap, Mickie and Wandoo pin black text on their original surfaces.
Chulapa used white, which measured about 3.0:1 to 4.4:1 on those colors.
Skeeblu retains its explicit TopHat foreground at 2.38:1 against the
original blue, a known exception for its text and control boundaries.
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

chulapa2 bundles the 16 skins by dieghernan, the 12 TopHat skins, and
Cerulean, Cyborg, Darkly, Flatly, Journal, Litera, Lux, Materia, Minty,
Pulse, Slate, Solar, United, Universal and Yeti. A `skin` name outside the
catalog adds no skin declarations, and the generated stylesheet, `main.css`,
has a comment naming it. Rebuild Sketchy from its palette with the Auto
Themer:

```yaml
chulapa-skin:
  skin: auto
  vars:
    primary-base: "#333"   # Sketchy
```

| Chulapa skin | `primary-base` | Also set |
| --- | --- | --- |
| `sketchy` | `#333` | |

The primary comes from the Bootswatch 5.3.8 variables, unchanged from 4.6.
Sketchy's hand-drawn borders and Neucha typography are not reproduced. For
`none`, omit `skin`. For `dark-bg`, set
`bg-body: "#000"`, `fg-body: "#fff"` and `code-color: "#e9468e"`.

## Bootswatch v6

Cerulean, Darkly, Flatly, Journal, Litera, Lux, Pulse and United follow
Bootswatch 6.0.0-alpha.2 at one pinned commit. Each skin restates the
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
Darkly is Flatly's dark pair, and chulapa2 generates the alternate mode of
the other skins with its skin adapter. The
[Bootswatch migration issue](https://github.com/dieghernan/chulapa2/issues/236)
records each source revision, the component mappings and the measured
contrast limitations.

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

The menus inherit the existing TopHat text contrast exceptions from the
navbar. Mickie's text measures 2.95:1 in normal, hover, focus and active
states. Skeeblu's normal text measures 2.38:1.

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

Keep the TopHat palette values and explicit wrapper assignments. Restore
derived link colors only when they meet the contrast target on the original
background. For example, Electro's normal link mix is below 4.5:1 while its
hover mix is readable. The existing Mickie and Skeeblu exceptions document
stock foregrounds that remain below the threshold.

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

Bootstrap 4 sets `$link-color` to the primary. Academia, Butterfly Dark,
Listen, Towards and Twitter Lights Out leave it unset, so their links use
the original primary color in chulapa2 as well. Each pair already
measures at least 5.7:1 on its page background.

Generated variants keep each role's OKLCH hue and chroma, capped at 0.14,
for role foregrounds, body links and the navbar's hover and active links.
Only the lightness changes: at most 0.42 on a light surface and at least
0.78 on a dark one, as in the Auto Themer. Hover uses 0.34 and 0.86,
since Bootstrap underlines links in every state. Listen's light variant uses green and
Academia's dark variant uses blue. Skins with a gray primary keep gray
links. Academia's original navbar accent is its secondary color, and the
variant uses the closely matching primary instead.

## Footer and attribution

Chulapa's footer centers its links, copyright and theme attribution.
Chulapa2 retains that order. The footer defaults to the navbar background
and derives text, link and hover colors from its own surface. CSS
`color-mix()` reproduces the original blend weights for most skins.
Electro, Hootstrap, Lymcha, Preptor and Wandoo use stronger foreground
blends to reach 4.5:1 on their original backgrounds.

GitDev and Media keep their original footer surfaces. Butterfly Dark,
Butterfly Dim, GitDev, Listen, Media and the Twitter variants retain their
explicit text and link colors. Skeeblu also retains its original explicit
colors, with measured exceptions of 2.38:1 for text, 1.30:1 for the link
and 1.22:1 for its hover, focus and active text. The focus outline uses the
surface contrast independently. Named variants use their own footer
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
stripes, row hover and borders. Its own Bootstrap 4 rows, pale role tints
under `#cccccc` text, read at about 1.1:1, so the rows follow Bootstrap 6. Card headers and footers keep TopHat's
`#6e6e6e` surface with white text, because its `#cccccc` text reads at 3.18:1
there.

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
[legacy-towards]: https://dieghernan.github.io/chulapa/skins/towards
[legacy-navbar]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_classes.scss#L278-L301
[legacy-footer]: https://github.com/dieghernan/chulapa/blob/main/_includes/components/footer-content.html
[bs4-cards]: https://getbootstrap.com/docs/4.6/components/card/#background-and-color
[bootstrap-dist]: https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.css
[bs6-breadcrumbs]: https://getbootstrap.com/docs/6.0/components/breadcrumb/#accessibility
