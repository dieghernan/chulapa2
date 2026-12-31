# Social cards

`capture.mjs` renders the project's sharing images and banners with Playwright.
By default it uses `social-card.html`, with a GitDev navy background.
Pass `template=101` to use `social-card-101.html`, with a white background
and the title `chulapa2-101`. Both templates are for the project's own sites.

Run it from the repository root after `npm ci`:

```sh
node scripts/social/capture.mjs docs/assets/img/site/home-card.webp
```

That writes the documentation home page's 1200 × 630 sharing image. Pass
another size, such as `1280x640` for a GitHub social preview, and
`field=value` pairs to change the card:

```sh
node scripts/social/capture.mjs docs/assets/img/site/docs-card.webp \
  "tag=Documentation" "heading=Build your site." "text=Tutorials, guides|and reference."
```

| Field | Default |
| --- | --- |
| `tag` | `Jekyll · Bootstrap 6`, shown in capitals |
| `title` | `chulapa2`, in the Chulapa typeface with its ligatures |
| `heading` | `Your site, your style.` |
| `text` | `Blogs, portfolios\|and personal sites.` |
| `footer` | `50+ skins. Make it yours.` |
| `credit` | `Cuatro Torres · Madrid`, the place in the photograph |
| `photo` | `../../docs/assets/img/site/home.webp`, relative to this folder |
| `position` | `60% 50%`, the photograph's CSS `object-position` |

A `|` starts a new line, and an empty value hides its field. Keep the text
inside its column and the photograph's subject in view, and open the image
before committing it. Use a new file name when replacing a published image,
so that caches and social networks fetch it again.

## The project's cards

The documentation site shares `home-card.webp` from the home page and every
page without its own image, and a card for each section page. The
repositories' GitHub social previews use their respective templates at
1280 × 640. Upload them in each repository's **Settings → Social preview**.

```sh
D=docs/assets/img/site
F="footer=dieghernan.github.io/chulapa2"
node scripts/social/capture.mjs $D/home-card.webp
node scripts/social/capture.mjs $D/docs-card.webp "tag=Documentation" "heading=Learn, use and customize." "text=Tutorials, how-to guides,|reference and explanation." "$F"
node scripts/social/capture.mjs $D/skins-card.webp "tag=Skins" "heading=Pick your look." "text=50+ skins in light and dark,|or a palette from your color." "$F" "position=75% 50%"
node scripts/social/capture.mjs $D/demo-card.webp "tag=Demos" "heading=See it in action." "text=Layouts, headers and features,|one page each." "$F" "photo=https://images.pexels.com/photos/39529819/pexels-photo-39529819.jpeg?auto=compress&fm=webp&fit=crop&cs=tinysrgb&w=1200&h=800&crop=middle" "credit=Gran Vía · Madrid"
node scripts/social/capture.mjs $D/blog-card.webp "tag=Blog" "heading=News and updates." "text=Releases and stories|from the project." "$F" "position=40% 50%"
node scripts/social/capture.mjs chulapa2-preview.jpg 1280x640 "footer=github.com/dieghernan/chulapa2"
node scripts/social/capture.mjs chulapa2-101-preview.jpg 1280x640 template=101 "tag=Starter template · GitHub Pages" "heading=Start your site." "text=Use the 101 template|and publish for free." "footer=github.com/dieghernan/chulapa2-101"
```

Keep the title on one line: a second line runs into the footer.

The default photograph is Alejandro De Roa's
[Madrid motorway at dusk](https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/)
on Pexels, the documentation home page's header. The demos card uses the
demos page's header photograph, also from Pexels.

Chulapa typography: Ayuntamiento de Madrid, designed and produced by
Joancarles Casasín and Pablo Gámez from an idea by Silvia Fernández Palomar,
CC BY 4.0. Its license is in `assets/fonts/chulapa/LICENCIA DE USO.txt`.
The default card uses Inter and Inter Tight. The 101 card uses Mona Sans
and Source Serif 4. All four fonts and their SIL Open Font Licenses are in
`fonts/`.
