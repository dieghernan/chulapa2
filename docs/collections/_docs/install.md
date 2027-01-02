---
title: Install the theme
subtitle: Add <span class="chulapa">chulapa2</span> to an existing Jekyll site as a remote theme or a gem
series:
  - id: how-to
    order: 1
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

Use this guide when you already have a Jekyll site and build it with Bundler.
For a first site, follow [Create a site](create-a-site), which starts from
the [<span class="chulapa">chulapa2</span> 101 template](https://github.com/dieghernan/chulapa2-101).

<span class="chulapa">chulapa2</span> needs Jekyll 4.3 or later, so it does not
build in GitHub Pages' legacy environment. Publish with GitHub Actions or
another host that runs `bundle exec jekyll build`.

## Choose a method

| Method | Use it when | Theme files come from |
| --- | --- | --- |
| Remote theme | You publish with GitHub Actions and want the simplest setup. | GitHub, downloaded at each build. |
| Theme gem | You want Bundler to lock the theme version with your other gems. | GitHub, through Bundler's `git` source. |

RubyGems has only the first alpha of <span class="chulapa">chulapa2</span>, and later fixes
may not reach it before the stable release. Until then, both methods read
the repository on GitHub and follow its `main` branch unless you
[pin a version](#pin-a-version).
{: .callout-note}

## Install as a remote theme

1. Add the remote theme plugin to the `jekyll_plugins` group in your
   `Gemfile`. Add `bigdecimal` as a top-level dependency for Ruby 3.4
   with Jekyll 4.4.1:

   ```ruby
   gem "bigdecimal"

   group :jekyll_plugins do
     gem "jekyll-remote-theme"
     gem "jekyll-sitemap"
   end
   ```

   `jekyll-sitemap` is optional. It writes the sitemap that the 404 page uses
   to suggest the closest page. Keep your other gems and remove the gem of
   the theme you are replacing.

2. In `_config.yml`, remove any `theme` entry, then set the remote theme
   and enable the plugins in your existing `plugins` list:

   ```yaml
   remote_theme: dieghernan/chulapa2
   plugins:
     - jekyll-remote-theme
     - jekyll-sitemap
   ```

3. Give your pages the theme's `default` layout, unless they name another:

   ```yaml
   defaults:
     - scope:
         path: ""
       values:
         layout: default
   ```

   Add this entry to an existing `defaults` list instead of starting a new
   one.

## Install as a gem

1. Add the theme to your `Gemfile` from its GitHub repository:

   ```ruby
   gem "chulapa2", git: "https://github.com/dieghernan/chulapa2"

   group :jekyll_plugins do
     gem "jekyll-sitemap"
   end
   ```

2. In `_config.yml`, remove any `remote_theme` entry and the
   `jekyll-remote-theme` plugin, then set the theme:

   ```yaml
   theme: chulapa2
   plugins:
     - jekyll-sitemap
   ```

3. Add the `default` layout to `defaults`, as in
   [step 3 of the remote theme](#install-as-a-remote-theme).

Commit `Gemfile.lock`: it records the theme's exact commit, so every build
uses the same version.

## Preview the site

From the folder with your `Gemfile`, run:

```sh
bundle install
bundle exec jekyll serve
```

Open the address that Jekyll prints, usually <http://localhost:4000>. Check
the home page and a post or page. Restart the server after changing
`_config.yml`.

Layouts, includes and assets in your site replace the theme's files of the
same name. If a page keeps an old design, look for copies left from a
previous theme. See
[Avoid copying theme files](custom-css-and-html#avoid-copying-theme-files).
{: .callout-warning}

## Publish

In **Settings > Pages**, set the source to **GitHub Actions**. Then add
this workflow as `.github/workflows/pages.yml`:

```yaml
name: Deploy site to Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: ruby/setup-ruby@v1
        with:
          ruby-version: "3.4"
          bundler-cache: true
      - id: pages
        uses: actions/configure-pages@v6
      - run: bundle exec jekyll build --baseurl "${{ steps.pages.outputs.base_path }}"
        env:
          JEKYLL_ENV: production
      - uses: actions/upload-pages-artifact@v5

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

It builds with your `Gemfile` and passes the repository path as `baseurl`.
With [jekyll-github-metadata](configuration#plugins), also pass your
repository to the build step, so the plugin can read it:

```yaml
        env:
          JEKYLL_ENV: production
          PAGES_REPO_NWO: ${{ github.repository }}
          JEKYLL_GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

The [<span class="chulapa">chulapa2</span> 101 template](https://github.com/dieghernan/chulapa2-101)
uses this workflow. On other hosts, keep your deployment and set `url` and
`baseurl` in `_config.yml`.

## Fix a site without styles

If the published pages show plain, unstyled text, the browser cannot load the
stylesheet, usually because its address is wrong:

1. In **Settings > Pages**, check that **Source** is **GitHub Actions**.
2. Check the address in `_config.yml`. For a site at
   `https://ana.github.io/my-site/`, use:

   ```yaml
   url: "https://ana.github.io"
   baseurl: "/my-site"
   ```

   For a site at the root, such as `https://ana.github.io/`, leave `baseurl`
   empty. The workflow above passes the right `baseurl` by itself, but not
   `url`: write it with `https` and without the repository name. With your
   own domain, `url` is that domain, such as `https://www.example.com`.
3. Commit the change, wait for the workflow to finish and reload the page
   without the browser's cache, with Ctrl+Shift+R or Cmd+Shift+R.

**Check:** `/assets/css/main.css`, added to your site's address, opens the
stylesheet instead of an error page.

## Pin a version

<span class="chulapa">chulapa2</span> is in alpha, so an update can change
settings or styles. Pin a release to choose when your site changes. The
[releases page](https://github.com/dieghernan/chulapa2/releases) lists the
tags and what each one changes.

- **Remote theme:** append `@` and the tag in `_config.yml`:

  ```yaml
  remote_theme: dieghernan/chulapa2@v1.0.0-alpha.2
  ```

- **Gem:** set the tag in your `Gemfile`, then run `bundle install`:

  ```ruby
  gem "chulapa2", git: "https://github.com/dieghernan/chulapa2", tag: "v1.0.0-alpha.2"
  ```

A commit works in place of a tag, with `ref:` instead of `tag:` in the
`Gemfile`.

## Update the theme

- **Remote theme:** without a pinned version, each build takes the latest
  `main`. With one, change the tag.
- **Gem:** without a tag, run `bundle update chulapa2`. With one, change it
  and run `bundle install`. Commit the new `Gemfile.lock`.

To see which release built a page, open its HTML source and find the
comment that starts with `chulapa2 Jekyll Theme` near the top of `<head>`.
It names the release, not the commit.
