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

The published documentation follows `main`:

- <https://dieghernan.github.io/chulapa2/llms.txt> is the index. Open only the
  pages that the task needs.
- <https://dieghernan.github.io/chulapa2/llms-full.txt> has the full text.
  Download it and search for the page instead of reading it whole.

If the site pins a tag or commit, those files can describe a newer theme. Read
the sources at that revision instead, in
`https://raw.githubusercontent.com/dieghernan/chulapa2/<tag or commit>/docs/collections/_docs/`.
The names below are the source files. Without `.md`, they are the published
pages, such as `https://dieghernan.github.io/chulapa2/docs/configuration`.

| Task | File |
| --- | --- |
| Settings in `_config.yml`, and the theme's own texts, changed in `_data/locales/` | `configuration.md` |
| Layouts, headers, tables of contents, citations, full-page apps | `front-matter.md` |
| Callouts, galleries, diagrams, math, copy buttons | `rich-content.md` |
| Includes and their parameters | `includes.md` |
| Skins, colors, fonts and tokens | `theming.md` |
| Menu, logo and footer | `navbar-and-footer.md` |
| Own CSS, HTML and scripts | `custom-css-and-html.md` |
| Image sizes and lighter copies | `optimize-images.md` |
| Metadata, feeds and structured data | `seo-and-feeds.md` |

For working markup, read the source of the
[components page](https://dieghernan.github.io/chulapa2/sink), in
`docs/_pages/sink.md` of the same repository, and of the
[demos](https://dieghernan.github.io/chulapa2/demo), in
`docs/collections/_demo/`. The published pages follow `main`, so a site with a
pinned version may differ.

For Bootstrap, use its [documentation index](https://getbootstrap.com/llms.txt).
The markup is in [one large file](https://getbootstrap.com/llms-full.txt):
download it and search for the component instead of reading it whole.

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
| `btn-primary`, `btn-outline-primary` | `btn-solid theme-primary`, `btn-outline theme-primary` |
| `mr-2`, `ml-auto` | `me-2`, `ms-auto` |
| `d-md-flex`, `col-md-6` | `md:d-flex`, `md:col-6` |
| `text-muted` | `fg-3`, or `fg-2` for more contrast |
| `modal`, `offcanvas`, `dropdown-menu` | `dialog`, `drawer`, `menu` |

Check any class you are not sure of in the Bootstrap stylesheet that a built
page links in its `<head>`. Colons are escaped there, so look for
`md\:col-4`.

**Older breakpoints.** Bootstrap 6 uses 576, 768, 1024, 1280 and 1536px, not
992 and 1200px.

**Handmade versions of theme components.** The theme has callouts,
citations, series panels, copy buttons, galleries with a full-screen viewer,
and document lists.

**Repeated IDs.** Every Markdown heading gets an ID from its text, so a dialog
with `id="data-credits"` clashes with a "Data credits" heading, and its button
stops working. In the content, name a dialog with `aria-label`: a title with an
ID gets a heading permalink.

**Broad CSS rules.** Rules outside a cascade layer win over Bootstrap's
utilities. Scope them to the site's content, and do not override the theme's
responsive behavior. Use theme tokens instead of fixed colors, so both color
modes work.

**Assets that no page needs.** Set `fa_version` only if a page shows a Font
Awesome icon, because Bootstrap Icons covers the rest. Load only the fonts in
use.

**Options out of habit.** A side table of contents helps on a long page with
several sections, not on a short one. Decide each option for its page, and do
not add a second color mode unless the user asks.

## Verify

Build the site with `bundle exec jekyll build` into a temporary folder, and
restart a running server after changing `_config.yml`. If the site has its own
tests, run them too: its workflows show how. Then:

1. Look for build warnings, such as a missing layout.
2. List the classes that no stylesheet defines. Run
   [`scripts/undefined_classes.rb`](scripts/undefined_classes.rb), from this
   skill's folder:

   ```sh
   ruby scripts/undefined_classes.rb <build folder>
   ```

   The script needs only Ruby and network access for the CDN stylesheets. If
   you read this skill from its URL, ask the user to install it, or report
   this check as not run.

   Its results are leads, not errors: some classes only identify an element,
   such as `card-text`. It does not see classes that JavaScript adds, nor
   classes that exist but are misused.
3. Open the changed pages at mobile and desktop widths. Check both color modes
   if `_config.yml` sets `use-dual-mode` or `chulapa-skin-dark`. Check the
   keyboard focus, the alternative text of images, repeated IDs and the
   browser console. Text needs a contrast of 4.5:1, also over a header photo,
   and large text and control boundaries 3:1. Stylesheets use
   absolute URLs, so preview with `bundle exec jekyll serve`, which sets the
   local address.

Report what you checked and what you could not. A successful build alone does
not show that a page looks right.

## Review a site

When the user asks for a review, change nothing until they approve it. Run the
checks above on one page of each type, and look for what they miss:

- **Heavy downloads.** Compare the size of each image file with the size at
  which the page shows it. A lighter copy can link to the original, as
  `optimize-images.md` explains. For one or two simple formulas, use MathML
  instead of MathJax, as in `rich-content.md`.
- **Files published by accident.** List the files of the build, not only the
  configured excludes. `skills-lock.json`, which `npx skills add` creates, and
  images for GitHub's settings are common. Add them to `exclude` in
  `_config.yml` instead of deleting them, and keep what other sites link to.
- **Unused code.** For an include, style or option that seems unused, search
  the whole repository, then build the site with and without it. Only dates
  and random lists should change.
- **Traces of an earlier skin.** Look for its colors in the site's CSS and
  scripts, `theme-color` and the web app manifest, and for an `autothemer`
  that changes nothing visible in the current skin.
- **Third-party widgets.** Check the contrast of what they draw, such as the
  credits of a map. The theme does not style them.

Report each finding with its measurement and the change you propose. Say also
what you would leave as it is, and why.
