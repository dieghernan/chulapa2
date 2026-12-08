---
title: Add comments and analytics
subtitle: Connect Giscus or Disqus comments and count visits with GoatCounter or Google Analytics
series:
  - id: how-to
    order: 7
render_with_liquid: false
---

Comments and analytics are off until you configure them. Each service runs
on its own servers: review its privacy terms and tell your visitors.

## Add Giscus comments

[Giscus](https://giscus.app/) stores comments as GitHub Discussions, and
readers sign in with GitHub to comment.

1. In a public repository, turn on Discussions and install the
   [giscus app](https://github.com/apps/giscus).
2. On [giscus.app](https://giscus.app/), choose the repository, the
   discussion category and how pages map to discussions. Copy the generated
   `<script>`.
3. Paste the script into `_includes/custom/giscus.html` in your site.
4. In `_config.yml`, select the provider:

   ```yaml
   comments:
     provider: giscus
   ```

5. Turn comments on where you want them. For every post, use `defaults`:

   ```yaml
   defaults:
     - scope:
         path: ""
         type: posts
       values:
         show_comments: true
   ```

   If `defaults` already has an entry for posts, add `show_comments: true`
   to its `values`. For a single page, set `show_comments: true` in its
   front matter.

To match the comments to the site's colors, fonts and color mode, replace
the `data-theme` attribute in `giscus.html` with:

```liquid
data-theme="{{ '/assets/css/giscus-theme.css' | absolute_url }}"
```

The theme generates that stylesheet and switches it with the site's color
mode. Giscus loads it from your published site, so it works once the site
is online.

To show Giscus in each page's language, replace its `data-lang` attribute
with the first part of the page's language tag, such as `es` for `es-ES`:

```liquid
data-lang="{{ page_language | split: '-' | first }}"
```

## Add Disqus comments

Use the shortname from your Disqus admin, the part before `.disqus.com`:

```yaml
comments:
  provider: disqus
  disqus_shortname: my-site
```

Then turn comments on with `show_comments: true`, as for Giscus. Disqus
picks its light or dark colors from the site when it loads.

## Count visits

Set one or both trackers in `_config.yml`:

```yaml
goatcounter: https://my-site.goatcounter.com/count
gtag_id: G-XXXXXXXXXX
```

- [GoatCounter](https://www.goatcounter.com/) needs the full counting
  address. It counts only in production builds, so local previews do not
  add visits.
- Google Analytics needs a GA4 measurement ID, starting with `G-`. It also
  loads in local previews.

## Check the result

Publish the site and open a post with comments. The comment box appears
below the article. In GoatCounter or Google Analytics, your visit shows in
the real-time view within a few minutes.

If the comments do not appear, check `comments.provider`, the page's
`show_comments`, and the service's own setup checks. Content blockers can
also stop them. The [configuration reference](configuration#giscus-appearance)
covers both providers in detail.
