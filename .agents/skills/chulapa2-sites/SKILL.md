---
name: chulapa2-sites
description: Build, extend or restyle a Jekyll site that uses the chulapa2 theme. Use to add pages, posts, components, settings or custom CSS and HTML, or to review a site's markup and styles. To move a site from chulapa, use chulapa-migration instead.
---

# Develop a site with chulapa2

chulapa2 is a Jekyll theme built on Bootstrap 6. Use what the theme already
does, then what Bootstrap 6 does, and write your own code last.

This skill is portable. Use it from the site's repository. It is not for
developing the theme, which has its own `AGENTS.md`.

## Before you start

1. Read the site's own instructions, such as `AGENTS.md`, and its
   `_config.yml`. A site can live in a subfolder such as `docs/`.
2. Find the theme's revision: the tag after `@` in `remote_theme`, or the
   `Gemfile` entry. Without one, the site follows `main`.
3. Read the documentation of the task at that revision. Do not rely on
   memory for settings, includes or class names: Bootstrap 6 is an alpha,
   and it renamed many classes of Bootstrap 4 and 5.

The files are in
`https://raw.githubusercontent.com/dieghernan/chulapa2/main/docs/collections/_docs/`.
Replace `main` with the site's tag or commit.

| Task | File |
| --- | --- |
| Settings in `_config.yml` | `configuration.md` |
| Layouts, headers, tables of contents, citations, full-page apps | `front-matter.md` |
| Callouts, galleries, diagrams, math, copy buttons | `rich-content.md` |
| Includes and their parameters | `includes.md` |
| Skins, colors, fonts and tokens | `theming.md` |
| Menu, logo and footer | `navbar-and-footer.md` |
| Own CSS, HTML and scripts | `custom-css-and-html.md` |
| Image sizes and lighter copies | `optimize-images.md` |
| Metadata, feeds and structured data | `seo-and-feeds.md` |

The [components page](https://dieghernan.github.io/chulapa2/sink) shows each
component rendered, and the [demos](https://dieghernan.github.io/chulapa2/demo)
show each layout with its front matter. For Bootstrap, use its
[documentation index](https://getbootstrap.com/llms.txt).

## Choose the solution

Take the first of these that meets the need:

1. A setting in `_config.yml` or a front matter key.
2. A documented chulapa2 include, layout or component.
3. Bootstrap 6 components and utilities.
4. Your own CSS in `assets/css/custom.scss`, or HTML in `_includes/custom/`.
5. A copy of a theme file. It stops receiving the theme's updates, so say
   why nothing above was enough.

Search the documentation and the components page before you say that the
theme has no equivalent.

## Avoid these mistakes

**Classes from an older Bootstrap.** They fail without a warning. Some
common ones:

| Do not write | Bootstrap 6 |
| --- | --- |
| `btn btn-primary` | `btn-solid theme-primary` |
| `mr-2`, `ml-auto` | `me-2`, `ms-auto` |
| `d-md-flex`, `col-md-6` | `md:d-flex`, `md:col-6` |
| `text-muted` | `fg-secondary` |
| `modal`, `offcanvas`, `dropdown-menu` | `dialog`, `drawer`, `menu` |

Check any class you are not sure of in the stylesheet that the page loads.

**Older breakpoints.** Bootstrap 6 uses 576, 768, 1024, 1280 and 1536px, not
992 and 1200px.

**Handmade versions of theme components.** The theme has callouts,
citations, series panels, copy buttons, galleries with a full-screen viewer,
and document lists.

**Broad CSS rules.** Rules outside a cascade layer win over Bootstrap's
utilities. Scope them to the site's content, and do not override the theme's
responsive behavior. Use theme tokens instead of fixed colors, so both color
modes work.

**Assets that no page needs.** Set `fa_version` only if a page shows a Font
Awesome icon, because Bootstrap Icons covers the rest. Load only the fonts in
use.

**Options out of habit.** A side table of contents helps on a long page with
several sections, not on a short one. Decide each option for its page.

## Verify

Build the site with `bundle exec jekyll build` into a temporary folder, and
restart a running server after changing `_config.yml`. Then:

1. Look for build warnings, such as a missing layout.
2. List the classes that no stylesheet defines. Use
   `scripts/undefined_classes.rb` from the `chulapa-migration` skill, or
   download it from
   <https://raw.githubusercontent.com/dieghernan/chulapa2/main/.agents/skills/chulapa-migration/scripts/undefined_classes.rb>:

   ```sh
   ruby undefined_classes.rb <build folder>
   ```

   Its results are leads, not errors: some classes only identify an element,
   as a few `chulapa-*` names do. It does not see classes that JavaScript
   adds, nor classes that exist but are misused.
3. Open the changed pages at mobile and desktop widths, in light and dark
   mode if the site has both. Check the keyboard focus, the contrast, the
   alternative text of images and the browser console. Stylesheets use
   absolute URLs, so preview with `bundle exec jekyll serve`, which sets the
   local address.

Report what you checked and what you could not. A successful build alone does
not show that a page looks right.
