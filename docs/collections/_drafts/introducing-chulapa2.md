---
title: >-
  Introducing <span class="chulapa">chulapa2</span>
subtitle: '<span class="chulapa">chulapa</span>, rebuilt from scratch on Bootstrap 6, with a lot of help from AI'
excerpt: >-
  <span class="chulapa">chulapa2</span> is a new Jekyll theme that keeps the
  look and the configuration of <span class="chulapa">chulapa</span> and
  rebuilds everything underneath on Bootstrap 6. Here's why, what changes and
  how it was made with AI coding agents.
header_type: post
header_image: /assets/img/blog/introducing-chulapa2.jpg
header_image_alt: ""
social_image: /assets/img/blog/introducing-chulapa2.jpg
social_image_alt: >-
  Black and white photo of the Tío Pepe sign above the Puerta del Sol in
  Madrid
social_image_width: 1200
social_image_height: 630
social_image_type: image/jpeg
tags:
  - news
  - jekyll
  - ai
show_date: true
show_tags: true
show_sociallinks: true
include_on_feed: true
---

<span class="chulapa">chulapa2</span> is a Jekyll theme for blogs, portfolios
and personal sites. If you know <span class="chulapa">chulapa</span>, it will
look familiar: the same typeface, the skins you know, nearly the same
`_config.yml`. Under the surface, almost nothing is the same. The
[second alpha](https://github.com/dieghernan/chulapa2/releases/tag/v1.0.0-alpha.2)
is out, and this post explains why I rebuilt the theme instead of upgrading
it, what you get, and how I built it with AI coding agents.

## Why a new theme

<span class="chulapa">chulapa</span> started in 2020 on Bootstrap 4. Six years
later it still depended on jQuery, LibSass and the legacy GitHub Pages build.
The more I developed it, the more I ran into the limits of the framework and
the technical debt I had piled up.

For a while I thought about moving it to Bootstrap 5. Then, this autumn,
just as I was about to start, the first alpha of Bootstrap 6 came out. The
effort would be big either way, so I decided to skip a version and to do it
with the new tools available: AI coding agents.

Upgrading piece by piece would have kept the debt. So I started a new project
with one rule: **<span class="chulapa">chulapa</span> is the reference for what to build, not how to build
it.** Keep the identity, rebuild the implementation, reduce the maintenance.

<span class="chulapa">chulapa</span> is not going away. It stays in maintenance
mode, with bug fixes and security updates.

## Three decisions with a cost

Some choices were easy. These three were not, because each one gives
something up.

**Building on an alpha.** Bootstrap 6 can still change its classes and
tokens before the stable release, and I will have to follow those changes.
Bootstrap 5 would have been safer today, but it would have meant a second
migration in a year or two. Bootstrap 6 also does natively what
<span class="chulapa">chulapa</span> needed Sass for: colors, fonts and
spacing are CSS custom properties. So the theme loads Bootstrap already
compiled from a CDN, and a skin is a list of values instead of a rebuild of
the framework. [Architecture on Bootstrap 6]({{ '/docs/architecture' | relative_url }})
explains the rest.

**Colors computed by the browser.** <span class="chulapa">chulapa</span>'s
Auto Themer computed the palette in Sass when the site was built. The new
one writes rules, with OKLCH relative colors and `color-mix()`, and the
browser evaluates them. That ties the theme to recent browsers, the same
ones Bootstrap 6 supports. In return, the palette stays live: changing one
color updates every derived color, in light and dark, without rebuilding
the site. [How the Auto Themer works]({{ '/docs/how-the-auto-themer-works' | relative_url }})
goes into the details.

**Leaving the classic GitHub Pages build.** It is the easiest way to
publish a Jekyll site, and many <span class="chulapa">chulapa</span> sites
use it. But it runs Jekyll 3 with a fixed set of plugins, and staying there
meant keeping LibSass and old dependencies. <span class="chulapa">chulapa2</span>
needs Jekyll 4.3, so sites publish with a GitHub Actions workflow. One more
file in the repository is the price of a current toolchain.

## What stays

- The <span class="chulapa">Chulapa</span> typeface and the look of headers, cards, navigation and footer.
- The skins, under their original names. Those from Bootswatch now follow its
  Bootstrap 6 version, so some of their details change.
- Nearly all of `_config.yml` and the front matter. Renamed keys keep working
  through their old names.

A <span class="chulapa">chulapa</span> site moves by changing the theme
reference and building with GitHub Actions. The
[migration guide]({{ '/docs/migrating-from-chulapa' | relative_url }}) lists
everything else, such as Bootstrap 4 classes in your own pages. I have
already moved [my own blog](https://dieghernan.github.io/), and what I
tripped over there is now in the guide.

## What's new

- **Bootstrap 6**, loaded from a CDN, with no jQuery and no Sass build of the
  framework.
- **An Auto Themer that runs in the browser.** Give it one color and it derives
  the whole palette with OKLCH, in light and dark.
- **Light, dark and system modes** with a selector in the navbar, for every
  skin.
- **57 skins**, 13 of them new. Browser tests measure their contrast in both
  modes, and the documentation lists the combinations that fall short.
- **An interface in your language.** Labels, buttons, search messages and
  dates follow each page's language: English, Spanish, French, German or
  Italian out of the box. A site changes any string, or adds a language, in
  `_data/locales`.
- **Search from every page**, in a dialog that opens from the navbar or with
  <kbd>Ctrl</kbd> + <kbd>K</kbd>. MiniSearch and Fuse.js need no external
  service.
- **New documentation**, organized as tutorials, how-to guides, reference and
  explanation, with an `llms.txt` and an agent skill to migrate a site.

## Built with AI

<span class="chulapa">chulapa2</span> is the first project I have built mostly
with AI coding agents. The first commit is from 26 November 2026. The alpha came
out less than a month later, after more than 450 commits and 200 pull
requests.

- **Claude Code** wrote most of the code, documentation and tests, and
  reviews every pull request from GitHub Actions.
- **OpenAI Codex** and **ChatGPT** worked on code changes too, and helped me
  think through decisions.
- **GitHub Copilot** contributed fixes, and Copilot Autofix a security fix.

### How the process worked

The agents did not work on their own. A few things kept them on track:

- **Written rules.** An `AGENTS.md` at the root states the vision, the
  technical choices and the rules for every agent, such as "use Bootstrap
  first" and "do not copy <span class="chulapa">chulapa</span>'s code".
- **A public roadmap.** [Issue #3](https://github.com/dieghernan/chulapa2/issues/3)
  lists every phase and task, and each pull request updates it.
- **Skills.** Bootstrap's official agent skills explain Bootstrap 6, which is
  newer than the models' training data. Project skills and agents cover
  recurring tasks, such as migrating a skin.
- **Tests as the referee.** Browser tests check layouts, color modes and the
  contrast of every skin, so a change that breaks something shows up in CI.
- **A human decision.** Agents review the pull requests, but none is merged
  until I say so. Those made with AI carry the `ai-assisted` label.

What surprised me most is that it was not as straightforward as I
expected. Even with a lot of AI power behind it, I had to make many
decisions myself: what to keep, what to drop, which trade-off to accept. I
also checked the result visually again and again, comparing pages with
<span class="chulapa">chulapa</span> in both color modes, and kept notes so
that the next session started from what the last one had learned. The agents
write fast, but the direction is still a human job.

## Try it

<span class="chulapa">chulapa2</span> is a preview: it is built on the Bootstrap 6
alpha, so settings and styles can still change. If you depend on your site,
[pin a version]({{ '/docs/install#pin-a-version' | relative_url }}). To try it:

- [Create a site]({{ '/docs/create-a-site' | relative_url }}) from your browser in about 10 minutes.
- [Install it]({{ '/docs/install' | relative_url }}) on an existing Jekyll site.
- [Migrate a <span class="chulapa">chulapa</span> site]({{ '/docs/migrating-from-chulapa' | relative_url }}), or let a coding agent
  do it with the [migration skill]({{ '/docs/ai-tools' | relative_url }}).

I have tested it mostly in Chromium, so reports from Firefox and Safari are
especially welcome. Tell me what you find in the
[issues](https://github.com/dieghernan/chulapa2/issues/new/choose), and follow
the progress in the [roadmap](https://github.com/dieghernan/chulapa2/issues/3).

{% include photo-credit.html id="introducing-chulapa2" %}
