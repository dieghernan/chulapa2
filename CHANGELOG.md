# Changelog

Changes that users of chulapa2 notice, by release. [Issue #38](https://github.com/dieghernan/chulapa2/issues/38) lists the differences with chulapa.

## Unreleased

## v1.0.0-alpha.2 (2026-12-24)

The version number now points to the first stable release, `v1.0.0`. A site on `v0.1.0-alpha.1` needs no changes to update.

### Changed

- The agent skills for sites moved to the `skills/` folder, and `chulapa2-sites` includes the script that it used to download. Run `npx skills update` to update installed copies ([#312](https://github.com/dieghernan/chulapa2/issues/312)).
- The menu marks the section of a page that is not in it: with a `/docs` item, "Docs" stays marked on `/docs/install`, and with a `/blog/` item, "Blog" stays marked on its posts ([#309](https://github.com/dieghernan/chulapa2/pull/309)).

### Fixed

- In Firefox and Safari, <kbd>Tab</kbd> no longer stops on an empty spot before the links of the expanded navbar and the side table of contents ([#299](https://github.com/dieghernan/chulapa2/pull/299)).
- In Firefox and Safari, an embed that cannot load no longer shows its loading placeholder forever ([#299](https://github.com/dieghernan/chulapa2/pull/299)).
- On small screens, the "On this page" button no longer covers the end of the footer ([#303](https://github.com/dieghernan/chulapa2/pull/303)).
- Printed pages no longer include the side table of contents or its "On this page" button ([#310](https://github.com/dieghernan/chulapa2/pull/310)).

## v0.1.0-alpha.1 (2026-12-23)

First public release, an alpha on Bootstrap 6.0.0-alpha.2 and Jekyll 4. Settings, layouts and styles can still change between releases.

The [documentation](https://dieghernan.github.io/chulapa2/docs) describes what it includes. If you come from chulapa, start with the [migration guide](https://dieghernan.github.io/chulapa2/docs/migrating-from-chulapa).
