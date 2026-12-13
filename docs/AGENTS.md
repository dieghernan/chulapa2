# Instructions for AI and coding agents: documentation

These rules apply to the documentation site in `docs/`. The project rules in
the root [AGENTS.md](../AGENTS.md) also apply.

## Write for new users first

Most readers have never used chulapa, and many know little about Jekyll,
GitHub or websites. Write for them first, and keep precise answers for
experienced readers in the reference.

- Start each guide with a useful task and the simplest supported path. State
  the prerequisites, the file to edit, what to change and how to check the
  result.
- Explain unfamiliar terms on first use. Describe what the reader sees, not
  how the theme implements it, unless the implementation helps them
  configure, troubleshoot or extend their site.
- Give small, complete examples and name the destination file. Say whether
  to replace existing values or add a section, and keep unrelated settings.
  Use valid code without placeholder ellipses.
- Review each guide as a novice: can a reader follow it without guessing
  the next step, and tell required steps from optional ones?

## Keep chulapa in the migration guide

Tutorials, how-to guides, reference and explanation describe
<span class="chulapa">chulapa2</span> as it is. Comparisons with chulapa,
legacy aliases, renamed keys and retired options belong only in
`_docs/migrating-from-chulapa.md`. Other pages link to it at most once.

The site's own sources follow the same rule. `_config.yml`, front matter,
examples and demos use the <span class="chulapa">chulapa2</span> names, such
as `google_fonts`, `header_image`, `social_image` and the CSS tokens in
`vars`, never the legacy aliases that the migration guide lists.

## Place each page in Diátaxis

Every page in `_docs/` joins one series, which is its Diátaxis section:
`tutorials`, `how-to`, `reference` or `explanation`, with a unique `order`.
The `/docs` index and the series panels list the pages from that
membership. Keep one source of truth for each fact and link to it instead
of repeating it. Link to the Bootstrap 6 documentation instead of
reproducing it.

Pages that show Liquid examples set `render_with_liquid: false`.

## Format the theme names

In rendered text, write `<span class="chulapa">chulapa2</span>` and
`<span class="chulapa">chulapa</span>` so both names take the Chulapa
typeface. This covers prose, headings, table cells and front matter that
renders as HTML, such as `title` and `subtitle`. The theme strips the
HTML from titles for the browser tab, metadata and feeds.

Keep other metadata, such as `description` and `social_title`, accessible
names and alternative text in plain text. Do not add spans inside code,
URLs, file paths or identifiers such as `chulapa-skin` or `.chulapa-navbar`.

## Use callouts sparingly

Use prose for routine steps. Use `{: .callout-note}` for a useful
clarification and `{: .callout-warning}` for a mistake that can break the
build, publish a secret or lose content. Put the attribute line right
after the paragraph, and keep each callout short. Do not add callouts for
emphasis.

## Keep llms.txt aligned with the docs

`llms.txt` and `llms-full.txt` list the pages from their series, so a new
page in a section appears without editing them. When you add a page
outside `_docs/` that helps readers use the theme, consider an entry in the
"Optional" section of `llms.txt`. State in the task summary whether either
file needed a change.

## Internal links

- In `_demo/`, `_pages/` and `_drafts/`, link to another page with
  Jekyll's `{% link %}` tag and the page's source path, such as
  `{% link _docs/front-matter.md %}#header`. The build fails when the file
  is missing, but anchors are not checked.
- `_docs/` pages set `render_with_liquid: false`, so they link with
  relative URLs such as `../demo/01-plain-page`. `_plugins/docs-markdown.rb`
  makes them absolute in `llms-full.txt`.
- Keep `relative_url` for images and other assets, `absolute_url` in
  `llms.txt`, and URLs in `_pages/sink.md`, which chulapa2-101 copies
  without the docs.

## Check before finishing

- Build the site with `npm run build` and check that every internal link
  and anchor resolves.
- Before renaming or removing a heading, search the docs, README, skills
  and agents for links to its anchor and update them. The
  `chulapa-migration` skill reads the migration guide and the references.
- Verify each documented behavior against the theme's source or a built
  site. Do not document hypothetical or unsupported options.
