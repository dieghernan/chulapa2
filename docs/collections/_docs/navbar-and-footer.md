---
title: Set up the navbar and footer
subtitle: Add menu links, a logo and footer links
series:
  - id: how-to
    order: 5
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

The navbar and footer appear on every page. Both read their settings from
`_config.yml`, under `navbar` and `footer`. Restart `jekyll serve` after
changing them.

## Add menu links

List the links under `navbar.nav`, in the order they should appear:

```yaml
navbar:
  nav:
    - title: Blog
      url: /blog/
    - title: About
      url: /about/
    - title: More
      child:
        - title: Archive
          url: /archive/
        - title: Tags
          url: /tags/
```

- Write site paths without `baseurl`: the theme adds it. Full URLs, such as
  `https://github.com/ana`, work too.
- An item with `child` opens a submenu.
- A menu link does not create the page. Create it first, with a matching
  `permalink`.

On narrow screens the links move into a drawer opened by the menu button.
Set the width where they show in the bar with `navbar.expand`: `sm`, `md`
(default), `lg`, `xl`, `always` or `never`. When the bar runs out of room,
its last links move into a **More** menu.

## Use a floating menu button

Replace the top navbar with a round button that opens the navigation over
the page:

```yaml
navbar:
  style: fab
```

- `fab` shows the button at every width: at the bottom end of the screen on
  phones and tablets, and at the top end on wider screens.
- `dual` keeps the top navbar from `navbar.expand` up and shows the button
  below that width.
- The menu holds the brand, the links, the search and the color mode
  control.

Without JavaScript, every style lists the links in a plain bar instead,
with those of the submenus in place of the submenus.

If you also turn on the Disfora comments button, move it to the other
corner with `comments.disfora.floating_button_position: bottom-left`.

## Change the brand

The brand on the left shows `title` and links to the home page. Replace it
with your own text or add a logo:

```yaml
navbar:
  brand:
    title: Ana <strong>García</strong>
    img: /assets/img/logo.png
```

`title` accepts inline HTML. The logo shows at 30 × 30 pixels, so use a
square image. Keep `title` in the main settings as plain text: browser tabs
and search results use it.

## Add footer links

List contact and profile links under `footer.links`:

```yaml
footer:
  links:
    - label: GitHub
      icon: bi bi-github
      url: https://github.com/ana
    - label: Email
      icon: bi bi-envelope
      url: ana@example.com
    - label: Feed
      icon: bi bi-rss
      url: /atom.xml
```

- `label` names the link for screen readers and when the icon is missing.
- `icon` takes a [Bootstrap Icons](https://icons.getbootstrap.com/) class.
  For Font Awesome classes, such as `fab fa-github`, also set
  `fa_version: 7`. See the
  [icons reference](configuration#icons) or [add a custom icon](custom-css-and-html#add-a-custom-icon).
  Omit `icon` to show the label as a text link.
- An email address needs no `mailto:`.
- `/atom.xml` is the theme's feed.

## Change the copyright line

Without settings, the footer shows the year and `author.name`. Replace the
whole line with `footer.copyright`, which accepts inline HTML:

```yaml
footer:
  copyright: © 2026 Ana García. Text under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
```

The theme does not change links inside `copyright`. For a page of your site,
include `baseurl` in the path, such as `/my-site/about/`.

## Check the result

Open a page at full width and on a narrow screen. Open every menu and
submenu with the keyboard and follow each link, including the footer's.
The [configuration reference](configuration#navbar) lists every navbar and
footer key.
