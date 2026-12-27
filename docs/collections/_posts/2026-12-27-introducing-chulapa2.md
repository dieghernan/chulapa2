---
title: >-
  Introducing <span class="chulapa">chulapa2</span>
subtitle: '<span class="chulapa">chulapa</span>, rebuilt from scratch on Bootstrap 6, with a lot of help from AI'
excerpt: >-
  I was planning to migrate <span class="chulapa">chulapa</span> to Bootstrap 5
  when the first alpha of Bootstrap 6 came out. I ended up skipping a version
  and writing a new Jekyll theme. Well, I wrote very little code and a lot of
  prompts.
header_type: post
header_image: https://images.unsplash.com/photo-1656929345361-d2d18ee1da26?auto=compress&fm=webp&fit=crop&w=1200&h=630&q=80
header_image_alt: White shutters and wrought iron balconies on a red facade in Madrid
social_image: https://images.unsplash.com/photo-1656929345361-d2d18ee1da26?auto=compress&fm=webp&fit=crop&w=1200&h=630&q=80
social_image_alt: White shutters and wrought iron balconies on a red facade in Madrid
social_image_width: 1200
social_image_height: 630
social_image_type: image/webp
tags:
  - releases
  - jekyll
  - bootstrap
  - ai
show_date: true
show_tags: true
show_sociallinks: true
include_on_feed: true
---

The [first alpha](https://github.com/dieghernan/chulapa2/releases/tag/v0.1.0-alpha.1)
of <span class="chulapa">chulapa2</span>, my new Jekyll theme for blogs,
portfolios and personal sites, is out.

If you have been following
[my blog](https://dieghernan.github.io/), you have already seen it in
action. It now runs on <span class="chulapa">chulapa2</span>.

## Why a new theme?

I started developing <span class="chulapa">chulapa</span> in 2020 with
Bootstrap 4. Six years later I was still dragging along jQuery, LibSass and
quite a bit of technical debt of my own.

My plan was to migrate the theme to Bootstrap 5. Then the first alpha of
Bootstrap 6 came out. Since I had to go through all the layouts, includes
and skins anyway, why do it twice?

So I skipped Bootstrap 5 and started
<span class="chulapa">chulapa2</span> from scratch. I wanted to be able to
use my own `_config.yml` and my posts with as few changes as possible.
I also wanted to see how far I could get with AI coding agents.

I will continue to maintain <span class="chulapa">chulapa</span> with bug
fixes and security updates.

## Three decisions with a cost

**Building on an alpha.** I will have to keep up with changes in Bootstrap 6
until the stable release. One of the things I liked about it was that I
could change colors, fonts and spacing with CSS custom properties. I can now
load the compiled CSS from a CDN and write a skin without having to compile
Bootstrap. See [Architecture on Bootstrap 6]({{ '/docs/architecture' | relative_url }}).

**Computing colors in the browser.** The Auto Themer used to generate the
palette with Sass when Jekyll built the site. Now I can change the primary
color in the browser's developer tools and see how the rest of the palette
changes in both light and dark modes. This requires a recent browser that
supports relative colors in OKLCH and `color-mix()`. I explain the details
in [How the Auto Themer works]({{ '/docs/how-the-auto-themer-works' | relative_url }}).

**Publishing with GitHub Actions.** One of the things I liked most about
GitHub Pages was how easy it was to publish a Jekyll site. However, the
default build still uses Jekyll 3 and a fixed set of plugins.
<span class="chulapa">chulapa2</span> requires Jekyll 4.3 or later, so you
need to add a [workflow]({{ '/docs/install#publish' | relative_url }})
to your repository if you publish on GitHub Pages.

## What stays

- The <span class="chulapa">Chulapa</span> typeface and the familiar headers,
  cards, navbar and footer.
- The names of the skins. If you use a Bootswatch skin, you may notice some
  differences since these skins now follow Bootswatch for Bootstrap 6.
- Most of the settings in `_config.yml` and the front matter. You can still
  use the old names for many of the settings I renamed.

If you are migrating a site, check the
[migration guide]({{ '/docs/migrating-from-chulapa' | relative_url }})
before you switch themes. I included what I learned when I migrated my
blog. Check, for instance, the Bootstrap 4 classes in your posts.

## What's new

- **Bootstrap 6** loads from a CDN. You can use the theme without jQuery
  or a Sass build of Bootstrap.
- **The [Auto Themer]({{ '/docs/auto-themer' | relative_url }})** generates
  light and dark palettes from a single color.
- You can [add a switch to the navbar]({{ '/docs/choose-a-skin' | relative_url }})
  to choose between **light, dark and system modes** in any skin.
- **[57 skins]({{ '/skins' | relative_url }})**, 13 of them new. You can
  preview each of them in light and dark modes.
- **English, Spanish, French, German and Italian** are available out of the
  box. Labels, buttons, search messages and dates follow the language of each
  page. You can add your own translations in `_data/locales`.
- **Search** opens from the navbar or with <kbd>Ctrl</kbd>+<kbd>K</kbd>
  (<kbd>⌘</kbd>+<kbd>K</kbd> on a Mac). Both MiniSearch and Fuse.js run
  in your browser.
- **New [documentation]({{ '/docs' | relative_url }})** includes tutorials,
  how-to guides, reference and explanation. I also added
  [`llms.txt`]({{ '/llms.txt' | relative_url }}) and a skill to migrate
  an existing site.

## Built with AI

I wrote very little code myself. I did write a lot of prompts!

This is my first project developed almost entirely with AI coding agents.
I used **Claude** and **Codex** most of the time and **GitHub Copilot** and
**Grok** occasionally.

I made the first commit on November 26, 2026. By the time I released the
first alpha on December 23, the repository had 476 commits.

### How did it work?

Take the skins, for instance. Migrating a skin also meant deciding
what it should look like in dark mode. And what do you do if a link is
perfectly readable until you hover over it? Do you change the color of the
link, the background or both?

I spent quite a bit of time looking at the same pages over and over again,
switching skins and color modes. And, of course, writing more prompts.

As I went along I started writing down the decisions I had made. Otherwise
I would have had to explain the same thing all over again the next time I
opened a session. This is what I ended up using.

- [`AGENTS.md`](https://github.com/dieghernan/chulapa2/blob/main/AGENTS.md)
  has the general instructions I give the agents.
- I keep track of what I want to do and what I have already done in
  [issue #3](https://github.com/dieghernan/chulapa2/issues/3).
- I use [skills](https://github.com/dieghernan/chulapa2/tree/main/.agents/skills)
  for tasks I need to repeat, such as adapting a skin.
- The [browser tests](https://github.com/dieghernan/chulapa2/tree/main/test/browser)
  check, among other things, the contrast of each skin in light and dark
  modes.

Claude Code reviews pull requests via GitHub Actions and I decide when to
merge them.

And the link? For my own skins I can change its color. For a Bootswatch
skin I keep the original colors and document the contrast issue. I wrote
that down too, in my [notes on the skins](https://github.com/dieghernan/chulapa2/blob/main/development/skins.md).

## Try it

Both <span class="chulapa">chulapa2</span> and Bootstrap 6 are in alpha.
Settings and styles may change, so I suggest you
[pin a version]({{ '/docs/install#pin-a-version' | relative_url }})
if you use it on your site.

- [Create a site]({{ '/docs/create-a-site' | relative_url }}) from your browser in about 10 minutes.
- [Install the theme]({{ '/docs/install' | relative_url }}) on an existing Jekyll site.
- [Migrate a <span class="chulapa">chulapa</span> site]({{ '/docs/migrating-from-chulapa' | relative_url }})
  or use the [migration skill]({{ '/docs/ai-tools#install-the-agent-skills' | relative_url }}).

I would particularly like to hear from you if you use Firefox or Safari.
If you find a bug, please
[open an issue](https://github.com/dieghernan/chulapa2/issues/new/choose).

{% include photo-credit.html id="introducing-chulapa2" %}
