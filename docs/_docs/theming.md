---
title: Theming and skins
subtitle: Skins, the Auto Themer, color modes and theme tokens
series:
  - id: reference
    order: 3
render_with_liquid: false
---

<span class="chulapa">chulapa2</span> uses the CDN distribution of Bootstrap **6.0.0-alpha.2**. Token
names and scopes in this document refer to that release. Use the distributed
CSS as the final reference when the live Bootstrap 6 documentation describes
a newer alpha. [Pinned Bootstrap CSS][bootstrap-dist] · [CSS variables][bootstrap-vars] · [Theme][bootstrap-theme]

## Customization inventory

Chulapa accepted arbitrary Sass variable names through each mode's `vars`
mapping. It imported the selected skin, assigned the configured variables,
applied the optional generator with Sass defaults, and compiled Bootstrap
and Chulapa's own stylesheet. Its generator tinted grays, white and black,
mixed status colors from the primary, and set a few defaults for code,
carousel controls and contrast. Typography, dimensions and most component
settings were explicit Sass overrides. [Chulapa build][legacy-build] · [Chulapa Auto Themer][legacy-auto] · [Chulapa component defaults][legacy-vars]

| Capability in chulapa | Bootstrap 6 in <span class="chulapa">chulapa2</span> |
| --- | --- |
| Primary, secondary and status palettes | Auto Themer derives the primary, secondary, success, warning, danger and info families from the primary input. Set a different semantic base or override a single role such as `success-bg`. |
| Page background, text, muted text and surfaces | Auto Themer tints `bg-body`, `fg-body` and `bg-1` through `bg-4`. Set those tokens or `fg-3` to customize them directly. Skin defaults can define their own surfaces. |
| Body, monospace and heading typography | Set `body-font-family`, `body-font-size`, `body-font-weight`, `body-line-height`, `font-mono`, `heading-font-family`, `heading-font-weight` and `heading-line-height`. A helper or component that declares its own local font token takes precedence over an inherited value. |
| Border color, width, style and corner radius | Set `border-color`, `border-width`, `border-style` and radius scale tokens such as `radius-5`. Use the component's own token if it defines its border or radius locally. A hardcoded CSS property needs custom CSS. |
| Shadows, spacing and sizing | Set `shadow-strength`, `box-shadow-inset`, `spacer`, size tokens or local component values. Some Bootstrap utilities have values compiled into the distribution. Changing a token updates its consumers only. |
| Link color, hover, decoration and focus | Set `link-color`, `link-hover-color`, `link-decoration` and `focus-ring-width`. Use `primary-focus-ring` for primary-themed buttons, which read the semantic focus color. A configured link color also applies on hover unless a separate hover value is supplied. |
| Forms, input sizes and interaction states | Use shared inputs such as `btn-input-padding-x` and `control-checked-bg`, or scope local tokens such as `control-border-color` to `.form-control`. Bootstrap owns keyboard behavior and interaction selectors. |
| Navigation, footer, hero, quotes, pagination and TOC | Use native component tokens where they match. Existing skin rules cover navigation, footer and quotes. The footer defaults to the navbar background and derives foregrounds from its own surface. Legacy hero, pagination and TOC styles need their own migration. |
| Code color, highlighted blocks and third-party integrations | Set `code-color` and `font-mono` for Bootstrap code styles. Choose a [highlighting palette](#syntax-highlighting-palettes) using each mode's `highlight` field. Plugin-specific styling and Sass expressions require separate work or downstream CSS. |

## Token dependencies and scope

| Class | Examples and dependency | Declaration scope |
| --- | --- | --- |
| Primitive | `blue-500`, `spacer`, `radius-5`, font-size and weight scales feed one or more roles. | Bootstrap root. Override an individual primitive when its full set of consumers should change. |
| Semantic | `primary-base`, `success-base`, `bg-body`, `fg-body` and `link-color` describe purpose. Bootstrap's `primary-bg` and `primary-base` both point to `blue-500` by default. | Root for the selected site mode. Changing one semantic base does not automatically update its sibling roles. |
| Derived | Auto Themer writes `primary-bg`, `primary-fg`, `primary-border` and related roles as expressions of the base and background. Native aliases such as `focus-ring-color → primary-focus-ring` and `control-checked-border-color → control-checked-bg` still resolve on the root. | On the same root as the inputs. |
| Contextual and local | `.theme-primary` assigns local `theme-bg` and `theme-contrast`. `.btn-solid` reads them via `btn-bg` and `btn-color`. `.form-control` declares `control-padding-x` from root `btn-input-padding-x`. | On the helper or component itself. Local declarations beat inherited values. |

```mermaid
flowchart LR
    A["Root semantic base"] --> B["Generated root background and foreground roles"]
    B --> C["Theme helper on the element"]
    C --> D["Local button tokens"]
    E["Root input spacing and border tokens"] --> F["Local form-control tokens"]
    D --> G["Computed component styles"]
    F --> G
```

## Precedence and inheritance

The CSS cascade applies these stages in order.

1. Bootstrap defaults.
2. Generated palette and surface defaults, when enabled.
3. Selected skin declarations.
4. Configured semantic base tokens, such as `primary-base`.
5. Explicit root and component token overrides.
6. Downstream CSS loaded afterward.

Bootstrap alpha.2 declares its root defaults outside a cascade layer. Putting
<span class="chulapa">chulapa2</span> root overrides in a named layer would make them lose to those
defaults. Instead, the four <span class="chulapa">chulapa2</span> stages emit separate unlayered rules in
source order. The existing explicit-mode and system-preference conditions
match the same elements as before. `:where()` keeps the rules at `:root`
specificity so a later unlayered `:root` or component class can override them
without increased specificity. CSS performs the actual cascade and value
resolution. Liquid validates and emits declarations.

A custom property that contains `var()` resolves references on the element
where it is declared. Changing a base on `:root` updates related root-level
expressions. Changing that base on a descendant leaves the inherited derived
values computed on `:root`. To change a single component, override its local
token or redeclare the derived token on the same element as the local base.
Use a component class under `vars` for that scope.

## Skin settings

| Setting | Effect |
| --- | --- |
| `skin` | Selects `auto` or a [bundled skin](#bundled-skins). An omitted or unknown name adds no skin declarations. |
| `autothemer` | Generates a palette for the mode. `skin: auto` also enables generation. |
| `vars` | Applies explicit Bootstrap or custom CSS tokens, with optional component classes. |
| `highlight` | Selects a [syntax highlighting palette](#syntax-highlighting-palettes). The alternate appearance inherits the main palette when its value is omitted or unsupported. |
| `use-dual-mode` | Goes under `chulapa-skin` and enables the other appearance. A separate dark configuration takes precedence. |

The color mode selector appears when the site has an alternate appearance:
`use-dual-mode: true` or a `chulapa-skin-dark` configuration. Without
either, the site uses a single appearance and loads no selector or script.
The top-level `googlefonts` list loads fonts available to either mode.

### Syntax highlighting palettes

Use the same `highlight` identifiers as in Chulapa. Names are case-insensitive.
An omitted or unsupported main value uses `theme`. The alternate appearance
inherits the main highlighter when its value is omitted or unsupported. The
site compiles only the selected palettes into `assets/css/main.css`.

The [palette catalog](https://github.com/dieghernan/chulapa2/blob/main/_includes/highlight/catalog.html) lists all 71 Chulapa names,
including `dracula`, `gruvbox.dark`, `nord.darker`, `solarized.light`, and
`stackoverflow.dark`. Some palettes use their original token colors and can
have lower contrast than the adaptive palette. Set `highlight: default` to
select Chulapa's classic default palette.

The `theme` palette uses the active skin's colors for code blocks. It follows
light and dark mode and uses colors from Auto Themer when enabled. If you
override theme colors, check code contrast in both modes.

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

A bare name adds `--bs-`. A name already starting with `--` is emitted as
written. Use CSS strings and numbers, including font stacks, lengths,
`calc()`, `var()` and modern color functions. Quote hexadecimal colors in
YAML. The serializer ignores invalid identifiers, non-scalar values,
multi-line strings, unmatched delimiters and syntax that can escape a
declaration. The browser validates the value against the property that uses
it. Scopes support one class name. Use downstream CSS for arbitrary
selectors, pseudo-classes or declarations that need CSS escapes.

Prefer the Bootstrap name. The migration aliases include legacy semantic
colors such as `primary → primary-base` and `success → success-base`, plus
`body-bg → bg-body`, `body-color → fg-body`, `font-family-base →
body-font-family`, `font-family-monospace → font-mono`, `headings-font-family →
heading-font-family`, `headings-font-weight → heading-font-weight`,
`headings-color → heading-color`, `font-size-base → body-font-size`,
`line-height-base → body-line-height` and `text-muted → fg-3`. The color
names `blue`, `indigo`, `purple`, `pink`, `red`, `orange`, `yellow`,
`green`, `teal` and `cyan` set the 500 step of their scale, such as
`green-500`. `enable-rounded: false` sets every `radius-*` token to `0`. A
fully prefixed name wins over its bare equivalent, which wins over an alias.

chulapa's navbar and footer options map to custom properties that the skins
also set, so a configured value replaces the skin's:

| chulapa option | <span class="chulapa">chulapa2</span> property |
| --- | --- |
| `navbar-chulapa-bg-color` | `--chulapa-skin-nav-bg` |
| `navbar-chulapa-text-color` | `--chulapa-skin-nav-fg` |
| `navbar-chulapa-hover-color`, `navbar-chulapa-hover-bg-color` | `--chulapa-skin-nav-hover`, `--chulapa-skin-nav-hover-bg` |
| `navbar-chulapa-active-color`, `navbar-chulapa-disabled-color` | `--chulapa-skin-nav-active`, `--chulapa-skin-nav-disabled` |
| `navbar-chulapa-brand-color`, `navbar-chulapa-brand-hover-color` | `--chulapa-skin-nav-brand`, `--chulapa-skin-nav-brand-hover` |
| `footer-chulapa-bg-color`, `footer-chulapa-text-color` | `--chulapa-footer-bg`, `--chulapa-footer-color` |
| `footer-chulapa-link-color`, `footer-chulapa-hover-color` | `--chulapa-footer-link-color`, `--chulapa-footer-link-hover-color` |

As in chulapa, the colors a site leaves out follow its backgrounds. A
navbar or footer background sets the missing text, link, brand and state
colors to black or white, whichever reads better on it. Without a skin, a
`navbar-chulapa-*` option puts the navbar on the primary color, which was
chulapa's default. Hover backgrounds appear only in skins that use them.

Other Bootstrap 4 and chulapa Sass names build without effect:

- `blockquote-chulapa-*`, `thead-*`, `pre-*`, `pagination-*`,
  `footnote-*`, `indexcards-chulapa-*`, `chulapa-toc-bg`,
  `cactus-btn-text` and `landingpage-card-bg`. Style these components in
  site CSS through their `.chulapa-*` classes or the Bootstrap 6 tokens
  they use, such as `--bs-table-*`.
- `light` and `dark`. Bootstrap 6 has no such theme colors; set the
  surface and text tokens, such as `bg-1` and `fg-body`.
- `border-radius`. Set the `radius-*` tokens.
- `enable-responsive-font-sizes`. Bootstrap 6 sizes the headings.
- `navbar-chulapa-toggler-*` and `footer-chulapa-icon-*`. The toggler
  follows the navbar text color and the footer icons follow the footer
  link color.

## Load font families

The top-level `googlefonts` option accepts the same list of `url` mappings
as chulapa. It loads Google Fonts stylesheets in the page head. Use the
mode's font tokens to select which loaded families appear on the page.
The bundled skins load their own default families when selected.
[Font configuration in chulapa](https://dieghernan.github.io/chulapa/docs/24-change-fonts)

## Automatic color variants

With `use-dual-mode: true`, the automatic variant shares all configured
`chulapa-skin.vars` except `bg-body`, `fg-body`, `link-color` and
`link-hover-color`. The variant derives those from its own surface, unless
the value contains the literal text `light-dark(` to cover both modes. The same rule covers
their legacy aliases, fully prefixed names and tokens scoped to a component
class. The variant also follows the primary configuration's `autothemer`
setting. Without a skin and with generation off, it uses Bootstrap's own
mode with the shared tokens.

```yaml
chulapa-skin:
  skin: auto
  use-dual-mode: true
  vars:
    primary-base: "#285d70"
    bg-body: "#f7f3eb"                 # Light only
    body-font-size: "18px"
    code-color: "light-dark(#123456, #c9e2ff)"
    spacer-2: "10px"
    btn-input-padding-x: "calc(var(--bs-spacer-2) * 2)"
    ".btn-solid":
      btn-border-radius: "13px"
```

Shared color overrides take precedence over generated colors in both modes.
Check their contrast in each mode. Use `light-dark()` for a shared color
token that needs a different value in each mode. Bootstrap, the alternate
skin or the Auto Themer supply the alternate body foreground and background. An
explicit `chulapa-skin-dark` defines an independent configuration and
can set its own body colors.

A light skin without a matching dark skin retains its typography, geometry
and primary color in the automatic dark variant. Chulapa2 generates its
dark surfaces and adapts the default text and links. For example:

```yaml
chulapa-skin:
  skin: focal
  use-dual-mode: true
```

For a dark primary skin, dual mode chooses its named light counterpart or
generates a light variant. The primary skin still appears on the first visit.
System mode picks the light or dark appearance matching the device.

The page's `data-bs-theme` follows the primary skin's scheme, so a dark
skin starts with `dark` and Bootstrap's dark rules apply to it. The
alternate configuration takes the other mode. When both configurations use
the same scheme, the alternate still takes the other mode and Bootstrap's
rules for that mode apply to it. A generated variant is only available as
the alternate appearance, never as the primary one.

## Bundled skins

The catalog includes the 16 skins attributed to `dieghernan` in the
[original Chulapa skin collection](https://github.com/dieghernan/chulapa/tree/main/docs/collections/_skins).

| Family | Names | Automatic choice with dual mode |
| --- | --- | --- |
| Butterfly | `butterfly`, `butterfly-dark`, `butterfly-dim` | Butterfly Dark from Butterfly, or Butterfly from either dark skin |
| GitDev | `gitdev`, `gitdev-dark` | The other GitDev skin |
| Twitter | `twitter`, `twitter-dim`, `twitter-lights-out` | Lights Out from Twitter, or Twitter from either dark skin |
| Other light skins | `academia`, `chulapa`, `focal`, `media`, `navi`, `pear`, `towards` | Generated from the selected skin |
| Other dark skins | `listen` | Generated light variant |

Each name resolves through one catalog entry to a CSS fragment and its font
stylesheet. The fragments keep the authored base colors and set Bootstrap
tokens for typography, semantic colors and rendered components, including
the footer and hero surfaces described in the
[skin migration guide](https://github.com/dieghernan/chulapa2/blob/main/development/skin-migration.md).

### TopHat

See the [skin migration guide](https://github.com/dieghernan/chulapa2/blob/main/development/skin-migration.md) for differences in component
markup, legacy variables and migration checks.

The catalog also includes `deeply`, `electro`, `graymor`, `hootstrap`, `lymcha`,
`mickie`, `minco`, `monotone`, `preptor`, `skeeblu`, `sunset` and
`wandoo`. These adapters retain the values used by Chulapa's wrappers,
including their palette overrides and font choices. Hootstrap retains its
Chulapa name and maps to upstream Hollar.

Bootstrap 6 assigns the original light and dark shades to the adaptive
inverse role. The automatic alternate variant preserves the configured palette
and derives its body surfaces, readable foregrounds and link colors from
the same CSS tokens. The MIT notice travels with the generated TopHat CSS.

Deeply retains the effective dark component values from Chulapa's Sass
build. It applies those values through Bootstrap 6 component tokens,
including full-color alerts and themed table rows. Its generated light
variant keeps the same palette and typography and uses light component
surfaces. The adapters use Jekyll and CSS.
[Pinned TopHat sources](https://github.com/ThemesGuide/top-hat/tree/2274176073d2e4783c78df080c6c3396e2abc2b4)
· [Chulapa integration](https://github.com/dieghernan/chulapa/tree/main/_sass/vendor/tophat)

Some retained light-mode combinations fall below the contrast thresholds.
The test baseline records their measured ratios and detects regressions.
The affected combinations are filled button labels in Electro, Graymor,
Mickie, Minco, Preptor, Skeeblu and Wandoo, and navigation links in Mickie
and Skeeblu. Mickie also has an exception for the navbar focus indicator.
Deeply retains its original white primary and danger button labels in dark
mode and white text on themed table rows. Some of those pairs are below
4.5:1.

### Bootswatch and Universal

`cerulean`, `cyborg`, `flatly`, `darkly`, `journal`, `litera`, `lux`,
`materia`, `minty`, `pulse`, `slate`, `solar`, `united` and `yeti` adapt
Bootswatch 5.3.8, whose palettes match
the Bootswatch 4.6.2 build that Chulapa bundled, and `universal` adapts
Chulapa's take on Bootstrapious' Universal. They keep the palette, corner
radii and filled button labels of Chulapa's build and take Bootswatch 5's
16px body text, or 17.6px in Litera, with the Bootswatch MIT notice in the
generated CSS. Other Bootswatch 5 changes apply only where they improve
contrast or the Bootstrap 6 integration. Links,
navigation and inline code that measured below 4.5:1 take a readable color
of the same hue: Chulapa's outline labels in United and Universal, Chulapa's
link hover in Cerulean, Bootswatch's 70% black navbar links in Journal, dark
navbar text on Cerulean's blue and United's orange, as in Wandoo, and the
lighter hover shades of the Flatly, Darkly and Pulse navbars. Darkly's link
hover lightens instead of darkening. Cerulean drops Bootswatch's button
gradients and text shadows, and Pulse's filled secondary button uses its
lilac instead of white. Lux takes Bootswatch 5's light 300 body weight:
Chulapa's build asked for weight 200 but loaded only 400 and 600. Litera sets paragraphs in Georgia with rounded buttons, and its navbar
text turns dark on the blue. Cyborg keeps its oversized headings, scaled
down on narrow screens. Solar's body gray, base0, measures 4.75:1, so text
takes base1, muted text keeps base0, surfaces follow base02 and role text
mixes toward base2. Litera, Solar and Cyborg drop Bootswatch's solid table
rows and alerts and Solar and Cyborg their button gradients.

Minty's `#888` body measures 3.54:1, so text takes its heading gray, and role
text and callout titles mix toward black. Minty, Yeti and Materia draw dark
navbar text on their light primaries, with black hover, active and brand,
where Chulapa drew white or light text below 4.5:1. Slate keeps its embossed
headings and muted `#999` text, and drops its button and navbar gradients.
Materia is simplified: it keeps the palette, Roboto, the elevated navbar and
raised uppercase buttons, without Material's underlined inputs and ripples.
Sketchy is not bundled.

Flatly and Darkly are a named pair: dual mode picks Darkly from Flatly and
Flatly from Darkly. The others generate their alternate variant.

See the [test guide](https://github.com/dieghernan/chulapa2/blob/main/test/README.md#skin-checks) for the contrast suite
and the skin gallery.

## Generator and intentional overrides

- Auto Themer derives the primary roles and tints the page and surface
  tokens. Secondary, success, warning, danger and info start from their
  Bootstrap color families and blend with the primary. Accent and inverse
  keep Bootstrap's defaults unless the configuration supplies their bases.
  Generated declarations come before skin and user declarations so they
  fill unassigned roles. `skin: auto` enables the generator for migration.
- The generator uses OKLCH for foregrounds and edges and mixes subtle
  surfaces with the configured page background. It bridges the generated
  primary role to links and checked-control backgrounds. These native
  defaults otherwise read the raw base, which can have insufficient
  contrast. The root relies on Bootstrap for the focus-ring and checked
  border aliases because their dependencies resolve on the same root.
  Only the scoped preview redeclares those aliases.
- An explicit primary also updates the solid primary background when
  generation is off, preserving the existing <span class="chulapa">chulapa2</span> behavior. Other
  native base tokens with independent Bootstrap roles can be paired with
  explicit derived values or automatic generation.
- GitDev retains authored styling. Explicit YAML and downstream CSS can
  override it.
- Legacy Sass variables could affect compile-time utilities, contrast
  algorithms, interpolation and plugin styles. The runtime mapping cannot
  evaluate Sass, generate new Bootstrap component classes, or restyle a
  value that has no CSS token. Bootstrap's own native styles or downstream
  CSS cover those cases.

[bootstrap-dist]: https://cdn.jsdelivr.net/npm/bootstrap@6.0.0-alpha.2/dist/css/bootstrap.css
[bootstrap-vars]: https://getbootstrap.com/docs/6.0/getting-started/css-variables/
[bootstrap-theme]: https://getbootstrap.com/docs/6.0/customize/theme/
[legacy-build]: https://github.com/dieghernan/chulapa/blob/main/assets/css/main.scss
[legacy-auto]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_autothemer.scss
[legacy-vars]: https://github.com/dieghernan/chulapa/blob/main/_sass/chulapa/_variables.scss
