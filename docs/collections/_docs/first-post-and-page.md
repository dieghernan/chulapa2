---
title: Add a post, a page and an image
subtitle: Grow the site from the first tutorial
series:
  - id: tutorials
    order: 2
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Tutorials
    url: /docs#tutorials
---

In this tutorial you add a blog post with a photo, write your About page,
and create a new page linked from the menu. You continue with the `my-site`
repository from [Create a site](create-a-site) and keep working in the
browser.

## 1. Get a photo

Use a photo of your own, or download
[this photo of Madrid at dusk](https://www.pexels.com/es-es/foto/carretera-trafico-puesta-de-sol-panorama-urbano-27868340/)
by Alejandro De Roa from Pexels. Pick a size about 1200 pixels wide: large
originals make the page slow to load.
[Optimize your images](optimize-images) has more advice for later.

Rename the file to `madrid.jpg`. Use lowercase letters and no spaces:
filenames on the published site are case-sensitive.

## 2. Upload the photo

On your computer, create a folder named `assets`, a folder named `img`
inside it, and move `madrid.jpg` into `img`.

In the repository, select **Add file > Upload files** and drag the `assets`
folder onto the page. GitHub keeps the folders. Commit the upload.

**Check:** the repository shows `assets/img/madrid.jpg`.

## 3. Write a post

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

Commit the file. The template's settings give every post a header with its
date, author, categories and tags.

## 4. Write your About page

Open `_pages/about.md` and select the pencil icon. Keep the front matter
between the two `---` lines and replace the text below it with your own:

```markdown
Hi, I am Ana. I live in Madrid and write about the places I visit.
```

Commit the change.

## 5. Add a page to the menu

Create a file named `_pages/projects.md` and paste:

```markdown
---
title: Projects
header_type: base
permalink: /projects/
---

The things I am building, from small experiments to finished work.
```

`permalink` sets the page's address: `/projects/` on your site. Commit the
file.

Open `_config.yml` and find `nav` under `navbar`. Add an entry for the new
page after About, at the same indentation:

```yaml
  nav:
    - title: About
      url: /about/
    - title: Projects
      url: /projects/
```

Keep the other entries. Write each `url` without `/my-site`: the theme adds
the site's path. Commit the change.

## 6. Check your site

Open **Actions** and wait for the latest run to finish with a green check.
Then open your site from **Settings > Pages**.

**Check:**

- The home page shows "An evening in Madrid" as the first card, with your
  photo and the date.
- The card opens the post, with the photo as a banner, the date under the
  title, and the photo with its caption in the text.
- The menu shows Projects after About. On a narrow screen, open it with the
  menu button. About shows your text, and Projects opens your new page.

If the photo is missing, compare its path and filename in `assets/img` with
the post, including uppercase letters. If the post is missing, check that
its filename starts with a date that is not in the future.

## Next steps

You have a blog with your own post, photo and pages. From here:

- Choose a look in the [skin catalog](../skins).
- Find every option for posts and pages in the
  [front matter reference](front-matter).
- Copy editorial components, such as galleries, video and callouts, from
  your site's **Components** page and its source, `_pages/sink.md`.
