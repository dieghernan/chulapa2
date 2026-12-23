# Changelog

Changes that users of chulapa2 notice, by release.
[Issue #38](https://github.com/dieghernan/chulapa2/issues/38) lists the
differences with chulapa.

## Unreleased

## v0.1.0-alpha.1 (2026-12-23)

First public alpha, on Bootstrap 6.0.0-alpha.2 and Jekyll 4. Settings,
layouts and styles can still change between releases.

### Added

- Light and dark modes with a selector in the navbar, and `initial-mode: system` to start in the device's mode.
- The Auto Themer, which generates a palette from `primary-base` in the browser.
- The skins of chulapa, 12 new ones from Bootswatch 6, and Laurel.
- Interface text in English, Spanish, French, German and Italian, which a site can change or extend.
- A search dialog on every page, with MiniSearch, Fuse.js or Algolia.
- Giscus and Disfora comments in the skin's colors.
- `date_format`, for the dates that the theme shows. The default is `2026-10-24`.

### Changed

- Bootstrap Icons replace Font Awesome by default. Set `fa_version: 7` to keep Font Awesome.
- The theme needs Jekyll 4.3 or later, so it does not build in GitHub Pages' legacy environment.

### Removed

- The `lunr`, `google` and `simplesearch` search providers, and Cusdis, Cactus Comments and Welcomments. The [migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa) gives the replacements.
- Universal Analytics (`analytics_id`). Use `gtag_id`.
