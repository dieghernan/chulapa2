# chulapa2

An independent successor to chulapa, built with Jekyll 4 and Bootstrap 6.

> [!WARNING]
> chulapa2 is an alpha release built on the Bootstrap 6 alpha. Settings,
> layouts and styles can change between releases. For a site you depend on,
> [pin a version](https://dieghernan.github.io/chulapa2/docs/install#pin-a-version)
> or stay on [chulapa](https://github.com/dieghernan/chulapa), which still
> gets fixes.

To start a site, use the [chulapa2 101 template](https://github.com/dieghernan/chulapa2-101).
To add the theme to an existing site, see
[Install the theme](https://dieghernan.github.io/chulapa2/docs/install).

## Develop locally

The public site lives in `docs/` and builds against the theme in this
repository, which `docs/Gemfile` loads through `chulapa2.gemspec`. Install
Ruby 3.4 and run these commands from the `docs/` folder.

```sh
bundle install
bundle exec jekyll serve
```

Open <http://localhost:4000/chulapa2/>. Jekyll rebuilds as you edit the
site's files. Changes to the theme's layouts, includes and assets need a
restart. Run `bundle exec jekyll build` to generate the site in
`docs/_site/`.

The development fixtures in `test/` build from the repository root with the
root `Gemfile` and `test/_config.yml`. The root `_config.yml` is a
configuration template for chulapa2 sites, with every option and its
default.

The browser loads the pinned Bootstrap 6 CSS and JavaScript from jsDelivr.
Viewing the Bootstrap styles and interactive components requires access to
the CDN.

## Migrate from chulapa

See the [migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa) for the
settings that keep working and the HTML and CSS changes a chulapa site needs.

## Run the browser tests

See the [test guide](test/README.md) for the test suite, drafts, and themed
previews. Keep private drafts out of the public Git repository.

## Generate a primary palette

Enable the Auto Themer in `_config.yml` and set a primary color.

```yaml
chulapa-skin:
  autothemer: true
  vars:
    primary: "#285d70"
```

By default the site uses the primary configuration and hides the color mode
selector. Set `use-dual-mode: true` within `chulapa-skin` to offer an
alternate appearance with the selector. It uses the skin's bundled variant
when available. Without one, the variant follows the primary
configuration's `autothemer` setting: the Auto Themer generates it from the
same primary, or Bootstrap's own mode applies when generation is off. The
automatic variant shares `vars` except the body foreground, background and
link colors.

To configure dark mode separately, add `chulapa-skin-dark`. That
configuration takes precedence over the matching dark palette and also
shows the selector. The first visit uses the primary appearance.
Visitors can choose System to follow their device preference.
To generate a palette from the separate configuration, set its
`autothemer` flag to `true`. It uses its own `vars.primary` or the Bootstrap
default. To share a custom primary between both configurations, set the
same `vars.primary` in each. See the
[supported skin settings](https://dieghernan.github.io/chulapa2/docs/theming#skin-settings).

Use native CSS values in `vars`, including quoted hex colors, font stacks,
dimensions and CSS functions. A Bootstrap token such as `primary-base`
can be written with or without the `--bs-` prefix. Explicit values apply
with or without generation. Auto Themer uses Bootstrap's primary when
the configuration supplies no primary. It derives neutral surfaces and
status colors from the primary, while named skins and explicit tokens
take precedence. Existing `skin: auto` configurations also enable generation. See the
[theming architecture](https://dieghernan.github.io/chulapa2/docs/theming) for precedence, inheritance,
component-level overrides, and the
[migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa#legacy-vars-names) for legacy `vars` names.

## Load fonts

Declare Google Fonts stylesheet URLs in the top-level `google_fonts` list (see [renamed YAML keys](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa#renamed-yaml-keys)).
Use the family tokens under `vars` to apply the loaded fonts.

```yaml
google_fonts:
  - url: "https://fonts.googleapis.com/css2?family=Raleway&family=Rubik&display=swap"

chulapa-skin:
  vars:
    body-font-family: "Rubik, sans-serif"
    heading-font-family: "Raleway, sans-serif"
```

The legacy `font-family-base` and `headings-font-family` names also work.
Each mode can select its own font families from the loaded stylesheets.
See the [configured components preview](test/README.md#preview-the-fixtures) for an example in both modes.

## Page layouts and navigation

Use `layout: default` for a page with a content container and title.
Use `layout: minimal` when the page supplies its own content layout.
Add `fill_viewport: true` to fit it to the screen for a full-page app, such
as a map or a viewer.
Both layouts share the page head, site navigation and footer.

```yaml
navbar:
  expand: md
  brand:
    title: My site
    img: /assets/img/logo.png
    url: /
  nav:
    - title: Home
      url: /
    - title: Resources
      child:
        - title: About
          url: /about/

footer:
  links:
    - label: Contact
      url: hello@example.com
  copyright: "&copy; My site"
```

`navbar.expand` accepts `sm`, `md`, `lg`, `xl`, `always` and `never`.
At the selected breakpoint, Bootstrap 6 switches between the side drawer
and inline navigation according to the navbar's width. The default is `md`.
The mobile drawer uses the same title as the navbar brand. Brand, link and
submenu labels support inline HTML, such as `<span class="chulapa">chulapa2</span>`
for the wordmark. Keep the site `title` in plain text for the browser tab and
metadata.
The brand uses the site title and home URL when its settings are omitted.

## Choose a bundled skin

Use the original Chulapa names for the 16 maintainer-authored and 12 TopHat
skins. See the [skin catalog and contrast checks](https://dieghernan.github.io/chulapa2/docs/theming#bundled-skins).

```yaml
chulapa-skin:
  skin: gitdev
chulapa-skin-dark:
  skin: gitdev-dark
```

An explicit `chulapa-skin-dark` takes priority over the dark variant. Use
`chulapa-skin.use-dual-mode: true` to offer
GitDev Dark as the dark variant of GitDev without a separate dark block.
For light skins without a bundled dark variant, such as Focal and Media,
`use-dual-mode: true` generates dark surfaces and keeps the skin's palette
and typography. Dark skins use their bundled light counterpart. Listen
gets a generated light variant.
Explicit primary and link colors in `vars` take precedence over skin defaults.
See the [skin gallery](test/README.md#preview-the-fixtures) to compare skins and color modes.

## Choose code highlighting

Jekyll uses Kramdown and Rouge to highlight fenced Markdown code blocks.
Choose the stylesheet with the same `highlight` key as in chulapa.

```yaml
chulapa-skin:
  skin: gitdev
  highlight: github
chulapa-skin-dark:
  skin: gitdev-dark
  highlight: github.dark
```

All 71 [highlighting palettes](https://dieghernan.github.io/chulapa2/docs/theming#syntax-highlighting-palettes)
from Chulapa are available. If the main appearance has an omitted or unsupported
value, it uses `theme`, which adapts syntax colors to the active skin. The
alternate appearance inherits the main highlighter when its value is omitted or
unsupported. Set `highlight: default` to use the classic Chulapa palette. The
kitchen sink includes a fenced Ruby example to compare the configured palettes.

## Add a callout

Use `callout-note`, `callout-tip`, `callout-important`, `callout-warning`
or `callout-caution` with a Kramdown attribute list, as in chulapa.

```markdown
Review the preview before publishing.
{: .callout-tip}
```

For multiple blocks, use a `div` with the callout class and
`markdown="1"`. Each callout shows a Bootstrap Icon and a title in the page
language. Screen readers announce the title, so `role="note"` and
`aria-label` are optional.

## Interface language

Everything the theme writes, such as labels, buttons, search messages,
callout titles and dates, follows the page language: `lang` in the front
matter, else the site's. The theme ships dictionaries for English, Spanish,
French, German and Italian in `_data/locales`. A site changes a string, or
adds a language, with only the keys it needs in its own
`_data/locales/<lang>.yml`. Missing keys fall back to English.

## Deploy to GitHub Pages

Set the Pages publishing source to GitHub Actions. In `_config.yml`, set
`url` to the public origin, such as `https://example.com`, and `baseurl` to
the site's path, such as `/chulapa2` for this repository. The
[deployment workflow](.github/workflows/build-chulapa-gh-pages.yml) builds
`docs/` with Jekyll using the configured Pages base path and publishes
`docs/_site/` from `main`. It also pushes a copy of the same build to the
`gh-pages` branch.

## Typeface

Chulapa is a typeface of the City Council of Madrid, designed and produced
by Joancarles Casasín and Pablo Gámez from an idea by Silvia Fernández
Palomar. The project includes Chulapa Bold under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Photo credits

Plaza Mayor, Madrid. Photo by [Juan Gomez](https://unsplash.com/es/@nosoylasonia?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText) on [Unsplash](https://unsplash.com/es/fotos/edificio-de-hormigon-rojo-y-beige-XO3v5IAeAR4?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).

Mercado de San Miguel, Madrid. Photo by [Bas van der Linden](https://unsplash.com/es/@basvdlinden98?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText) on [Unsplash](https://unsplash.com/es/fotos/un-grupo-de-personas-sentadas-en-las-mesas-de-un-restaurante-m9GyQa8Ylmo?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).

Gallery fixtures from the [chulapa2 collection](https://unsplash.com/es/colecciones/Cb6qszx7yKU/chulapa2):

- Photo by Alinson torres on [Unsplash](https://unsplash.com/es/fotos/cartel-de-neon-para-el-jerez-del-tio-pepe-por-la-noche-KCpE1EGGj6g?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Dmitrii E. on [Unsplash](https://unsplash.com/es/fotos/una-estatua-de-un-leon-sosteniendo-una-pelota-frente-a-un-edificio-uPj6Gny8BVs?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Ignacio Valenzuela on [Unsplash](https://unsplash.com/es/fotos/arco-nocturno-con-senderos-claros-por-el-trafico-bMsvKf0UhFk?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Ansar Naib on [Unsplash](https://unsplash.com/es/fotos/edificio-de-hormigon-blanco-y-marron-durante-la-noche-u7ZyZ-Enr9c?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Emilio Garcia on [Unsplash](https://unsplash.com/es/fotos/una-luna-llena-que-se-eleva-sobre-una-ciudad-UfTH3gNcSJc?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Nik Younie on [Unsplash](https://unsplash.com/es/fotos/reflejo-de-la-pared-de-hormigon-sobre-el-agua-6aWQ9tvOK9c?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Ömer Karakus on [Unsplash](https://unsplash.com/es/fotos/palacio-de-cristal-en-un-hermoso-entorno-9gZOFOok6CI?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Alexis Magnone on [Unsplash](https://unsplash.com/es/fotos/un-grupo-de-personas-caminando-por-una-calle-por-la-noche-qm3V6jOenV0?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Álvaro Bernal on [Unsplash](https://unsplash.com/es/fotos/bandera-amarilla-y-roja-que-cuelga-en-un-edificio-blanco-d5vpK2XFF5E?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Davit Margaryan on [Unsplash](https://unsplash.com/es/fotos/cartel-del-tio-pepe-en-madrid-2NEQnkMsz04?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Eduardo Alvarado on [Unsplash](https://unsplash.com/es/fotos/tirador-de-puerta-de-leon-de-hormigon-gris-u9tSAjjvlVY?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Pelayo Arbués on [Unsplash](https://unsplash.com/es/fotos/en-taxi-pasando-por-madrid-cafe-terrace-JtvlCing_GU?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Juan Domenech on [Unsplash](https://unsplash.com/es/fotos/un-edificio-alto-y-blanco-sentado-junto-a-una-calle-F2bHDQzdjQA?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by JavyGo on [Unsplash](https://unsplash.com/es/fotos/taxi-blanco-y-negro-en-la-carretera-durante-la-noche-mnItwT1ogBM?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
- Photo by Igor Oliyarnik on [Unsplash](https://unsplash.com/es/fotos/personas-en-una-calle-durante-el-dia-ufm2_BJBRGc?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText).
