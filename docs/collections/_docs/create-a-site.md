---
title: Create a site
subtitle: Publish a <span class="chulapa">chulapa2</span> site on GitHub Pages from your browser
series:
  - id: tutorials
    order: 1
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Tutorials
    url: /docs#tutorials
---

In this tutorial you create a website with <span class="chulapa">chulapa2</span> and publish
it on GitHub Pages. You work in the browser on github.com, so you need no
software on your computer, only a free [GitHub account](https://github.com/signup).
It takes about 10 minutes.

You start from [<span class="chulapa">chulapa2</span> 101](https://github.com/dieghernan/chulapa2-101),
a template repository with a ready-made blog: sample posts, an About page,
archives, search and a page with every component.

The examples use the GitHub account `ana`. Replace it with your own account
name wherever it appears.

## 1. Create a repository from the template

A repository holds your site's files. Open the
[<span class="chulapa">chulapa2</span> 101 template](https://github.com/dieghernan/chulapa2-101),
select **Use this template > Create a new repository** and fill in:

- **Repository name:** `my-site`.
- **Visibility:** Public.

Select **Create repository**.

**Check:** the repository page lists `_config.yml`, `_posts` and
`index.html`.

Your site is public. Leave out passwords, private photos and anything you
would not share.
{: .callout-warning}

## 2. Turn on GitHub Pages

In the repository, open **Settings > Pages**. Under **Build and deployment**,
set **Source** to **GitHub Actions**.

**Check:** the Source menu shows GitHub Actions.

The template includes a workflow, `.github/workflows/pages.yml`, that tells
GitHub Actions how to build and publish the site. It skipped the commit that
created the repository, while Pages was still off, so your next commit
publishes the site.

## 3. Change the site details

`_config.yml` holds your site's settings. Go back to **Code**, open
`_config.yml` and select the pencil icon to edit it. Change these three
lines under **1. Getting started**:

```yaml
title               :     My first site
description         :     Notes and stories from Madrid
```

```yaml
author:
  name              :     Ana García
```

Keep the indentation: YAML uses it to group settings. Leave the other
settings as they are. Blank settings use the theme defaults, and the
[configuration reference](configuration) describes each one.

Select **Commit changes** and confirm.

The large heading of the home page shows the new `title` and
`description`. To give the home page a heading of its own, add `title` and
`subtitle` at the top of `index.html`.

## 4. Open your site

Open **Actions**. The workflow **Deploy site to Pages** runs for your
commit. Wait until it shows a green check; it takes one or two minutes.

Open the address shown in **Settings > Pages**, such as
`https://ana.github.io/my-site/`.

**Check:** the home page shows "My first site" in the navigation bar and
cards for the five newest sample posts. Follow the pagination below the
cards to see the other four. The footer shows your name.

Every commit to `main` now publishes the site. The workflow passes the
site's path, `/my-site`, to Jekyll, so links and styles work without
setting `url` or `baseurl`.

If the run fails, open it and read the failed step:

- **Run `actions/configure-pages`** fails when Pages does not use GitHub Actions. Repeat
  [step 2](#2-turn-on-github-pages), then select **Re-run all jobs**.
- **Run `bundle exec jekyll build`** reports a YAML error when the
  indentation in `_config.yml` is off. Compare the file with the example,
  commit the fix and wait for the new run.
- **`cannot load such file -- bigdecimal`** can affect older copies of the
  template. See [Install the theme](install#install-as-a-remote-theme) for
  the `Gemfile` entry to add.

## What the template contains

| File or folder | Content |
| --- | --- |
| `_config.yml` | Site settings, the menu and the skin. |
| `index.html` | The home page, with the latest posts. |
| `_posts/` | The blog posts. |
| `_pages/` | About, the archives, search, the 404 page and the component examples. |
| `_includes/custom/`, `assets/css/custom.scss` | Empty files for your own HTML and CSS. |
| `Gemfile`, `.github/workflows/pages.yml` | The software that builds the site, and the workflow that publishes it. |

The template's README explains each file.

## Next steps

You have a published <span class="chulapa">chulapa2</span> site. Continue with
[Add a post, a page and an image](first-post-and-page), or:

- Pick a look in the [skin catalog](../skins) and set it with
  `chulapa-skin` in `_config.yml`.
- Change the menu, author details and more options from the
  [configuration reference](configuration).
