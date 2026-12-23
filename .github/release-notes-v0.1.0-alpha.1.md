# chulapa2 v0.1.0-alpha.1

First public alpha of chulapa2, the successor to [chulapa](https://github.com/dieghernan/chulapa), rebuilt for Bootstrap 6 and Jekyll 4.

**This is a preview.** It loads Bootstrap 6.0.0-alpha.2, so settings, layouts and styles can change between releases. [Pin this version](https://dieghernan.github.io/chulapa2/docs/install#pin-a-version) if you depend on your site. chulapa stays available and still gets fixes.

## Try it

- [Create a site](https://dieghernan.github.io/chulapa2/docs/create-a-site) from the browser with the [chulapa2 101 template](https://github.com/dieghernan/chulapa2-101).
- [Install the theme](https://dieghernan.github.io/chulapa2/docs/install) on an existing Jekyll site.
- [Migrate from chulapa](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa), by hand or with the `chulapa-migration` agent skill.

## Highlights

- **Light and dark modes.** Offer both with `use-dual-mode`, start in the device's mode with `initial-mode: system`, and let visitors choose from the navbar.
- **Auto Themer.** Generates a full palette from your primary color in the browser, with no Sass build.
- **Skins.** The Bootswatch skins follow Bootswatch's Bootstrap 6 branch, with 12 new ones. Laurel is also new. See the [catalog](https://dieghernan.github.io/chulapa2/skins).
- **Interface in five languages:** English, Spanish, French, German and Italian. A site can change any string or add a language.
- **Search from every page.** A dialog in the navbar, also with Ctrl+K or ⌘+K, with MiniSearch, Fuse.js or Algolia.
- **Comments.** Giscus and Disfora take the skin's colors in both modes.
- **Accessibility.** Contrast tests cover every skin, keyboard focus is visible, and menus and dialogs work from the keyboard.
- **Less to load.** No jQuery, and one theme stylesheet per page.

## Coming from chulapa

Most settings, front matter, layouts and includes keep their names. Check these changes first:

- chulapa2 needs Jekyll 4.3 or later. Publish with GitHub Actions, because the legacy GitHub Pages build does not support it.
- Bootstrap 4 classes, Sass and jQuery code in your own pages need updating.
- Bootstrap Icons replace Font Awesome by default. Set `fa_version: 7` to keep using Font Awesome.
- Replace the `lunr`, `google` and `simplesearch` search providers with `minisearch`, `fusejs` or `algolia`.
- Replace `analytics_id` with `gtag_id`.
- The Cusdis, Cactus Comments and Welcomments providers need your own include.
- Dates show as 2026-10-24. Set `date_format` to change them.

The [full list of changes](https://github.com/dieghernan/chulapa2/issues/38) is in issue 38.

## Known limitations

- [RubyGems](https://rubygems.org/gems/chulapa2) has this alpha, but later fixes may not reach it before the stable release. Install the theme from GitHub.
- Some text, links and controls in Bootstrap 6 alpha and in third-party skins do not reach the recommended contrast. See [issue 24](https://github.com/dieghernan/chulapa2/issues/24) for the Bootstrap problems.
- Testing so far is mostly in Chromium. Reports from other browsers are welcome.

[Report a problem or suggest an improvement](https://github.com/dieghernan/chulapa2/issues/new/choose).
