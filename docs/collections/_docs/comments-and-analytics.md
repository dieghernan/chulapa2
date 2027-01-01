---
title: Add comments and analytics
subtitle: Set up a comment provider and count visits with GoatCounter or Google Analytics
series:
  - id: how-to
    order: 7
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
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

## Add Disfora comments

1. Create a [Disfora](https://disfora.com/) project for your site's public
   domain. In the project's settings, open **Verify** to get your public
   verification token.
2. Select Disfora in `_config.yml`. If you verify with a meta tag, add the
   token from the dashboard:

   ```yaml
   comments:
     provider: disfora
     disfora:
       verification_token: "copy-your-token-here"
   ```

3. Set `show_comments: true` on a page or in the defaults for your posts.
   Publish the site, complete the domain verification in Disfora and open a
   post on the verified domain. The widget needs that domain to render.

Disfora checks the meta tag on the domain's homepage. For a GitHub Pages
project site at `username.github.io/project/`, put the tag on
`username.github.io/` or use another verification method available for your
domain. See the [Disfora installation guide](https://disfora.com/docs/install#verify).

The widget follows the page language. It also takes the skin's colors,
fonts and corners and follows the color mode, through the
[CSS variables](https://disfora.com/docs/styles) that Disfora reads from
the page. Settings that the theme does not map, such as the widget
container and polls, still come from Disfora Styles. To keep your dashboard
styles instead, set `theme_styles: false` and copy the values from the
[skin variables explorer](../variables#disfora) into Disfora Styles. The
[configuration reference](configuration#disfora-options) covers the
optional star ratings, sign-in button and thread URL.

Disfora hosts the comments. Review its [privacy policy](https://disfora.com/privacy)
and manage guest access, moderation and other site-wide features in your project.

## Add a custom comment provider

Set `comments.provider: custom` in `_config.yml`, add your provider's embed
to `_includes/custom/comments.html` and set `show_comments: true` on the
pages that should display it. An empty include leaves the comment area
absent. Jekyll loads the same include with a gem or remote theme.

For a quick check, put this feedback link in `_includes/custom/comments.html`
and replace the example address with yours:

```liquid
{% assign subject = page.title | strip_html | uri_escape %}
<a href="mailto:feedback@example.org?subject={{ subject | escape }}">Send feedback</a>
```

Replace the link with your comment provider's embed when you're ready.
The include can read Liquid variables such as `page.url` and
`page_language`. Review the provider's privacy terms and check keyboard
access and both color modes on your published site.

## Count visits

Set one or both trackers in `_config.yml`:

```yaml
goatcounter: https://my-site.goatcounter.com/count
gtag_id: G-XXXXXXXXXX
```

- [GoatCounter](https://www.goatcounter.com/) needs the full counting
  address. It counts only in production builds, so local previews do not
  add visits. Its script waits until one second after the page loads, to
  leave the connection to your images. Visits that end before then are not
  counted.
- Google Analytics needs a GA4 measurement ID, starting with `G-`. It also
  loads in local previews. Its script waits until one second after the page
  loads, to leave the connection to your images. Visits that end before
  then are not counted.

## Check the result

Publish the site and open a post with comments. The comment box appears
below the article. In GoatCounter or Google Analytics, your visit shows in
the real-time view within a few minutes.

If the comments do not appear, check `comments.provider`, the page's
`show_comments` and the service's setup checks. Content blockers can
also stop them. See the [configuration reference](configuration#comments)
for the settings for each provider.
