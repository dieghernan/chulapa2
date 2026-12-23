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

## Documentation

The [documentation](https://dieghernan.github.io/chulapa2/docs) covers the
settings, skins, layouts and components. The
[changelog](CHANGELOG.md) lists what each release changes.

## Deploy the public site

This is how this repository publishes its own site. For yours, see
[Publish](https://dieghernan.github.io/chulapa2/docs/install#publish). The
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
