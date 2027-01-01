---
title: Accessibility and performance
subtitle: What the theme takes care of, and what stays in your hands
series:
  - id: explanation
    order: 3
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Explanation
    url: /docs#explanation
---

A theme can make accessible, fast pages the default, but it cannot write
your content. This page explains the choices built into
<span class="chulapa">chulapa2</span> and the parts that depend on each site.

## Accessible by default

- **Semantic structure.** Pages use landmarks: a banner, the navigation, a
  `main` region and the footer. Each page has one top-level heading, the
  title, so content sections start at `##`. A **Skip to content** link,
  shown on keyboard focus, jumps past the menu.
- **Keyboard and screen readers.** Menus, the color mode selector, the
  search dialog, the side table of contents and galleries work with the
  keyboard and show where the focus is. They are Bootstrap 6 components or
  native elements such as `<dialog>` and `<details>`, whose behavior
  browsers and assistive technologies already know. Icon-only controls have
  text names.
- **Contrast.** Every bundled skin is tested in light and dark mode, at
  phone and desktop widths: text at 4.5:1 and control borders and focus
  rings at 3:1, in their normal, hover, focus and active states. Where a
  skin's original color fell short, it takes a readable shade of the same
  hue. The few that keep their original colors are listed in the
  [theming reference](theming#contrast-exceptions). The Auto Themer clamps
  derived colors to keep contrast, as
  [How the Auto Themer works](how-the-auto-themer-works) explains.
- **Motion.** Carousels have a pause button, and animations such as turning
  chevrons only run when the device does not ask for reduced motion.

## Fast by default

- **Little to download.** Pages load Bootstrap and its icons from a CDN, at
  a fixed version that browsers can cache, and one theme stylesheet. A skin
  loads only its own fonts.
- **Code only where it is used.** Scripts are small modules that a page
  loads only for the features in its content. Search engines, PhotoSwipe,
  MathJax and Mermaid load only on the pages that use them, and search
  waits until a visitor opens it. Formulas in
  [MathML](rich-content#mathml-without-a-script) need no script at all.
  [Architecture](architecture#javascript-on-demand)
  describes the approach.
- **Styles before everything else.** On sites with the color mode selector,
  the browser finishes the stylesheets before it reads the page, so images
  and scripts do not delay the text.
- **Images arrive with the text.** Images in the content load with the
  page, and so do the first six covers of a listing, the first six images
  of a masonry gallery and the first of a carousel. The remaining masonry
  images, covers, iframe players and Spotify embeds load as the reader
  approaches them. Embeds show a placeholder while they load. The other
  carousel images load after the page unless the browser asks to save
  data, in which case they load as the reader approaches them.
  Many images can delay the text on slow connections.
  [Optimize your images](optimize-images#speed-up-a-page-with-many-images)
  shows how to avoid it. YouTube shows a
  preview by default and waits for the reader to select Play before
  requesting the player.
- **Static output.** Every page is a prebuilt file, with no server code or
  database between the visitor and the content.

## What depends on your site

The theme cannot check what you write or add. Before publishing, look at:

- **Images.** Give informative images alternative text that says what they
  show, and leave decorative ones empty. Resize large photos before
  uploading them.
- **Headings and links.** Keep headings in order, and write link text that
  makes sense on its own, such as "Read the installation guide" instead of
  "click here".
- **Your colors.** A color you set in `vars` overrides the checked ones.
  Check its contrast in each color mode.
- **Media and diagrams.** Name each video and carousel, add captions or
  transcripts where needed, and describe diagrams with `accTitle` and
  `accDescr`.
- **Third-party content.** Comments, analytics and embeds load their own
  code and styles. Add only those you need.

To check a page, use it with the keyboard alone, zoom the text to 200%,
switch the color mode and open it on a phone. Automated tools such as
[Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) and
[WAVE](https://wave.webaim.org/) find many problems, but not all: they
complement a manual check.
