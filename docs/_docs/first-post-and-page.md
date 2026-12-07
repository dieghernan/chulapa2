---
title: Add a post, a page and an image
subtitle: Grow the site from the first tutorial
series:
  - id: tutorials
    order: 2
render_with_liquid: false
---

In this tutorial you add a blog post with a photo, list your posts on the
home page, and create an About page linked from the menu. You continue with
the `my-site` repository from [Create a site](create-a-site) and keep working
in the browser.

## 1. Get a photo

Use a photo of your own, or download
[this photo of Madrid at dusk](https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/)
by Alejandro De Roa from Pexels. Pick a size about 1200 pixels wide: large
originals make the page slow to load.

Rename the file to `madrid.jpg`. Use lowercase letters and no spaces:
filenames on the published site are case-sensitive.

## 2. Upload the photo

On your computer, create a folder named `assets`, a folder named `img`
inside it, and move `madrid.jpg` into `img`.

In the repository, select **Add file > Upload files** and drag the `assets`
folder onto the page. GitHub keeps the folders. Commit the upload.

**Check:** the repository shows `assets/img/madrid.jpg`.

## 3. Set the post defaults

Open `_config.yml` and select the pencil to edit it. Add a second entry to
`defaults`, so every post gets the post header and shows its date:

```yaml
defaults:
  - scope:
      path: ""
    values:
      layout: default
  - scope:
      path: ""
      type: posts
    values:
      header_type: post
      show_date: true
```

Commit the change.

## 4. Write a post

Create a file named `_posts/2026-12-07-an-evening-in-madrid.md`. Posts live
in `_posts`, and their filename starts with the date. Use today's date or an
earlier one: Jekyll leaves out posts dated in the future. Paste:

```markdown
---
title: An evening in Madrid
subtitle: Light trails below the Cuatro Torres
header_image: /assets/img/madrid.jpg
---

Yesterday I walked to the north of the city to watch the sunset over the
Cuatro Torres, the four tallest buildings in Madrid.

![The Cuatro Torres skyscrapers at dusk, above a motorway with light trails]({{ '/assets/img/madrid.jpg' | relative_url }})

The towers at dusk, from the motorway bridge.
{: .caption}

## Getting there

Take Metro line 10 to **Begoña** and walk along the Paseo de la Castellana.
```

- `header_image` shows the photo as a banner above the title.
- The `![...](...)` line places the photo in the text. The words in square
  brackets describe it for readers who cannot see it.
- `relative_url` adds your site's path, `/my-site`, to the photo's address.
  Keep it, or the photo breaks on the published site.
- `{: .caption}` turns the paragraph after the photo into its caption.

Commit the file.

## 5. List the posts on the home page

Open `index.md` and add these lines at the end:

```liquid
## Latest posts

{% include components/indexcards.html cacheddocs=site.posts %}
```

The include shows a card for each post, newest first, with its photo,
title, subtitle, opening words and date. Commit the change.

## 6. Create the About page

Create a file named `about.md` and paste:

```markdown
---
title: About
permalink: /about/
---

Hi, I am Ana. I live in Madrid and write about the places I visit.
```

`permalink` sets the page's address: `/about/` on your site. Change the text
to your own and commit the file.

## 7. Add the menu

Open `_config.yml` and add at the end:

```yaml
navbar:
  nav:
    - title: Home
      url: /
    - title: About
      url: /about/
```

Write each `url` without `/my-site`: the theme adds the site's path. Commit
the change.

## 8. Check your site

Open **Actions** and wait for the latest run to finish with a green check.
Then open your site from **Settings > Pages**.

**Check:**

- The home page shows a **Latest posts** card for "An evening in Madrid",
  with your photo and the date.
- The card opens the post, with the photo as a banner, the date under the
  title, and the photo with its caption in the text.
- The menu shows Home and About. On a narrow screen, open it with the menu
  button. About opens your About page.

If the photo is missing, compare its path and filename in `assets/img` with
the post, including uppercase letters. If the post is missing, check that
its filename starts with a date that is not in the future.

## Next steps

You have a blog with a post, a photo and an About page. From here:

- Choose a look in the [skin catalog](../skins).
- Find every option for posts and pages in the
  [front matter reference](front-matter).
- Copy editorial components, such as galleries, video and callouts, from
  your site's **Components** page and its source, `_pages/sink.md`.
