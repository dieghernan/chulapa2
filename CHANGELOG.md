# Changelog

Changes that users of chulapa2 notice, by release. [Issue #38](https://github.com/dieghernan/chulapa2/issues/38) lists the differences with chulapa.

## Unreleased

### Added

- Set `header_image_width` and `header_image_height` to the original dimensions in pixels to keep the title in place while an `image` header loads. When the page omits `social_image`, the header and sharing preview share dimensions ([#335](https://github.com/dieghernan/chulapa2/pull/335)).
- The `expressive` skin, inspired by Material 3 Expressive, has tonal surfaces, rounded headings and pill buttons that square off when pressed, with its own light and dark palettes. Set `skin: expressive` in `chulapa-skin` to use it ([#317](https://github.com/dieghernan/chulapa2/pull/317)).
- The `glass` skin, inspired by Apple's Human Interface Guidelines, has a translucent navbar, menus, dialogs and floating buttons over opaque content, with the device's own typeface and its own light and dark palettes. The glass turns opaque for visitors who ask for reduced transparency or more contrast. Set `skin: glass` in `chulapa-skin` to use it ([#317](https://github.com/dieghernan/chulapa2/pull/317)).
- The `charcoal` skin, inspired by IBM's Carbon Design System, has square corners, layered grays, light IBM Plex headings and fields with only a bottom line, with its own light and dark palettes. Set `skin: charcoal` in `chulapa-skin` to use it ([#317](https://github.com/dieghernan/chulapa2/pull/317)).

### Changed

- Pages connect to the jsDelivr CDN before they request Bootstrap, and GoatCounter waits until one second after the page loads, as Google Analytics already does ([#346](https://github.com/dieghernan/chulapa2/issues/346)).
- Pages load the embed placeholder script only for lazy iframes, and the copy-code script only for code blocks or copy buttons. A plain preformatted block or an iframe without lazy loading no longer downloads those scripts ([#342](https://github.com/dieghernan/chulapa2/issues/342)).
- MiniSearch and Fuse.js load up to four suggestions before downloading the full index for a query. Sites with a custom search index keep using it for suggestions ([#348](https://github.com/dieghernan/chulapa2/pull/348)).
- Masonry galleries load the first six images with the page and leave the rest to the browser. For previews with the same proportions, set `preview_width` and `preview_height` in pixels to reserve space and avoid unnecessary downloads ([#347](https://github.com/dieghernan/chulapa2/issues/347)).
- The agent skills for sites moved to the `skills/` folder, and `chulapa2-sites` includes the script that it used to download. Run `npx skills update` to update installed copies ([#312](https://github.com/dieghernan/chulapa2/issues/312)).
- The menu marks the section of a page that is not in it: with a `/docs` item, "Docs" stays marked on `/docs/install`, and with a `/blog/` item, "Blog" stays marked on its posts ([#309](https://github.com/dieghernan/chulapa2/pull/309)).
- The avatar of the author card has a border in the color of the skin, so its shape shows when the image is transparent or has the color of the page ([#326](https://github.com/dieghernan/chulapa2/pull/326)).
- The Navi skin follows Algolia's current look: a deeper blue, bold headings and Inter for the text ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- The Butterfly skins follow Bluesky's current look: its new blue, bluish grays, bold headings and pill buttons ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- The Listen skin has white headings, pill buttons and the Figtree typeface instead of Raleway ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- The Media skin has its own dark palette, pill buttons, lighter headings and a darker secondary gray, and its links take the color of the text ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- The blog pagination of the documentation, which sites copy, shows the arrows that lead nowhere in gray instead of leaving a gap, and stays centered on every page. It shows up to `paginator_maxnum` numbers on wide screens and 3 on phones. To use it, copy the [updated example](https://github.com/dieghernan/chulapa2/blob/main/docs/blog/index.html) ([#328](https://github.com/dieghernan/chulapa2/issues/328)).
- Twitter Lights Out has white text and neutral grays ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- Code blocks and panels are lighter than the page in the Twitter Dim, Butterfly Dim, Listen and GitDev Dark skins, and links in Butterfly Dim are a little lighter ([#327](https://github.com/dieghernan/chulapa2/pull/327)).

### Fixed

- Author and footer links center icons from different sets and keep click targets at least 24 × 24 pixels. More author links fit in narrow sidebars.

- Long titles and excerpts wrap on narrow screens in search pages, dialogs and embedded results, keeping thumbnails in view ([#350](https://github.com/dieghernan/chulapa2/issues/350)).
- In the Expressive skin, `.fg-4` text has enough contrast on the light page background ([#346](https://github.com/dieghernan/chulapa2/issues/346)).
- Code blocks keep an explicit `tabindex` when their content overflows or the window resizes ([#343](https://github.com/dieghernan/chulapa2/issues/343)).
- Carousel indicators have more space between them and wrap on narrow screens ([#346](https://github.com/dieghernan/chulapa2/issues/346)).
- The browser title of `/subscribe/` follows the page language, the same as the heading. Sites with their own interface texts can translate it with `feeds.subscribe` ([#344](https://github.com/dieghernan/chulapa2/issues/344)).
- Copying from a second code block keeps that confirmation until its own two seconds end. Touch screens no longer create a tooltip they never show ([#342](https://github.com/dieghernan/chulapa2/issues/342)).
- <kbd>Ctrl</kbd>+<kbd>K</kbd> and <kbd>⌘</kbd>+<kbd>K</kbd> open search only when Shift is not held, and only when the page has a search box. A one-character query says that search needs at least two characters. Sites with their own interface texts can translate the notice with `search.short` ([#343](https://github.com/dieghernan/chulapa2/issues/343)).
- Author profile links and footnote return links have a larger hit area, and the author links sit closer together ([#346](https://github.com/dieghernan/chulapa2/issues/346)).
- The search page reserves space for results so that the attribution and footer move less as matches appear ([#348](https://github.com/dieghernan/chulapa2/pull/348)).
- Pressing Enter while typing no longer sends the same search twice. Failed searches clear links from the previous query ([#343](https://github.com/dieghernan/chulapa2/issues/343)).
- On small screens, the floating menu button of `navbar.style: fab` and `dual` sits closer to the corner, at the same height as the "On this page" button and Disfora's, and covers less text ([#331](https://github.com/dieghernan/chulapa2/issues/331)).
- In dark mode, Disfora's floating button, menus and pop-ups take the dark colors of the skin. They kept the light ones ([#331](https://github.com/dieghernan/chulapa2/issues/331)).
- A post that starts with its series panel and has no `excerpt` is summarized by its first paragraph in cards, feeds, search results and the page's description. Before, the panel took its place ([#328](https://github.com/dieghernan/chulapa2/issues/328)).
- The labels of progress bars are readable in the Expressive, Laurel, Academia, Lux and Versa skins in dark mode, and in Chulapa, Listen, Focal, Deeply, Mickie, Skeeblu and Wandoo. They were white on a light color ([#328](https://github.com/dieghernan/chulapa2/issues/328)).
- In the Bootstrap demo, the primary navbar takes the label color of the skin, and screen readers announce the unavailable arrows of the pagination ([#328](https://github.com/dieghernan/chulapa2/issues/328)).
- The checkboxes of task lists have a name for screen readers. Sites with their own interface texts can translate it with `task` ([#328](https://github.com/dieghernan/chulapa2/issues/328)).
- Buttons and badges with a dark color have white labels in the Twitter, Butterfly, Navi, Media, Listen, Pear, Focal and Towards skins. Many had black ones that were hard to read ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- In the GitDev skins, subtle primary buttons are gray instead of Bootstrap's blue, and in the light one small gray text reads better on panels ([#327](https://github.com/dieghernan/chulapa2/pull/327)).
- Without JavaScript, the top navbar lists all its links, with those of the submenus, instead of a menu button and submenus that do not open ([#323](https://github.com/dieghernan/chulapa2/pull/323)).
- Without JavaScript, the search page says that the search needs it. Sites with their own interface texts can translate the notice with `search.noscript` ([#323](https://github.com/dieghernan/chulapa2/pull/323)).
- On small screens, the "On this page" button no longer covers the link that has the keyboard focus ([#323](https://github.com/dieghernan/chulapa2/pull/323)).
- Long labels of the project buttons in a hero wrap on narrow screens instead of running off the page ([#323](https://github.com/dieghernan/chulapa2/pull/323)).
- A post `author` with a `location` but no `name` now shows the site author's name with the post's location, in the author card, the structured data, the microformats and the feeds. Before, the page showed the site's location and its structured data had no author ([#318](https://github.com/dieghernan/chulapa2/issues/318)).
- The table of contents, the series panel, the videos and the Spotify player take the corners of the skin. They were always rounded, also in skins with square corners such as Lux, Cosmo, Graymor and Charcoal ([#324](https://github.com/dieghernan/chulapa2/pull/324)).
- In cards, a `card-img` image no longer has rounded corners between the header and the body. It rounds only the corners that it shares with the card ([#321](https://github.com/dieghernan/chulapa2/pull/321)).
- In Firefox and Safari, <kbd>Tab</kbd> no longer stops on an empty spot before the links of the expanded navbar and the side table of contents ([#299](https://github.com/dieghernan/chulapa2/pull/299)).
- In Firefox and Safari, an embed that cannot load no longer shows its loading placeholder forever ([#299](https://github.com/dieghernan/chulapa2/pull/299)).
- On small screens, the "On this page" button no longer covers the end of the footer ([#303](https://github.com/dieghernan/chulapa2/pull/303)).
- Printed pages no longer include the side table of contents or its "On this page" button ([#310](https://github.com/dieghernan/chulapa2/pull/310)).
- Highlighted code on landing pages is readable in light mode. It takes the page's own code surface instead of the landing page's color, which hid it in skins with a dark hero ([#320](https://github.com/dieghernan/chulapa2/pull/320)).
- HTML entities in code, such as `&amp;`, take the color of names instead of constants in the `cobalt2`, `cran`, `oksolar`, `panda`, `selenized` and `skeletor` highlighters ([#325](https://github.com/dieghernan/chulapa2/pull/325)).
- Marked words are readable on landing pages, also in the results of a search box placed there ([#320](https://github.com/dieghernan/chulapa2/pull/320)).
- Search results are readable in every skin. In Vapor, Quartz, Solar, Superhero, Cyborg and Slate, the search dialog takes the page's background instead of the skin's dialog color ([#320](https://github.com/dieghernan/chulapa2/pull/320)).
- The close buttons of the search and of the side table of contents show a clear focus ring in every skin ([#320](https://github.com/dieghernan/chulapa2/pull/320)).
- The table of contents of the `morph` skin is readable in light mode ([#324](https://github.com/dieghernan/chulapa2/pull/324)).
- In the light mode of the `solar` skin, the links of the tables of contents turn a darker green on hover and focus, so they stay readable ([#334](https://github.com/dieghernan/chulapa2/pull/334)).
- The dates of related articles in seven skins and the share icons of Academia's landing pages have enough contrast ([#320](https://github.com/dieghernan/chulapa2/pull/320)).

## v0.1.0-alpha.1 (2026-12-23)

First public release, an alpha on Bootstrap 6.0.0-alpha.2 and Jekyll 4. Settings, layouts and styles can still change between releases.

The [documentation](https://dieghernan.github.io/chulapa2/docs) describes what it includes. If you come from chulapa, start with the [migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa).
