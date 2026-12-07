---
title: Create a site
subtitle: Publish a <span class="chulapa">chulapa2</span> site on GitHub Pages from your browser
series:
  - id: tutorials
    order: 1
render_with_liquid: false
---

In this tutorial you create a website with <span class="chulapa">chulapa2</span> and publish
it on GitHub Pages. You work in the browser on github.com, so you need no
software on your computer, only a free [GitHub account](https://github.com/signup).
It takes about 15 minutes.

A starter template that does most of these steps for you is planned. Follow
[its progress](https://github.com/dieghernan/chulapa2/issues/179).
{: .callout-note}

The examples use the GitHub account `ana`. Replace it with your own account
name wherever it appears.

## 1. Create a repository

A repository holds your site's files. Open [New repository](https://github.com/new)
and fill in:

- **Repository name:** `my-site`.
- **Visibility:** Public.
- **Add README:** on, so the repository starts with a file.

Select **Create repository**.

**Check:** the repository page shows `README.md`.

Your site is public. Leave out passwords, private photos and anything you
would not share.
{: .callout-warning}

## 2. Turn on GitHub Pages

In the repository, open **Settings > Pages**. Under **Build and deployment**,
set **Source** to **GitHub Actions**.

**Check:** the Source menu shows GitHub Actions.

## 3. Add the `Gemfile`

The `Gemfile` lists the software that builds your site: Jekyll, the plugin
that loads remote themes, and the sitemap plugin.

Go back to **Code** and select **Add file > Create new file**. Name the file
`Gemfile` and paste:

```ruby
source "https://rubygems.org"

gem "jekyll", "~> 4.4"

group :jekyll_plugins do
  gem "jekyll-remote-theme"
  gem "jekyll-sitemap"
end
```

Select **Commit changes** and confirm.

## 4. Add the configuration

`_config.yml` holds your site's settings. Create a new file named
`_config.yml` and paste:

```yaml
title: My first site
description: Notes and stories from Madrid
url: https://ana.github.io
remote_theme: dieghernan/chulapa2
author:
  name: Ana García

plugins:
  - jekyll-remote-theme
  - jekyll-sitemap

defaults:
  - scope:
      path: ""
    values:
      layout: default
```

Change `url` to your own account and `name` to your name. Keep the
indentation: YAML uses it to group settings.

- `remote_theme` loads <span class="chulapa">chulapa2</span> from GitHub.
- `defaults` gives every page the `default` layout, with the theme's
  navigation bar, header and footer.

Commit the file.

## 5. Add the home page

Create a file named `index.md` and paste:

```markdown
---
title: My first site
subtitle: Notes and stories from Madrid
header_type: hero
---

Welcome to my website. I write about the places I visit.
```

The lines between the two `---` are the page's front matter. `header_type:
hero` shows the title and subtitle in a large header.

Commit the file.

## 6. Add the publishing workflow

A workflow tells GitHub Actions how to build and publish the site. Create a
file named `.github/workflows/pages.yml`. Typing the slashes creates the
folders. Paste:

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

Commit the file. Every commit to `main` now publishes the site. The
workflow passes the site's path, `/my-site`, to Jekyll, so links and styles
work without setting `baseurl`.

## 7. Open your site

Open **Actions**. The workflow **Deploy site to Pages** runs for your last
commit. Wait until it shows a green check; it takes one or two minutes.

Open the address shown in **Settings > Pages**, such as
`https://ana.github.io/my-site/`.

**Check:** the page shows "My first site" in a large header, your subtitle
and the welcome sentence.

If the run fails, open it and read the failed step:

- **Setup Pages** fails when Pages does not use GitHub Actions. Repeat
  [step 2](#2-turn-on-github-pages), then select **Re-run all jobs**.
- **Run `bundle exec jekyll build`** reports a YAML error when the
  indentation in `_config.yml` or the front matter is off. Compare the file
  with the example, commit the fix and wait for the new run.

## Next steps

You have a published <span class="chulapa">chulapa2</span> site. Continue with
[Add a post, a page and an image](first-post-and-page), or:

- Pick a look in the [skin catalog](../skins) and set it with
  `chulapa-skin` in `_config.yml`.
- Add menu links, author details and more options from the
  [configuration reference](configuration).
- Moving an existing chulapa site? Follow
  [Migrate from chulapa](migrating-from-chulapa).
