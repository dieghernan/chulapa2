---
title: Add site search
subtitle: Let visitors search your posts and pages without an external service
series:
  - id: how-to
    order: 6
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

<span class="chulapa">chulapa2</span> builds a search index of your site and
searches it in the browser with [MiniSearch](https://lucaong.github.io/minisearch/)
or [Fuse.js](https://www.fusejs.io/). You need no account, key or plugin.

## Turn on search

1. In `_config.yml`, choose a provider:

   ```yaml
   search:
     provider: minisearch
   ```

   Use `fusejs` for Fuse.js. MiniSearch is the recommended choice.

2. Create `search.md` next to `_config.yml`:

   ```markdown
   ---
   title: Search
   layout: search
   permalink: /search
   ---
   ```

   The `search` layout draws the search box and the results. The theme does
   not create this page for you, and without it the search links lead to a
   404.

Restart `jekyll serve` or publish the change.

## What visitors get

- A search icon in the navbar opens a search dialog. **Ctrl+K** or **⌘+K**
  opens it too. Without JavaScript, the icon links to the search page.
- The search page reads the query from its address, so a search such as
  `/search?q=madrid` can be linked and shared.
- Results need every word, find words as they are typed, tolerate typos
  and ignore accents: `cafe` finds "Café".
- Opening search shows up to four suggestions. The browser downloads the
  full index and the search library when the query reaches two characters.

## Choose what is searchable

The index holds each page's title, subtitle, excerpt, tags, categories and
its first 30 words. Index more of the text with `search.maxwords`:

```yaml
search:
  provider: minisearch
  maxwords: 100
```

A larger index takes longer to download. Leave a page out with
`include_on_search: false` in its front matter. Pages without a `title`
are always left out.

## Use another address

To keep the search page at another path, set `search.landing_page` and use
the same value as the page's `permalink`:

```yaml
search:
  provider: minisearch
  landing_page: /find
```

## Add a search box to another page

`{% include search/local.html %}` adds a search box to any page, such as
the 404 page. It shows the first results and links to the search page.

## Check the result

Search for a word in a post title and open the result. Then try the search
page's address with `?q=` and a word.

The [search reference](configuration#search) covers the label, attribution,
Algolia for an existing hosted index, and sites with a strict Content
Security Policy.
