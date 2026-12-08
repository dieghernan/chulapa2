# Social cards

`social-card.html` lays out the sharing images and banners of the project's
sites: a tag line, the name in the Chulapa typeface, a heading, a short text
and a closing line on the GitDev navy, beside a photograph that fades into
it. `capture.mjs` renders it with Playwright. The layout is only for the
project's own images and is not part of the theme.

Run it from the repository root after `npm ci`:

```sh
node scripts/social/capture.mjs docs/assets/img/site/home-card.jpg
```

That writes the documentation home page's 1200 × 630 sharing image. Pass
another size, such as `1280x640` for a GitHub social preview, and
`field=value` pairs to change the card:

```sh
node scripts/social/capture.mjs docs/assets/img/site/docs-card.jpg \
  "tag=Documentation" "heading=Build your site." "text=Tutorials, guides|and reference."
```

| Field | Default |
| --- | --- |
| `tag` | `Jekyll · Bootstrap 6`, shown in capitals |
| `title` | `chulapa2`, in the Chulapa typeface with its ligatures |
| `heading` | `Your site, your style.` |
| `text` | `Blogs, portfolios\|and personal sites.` |
| `footer` | `40+ skins. Make it yours.` |
| `credit` | `Cuatro Torres · Madrid`, the place in the photograph |
| `photo` | `../../docs/assets/img/site/home.webp`, relative to this folder |
| `position` | `60% 50%`, the photograph's CSS `object-position` |

A `|` starts a new line, and an empty value hides its field. Keep the text
inside its column and the photograph's subject in view, and open the image
before committing it. Use a new file name when replacing a published image,
so that caches and social networks fetch it again.

The default photograph is Alejandro De Roa's
[Madrid motorway at dusk](https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/)
on Pexels, the documentation home page's header.

Chulapa typography: Ayuntamiento de Madrid, designed and produced by
Joancarles Casasín and Pablo Gámez from an idea by Silvia Fernández Palomar,
CC BY 4.0. Its license is in `assets/fonts/chulapa/LICENCIA DE USO.txt`.
Inter and Inter Tight are under the SIL Open Font License, in `fonts/`.
