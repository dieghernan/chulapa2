# chulapa2: project instructions

chulapa2 is a Jekyll theme for blogs, portfolios and personal sites, built on
Bootstrap 6. These rules apply to the whole repository. The documentation
site has more in [docs/AGENTS.md](docs/AGENTS.md).

Write code comments, documentation, commit messages, issues and pull
requests in English.

## 1. Principles

- **Bootstrap first.** Use Bootstrap 6 classes, components, utilities, tokens
  and color modes. Write custom CSS or JavaScript only for a concrete need
  that Bootstrap does not cover.
- **Simple to maintain.** Prefer readable code over abstractions and options.
  Every dependency, setting and workaround needs a clear justification.
  Remove unused code.
- **Accessible.** Semantic HTML, keyboard access, visible focus and enough
  contrast in every skin and color mode.
- **Fast.** Load only what a page uses, and keep pages readable without
  JavaScript.
- **Stable for its users.** Do not change a public interface silently. See
  [Public interfaces](#3-public-interfaces).

When requirements are ambiguous, choose what costs less to maintain without
losing essential functionality.

## 2. Technical foundation

- Bootstrap 6, loaded compiled from a CDN. It is an alpha: check classes and
  tokens against the version that the theme loads, not against older
  documentation.
- Jekyll 4.3 or later, built with GitHub Actions. The legacy GitHub Pages
  build is not supported.
- Modern CSS and vanilla JavaScript, within the browsers that Bootstrap 6
  supports. Add a browser workaround only for a documented problem.
- Dart Sass only where a site needs compilation. No jQuery.
- Bootstrap Icons in the layouts. Font Awesome is an option for sites.

For Bootstrap, use its [documentation index](https://getbootstrap.com/llms.txt)
and the skills in `.agents/skills`. Their steps for contributing to Bootstrap
itself do not apply here.

### Repository

| Path | Contents |
| --- | --- |
| `_layouts/`, `_includes/`, `assets/`, `_data/` | The theme, as sites receive it |
| `_config.yml` | Template of the theme's settings for new sites |
| `docs/` | The public site and its documentation |
| `test/` | Fixtures and browser tests, never published or shipped |
| `development/` | Notes for maintainers |
| `skills/` | Skills that sites install, documented in [AI tools](docs/collections/_docs/ai-tools.md). Maintenance notes in [development/skills.md](development/skills.md) |
| `.agents/skills/` | Skills for working on this repository. `.claude/skills/` only points to them |

### Code conventions

- Treat `vendor` folders as read-only and customize in project-owned files.
  The exception is `_includes/vendor/anchor_headings.html`, which carries a
  marked fix from [issue #30](https://github.com/dieghernan/chulapa2/issues/30).
  Reapply it when updating the include.
- Name a project class `.chulapa-<name>`, and add one only when Bootstrap's
  classes and tokens cannot do the job.
- Do not use Bootstrap's `.prose` in the article column. It is a flex column
  and splits inline content into rows.
- Use the `absolute_url` filter for the stylesheets and scripts that layouts
  emit.
- Format the generated HTML in the templates that emit it: two spaces per
  level and deliberate line breaks. Preserve the whitespace inside
  `{{ content }}`, user hooks and preformatted blocks.
- In the generated `<head>`, put each element on its own line, indented and
  without blank lines. After any change to it, inspect the raw HTML and
  compare the titles, canonical URLs, metadata and JSON-LD with the previous
  build.

### The name

Write `<span class="chulapa">chulapa2</span>` where the project's own site
shows its name, so it takes the Chulapa typeface, the project's branding.
Use plain text in metadata, document titles and attribute values. Keep
`site.title` in plain text and the navbar's markup in `navbar.brand.title`.
Keep the `.chulapa` class and the typeface's ligatures in the distributed
CSS.

## 3. Public interfaces

These are the parts that sites depend on:

- Settings in `_config.yml` and front matter keys.
- The names and paths of layouts, assets and documented includes.
- Skin names, `vars` and the Auto Themer's settings.
- Documented CSS classes and Markdown attributes.

When one has to change, keep the old form working if that is cheap. If not,
mark the change as breaking in the changelog and explain how to adapt a site.

Many sites come from [chulapa](https://github.com/dieghernan/chulapa), the
Bootstrap 4 theme that chulapa2 succeeds. Its settings and front matter names
that still work are part of the public interface. The
[migration guide](docs/collections/_docs/migrating-from-chulapa.md) is the only
place that compares both themes; keep it current. chulapa is not a design
reference or a source of code.

## 4. Auto Themer and skins

The Auto Themer generates a theme from one primary color, in the browser,
with Bootstrap tokens, OKLCH and `color-mix()`. Respect explicit color
overrides, and keep the contrast in all components, states and modes.

A skin sets Bootstrap tokens and may restyle components, through the theming
APIs and its own file in `_includes/skins/`. Fix one skin's problem in that
file, not in the shared CSS.

The `author` in `docs/_data/skin_catalog.yml` decides who can change what:

- **Maintainer skins** (`dieghernan`), plus Academia and Universal, which the
  maintainer adapted: edit them without asking. Keep their palette and
  improve contrast through foregrounds and component states.
- **Third-party skins** (Bootswatch and TopHat): add or edit them only with
  the maintainer's approval for that skin. Keep the colors, tokens and
  Bootstrap components as their source defines them. TopHat skins, written
  for Bootstrap 4, may need the adjustments in
  [issue #238](https://github.com/dieghernan/chulapa2/issues/238).
- **chulapa2's compositions**, such as the footer, hero, series navigation,
  author card and other `.chulapa-*` classes: adapt them freely, within their
  own classes, in any skin.

To check a skin:

- Run the browser skin tests at mobile and desktop widths. Text needs a
  contrast of 4.5:1, and control boundaries and focus rings 3:1, in the
  normal, hover, focus and active states of both color modes.
- Keep its primary colors in `test/browser/skin-identity.json`.
- Record what falls short with the component, state and measured ratio. In a
  third-party skin, record the reading of its Bootstrap components instead
  of adjusting them.

The `chulapa-skins` skill has the steps, and
[development/skins.md](development/skins.md) the component checks and the
decisions of each skin.

## 5. Testing

The [test guide](test/README.md) explains the fixtures and commands.

- Cover critical behavior and visual regressions with browser tests.
- Run the tests that a change affects locally. CI runs the full suite in
  Chromium and builds a site with the packaged gem.
- Run the Firefox and WebKit workflow before a release, and after a change
  that depends on the browser.
- When a change affects the look, compare before and after at mobile and
  desktop widths, in both color modes.
- Report only the tests that ran, with their result.

## 6. Documentation

Follow [Diátaxis](https://diataxis.fr/) and [docs/AGENTS.md](docs/AGENTS.md).

- Each page answers a clear user need, concisely. Prefer a working
  demonstration to a long description.
- Keep one source of truth for each feature, and link to it.
- Link to the Bootstrap 6 documentation instead of repeating it.
- Document public interfaces, not internals or hypothetical uses.

[chulapa2-101](https://github.com/dieghernan/chulapa2-101) is the template for
new sites. Keep it in step with the theme: update its `_config.yml` when a
setting is added, renamed or removed, and its `_pages/sink.md` when
`docs/_pages/sink.md` changes. Leave out customizations that a new site does
not need, and explain options in comments. Its images come from
[Lorem Picsum](https://picsum.photos/).

## 7. Changelog

[`CHANGELOG.md`](CHANGELOG.md) tells users of the theme what each release
changes for them.

- Add an entry in the same pull request as the change, under
  `## Unreleased`, in `### Added`, `### Changed`, `### Removed` or
  `### Fixed`. Create a heading only when it has entries.
- Write one entry per change, in one or two sentences that say what the user
  sees or has to do. Link its issue or pull request at the end.
- Start an entry that can break an existing site with `**Breaking:**`, and
  say how to adapt the site.
- Leave out tests, CI, tooling, documentation-only work and fixes to
  something that no release has included.
- Do not edit the section of a published release, except to correct an error.
- Keep each paragraph and list item on one line, also in releases, issues
  and pull requests, where GitHub shows every line break.

## 8. Versions, tags and releases

Versions follow [Semantic Versioning](https://semver.org/). The first stable
release is `v1.0.0`, after its alphas and betas. From then on, fixes raise
the patch number, additions the minor one, and changes that oblige a site to
adapt the major one.

The gem and the tag name the same version in two formats, because RubyGems
does not accept the hyphen:

| Stage | Gem version | Tag and HTML comment |
| --- | --- | --- |
| Development | `1.0.0.alpha2.dev` | No tag; `v1.0.0-alpha.2.dev` in the HTML |
| Prerelease | `1.0.0.alpha2` | `v1.0.0-alpha.2` |
| Stable | `1.0.0` | `v1.0.0` |

Set the version in `chulapa2.gemspec` and `_includes/head.html`; CI checks
that they match. Between releases, `main` carries the next version with the
`.dev` suffix, which is never tagged or published.

To publish a release, once the maintainer confirms it:

1. In a pull request, remove the `.dev` suffix, rename `## Unreleased` to the
   tag and date, such as `## v1.0.0-alpha.2 (2027-01-15)`, and leave an empty
   `## Unreleased` above it. Update the tag in the installation guide and in
   the bug report form.
2. Merge it when CI and the Firefox and WebKit workflow pass.
3. Create the tag on that merge commit, together with its GitHub release.
   Take the notes from the changelog section, and mark alphas, betas and
   release candidates as prereleases.
4. Install the theme from the tag in a clean site, as a remote theme and as
   a gem.
5. Update the tag in the chulapa2-101 README, and the roadmap.
6. Set the next `.dev` version on `main`.

Tag only commits on `main` that passed CI. Never move, reuse or delete a
published tag: fix a bad release with a new version. Only the maintainer
publishes to RubyGems.

## 9. Issues and pull requests

- [Issue #3](https://github.com/dieghernan/chulapa2/issues/3) is the roadmap
  and the only list of pending work. Check off verified work with its pull
  request.
- [Issue #24](https://github.com/dieghernan/chulapa2/issues/24) records
  Bootstrap 6 problems, with the version, how to reproduce them and any local
  workaround.
- [Issue #38](https://github.com/dieghernan/chulapa2/issues/38) lists the
  improvements over chulapa. A problem in chulapa's own code goes in
  [dieghernan/chulapa#235](https://github.com/dieghernan/chulapa/issues/235).

Group related changes in one pull request, and open a separate one for work
with an independent purpose or that is urgent. Explain significant decisions,
known limitations and what was tested. Before merging, read the review
comments as well as the checks.

Label every issue and pull request when it is opened or first triaged, by its
purpose. Add `ai-assisted :robot:` to AI-assisted work. Set an issue's Type
when it is clear: Bug, Feature or Task. Use `Blocked by` for prerequisites,
and link related work in the body.
