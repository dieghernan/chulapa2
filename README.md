[![chulapa2: Your site, your style. Blogs, portfolios and personal sites.](docs/assets/img/site/home-card.webp)](https://dieghernan.github.io/chulapa2/)

[![Release](https://img.shields.io/github/v/release/dieghernan/chulapa2?include_prereleases)](https://github.com/dieghernan/chulapa2/releases)
[![Gem version](https://img.shields.io/gem/v/chulapa2?include_prereleases)](https://rubygems.org/gems/chulapa2)
[![Build and test](https://github.com/dieghernan/chulapa2/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/dieghernan/chulapa2/actions/workflows/ci.yml)
[![Bootstrap 6.0.0-alpha.2](https://img.shields.io/badge/bootstrap-6.0.0--alpha.2-blue?logo=bootstrap&logoColor=white)](https://getbootstrap.com/docs/6.0/)
[![Jekyll 4.3 or later](https://img.shields.io/badge/jekyll-%3E%3D4.3-blue?logo=jekyll)](https://jekyllrb.com/)
[![skills.sh](https://skills.sh/b/dieghernan/chulapa2)](https://skills.sh/dieghernan/chulapa2)
[![License: MIT](https://img.shields.io/github/license/dieghernan/chulapa2)](LICENSE)
[![Ko-fi](https://img.shields.io/badge/ko--fi-donate-yellow?logo=kofi&logoColor=white)](https://ko-fi.com/dieghernan)

# chulapa2

A Jekyll theme for blogs, portfolios and personal sites, built on
Bootstrap 6. Pick a skin or start from one color, write in Markdown and
publish with GitHub Pages.

[Create a site](https://dieghernan.github.io/chulapa2/docs/create-a-site) ·
[Browse the skins](https://dieghernan.github.io/chulapa2/skins) ·
[See the demos](https://dieghernan.github.io/chulapa2/demo) ·
[Read the docs](https://dieghernan.github.io/chulapa2/docs)

> [!WARNING]
> chulapa2 is an alpha release built on the Bootstrap 6 alpha. Settings,
> layouts and styles can change between releases. For a site you depend on,
> [pin a version](https://dieghernan.github.io/chulapa2/docs/install#pin-a-version).

## Get started

| Your goal | Start here |
| --- | --- |
| Publish your first site, from the browser | [Create a site](https://dieghernan.github.io/chulapa2/docs/create-a-site), with the [chulapa2 101 template](https://github.com/dieghernan/chulapa2-101) |
| Add the theme to a Jekyll site | [Install the theme](https://dieghernan.github.io/chulapa2/docs/install) |
| Move a site from chulapa | [Migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa) |
| Look up a setting | [Configuration reference](https://dieghernan.github.io/chulapa2/docs/configuration) |

On a Jekyll 4 site that already loads `jekyll-remote-theme`, the theme is one
line in `_config.yml`:

```yaml
remote_theme: dieghernan/chulapa2
```

## What you get

- **More than 50 skins**, or a full palette [generated from your color](https://dieghernan.github.io/chulapa2/docs/auto-themer).
- **Light and dark modes**, with a selector in the navbar.
- **Rich content:** callouts, galleries, carousels, video, diagrams, math and citations. See [every component](https://dieghernan.github.io/chulapa2/sink).
- **Search** on every page, with MiniSearch, Fuse.js or Algolia.
- **Comments** with Giscus, Disqus or Disfora.
- **Metadata** for search engines, social networks, feed readers and the IndieWeb.
- **An interface in five languages:** English, Spanish, French, German and Italian. You can add yours.

## chulapa and chulapa2

chulapa2 is the independent successor to
[chulapa](https://github.com/dieghernan/chulapa). It keeps its look and most
of its settings, and rebuilds the rest. chulapa stays on Bootstrap 4 and
still gets fixes. The [changelog](CHANGELOG.md) lists what each chulapa2
release changes.

## Help and feedback

[Report a problem or suggest an improvement](https://github.com/dieghernan/chulapa2/issues/new/choose).
The [roadmap](https://github.com/dieghernan/chulapa2/issues/3) shows what
comes next.

## Develop the theme

The public site in `docs/` builds against the theme in this repository.
Install Ruby 3.4 and run these commands from the `docs/` folder:

```sh
bundle install
bundle exec jekyll serve
```

Open <http://localhost:4000/chulapa2/>. Restart the server after changing the
theme's layouts, includes or assets. Pages load Bootstrap from jsDelivr, so
the preview needs a connection.

- **Tests:** the [test guide](test/README.md) covers the browser tests and the fixtures in `test/`.
- **Configuration template:** the root `_config.yml` lists the theme's settings for new sites. Neither the public site nor the fixtures read it.
- **Deployment:** a [workflow](.github/workflows/build-chulapa-gh-pages.yml) publishes `docs/` from `main`.
- **Rules for contributors and coding agents:** [AGENTS.md](AGENTS.md).

## License and credits

The theme is available under the [MIT license](LICENSE).

Chulapa is a typeface of the City Council of Madrid, designed and produced
by Joancarles Casasín and Pablo Gámez from an idea by Silvia Fernández
Palomar. The project includes Chulapa Bold under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

<details>
<summary>Photo credits</summary>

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

</details>
