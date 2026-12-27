---
name: chulapa-skins
description: Create, review or update a chulapa2 skin, or audit its contrast. Use for changes in _includes/skins, a new Bootswatch revision, or a component that looks wrong in one skin.
metadata:
  internal: "true"
---

# chulapa2 skins

Paths are relative to the repository root. Read these first:

- The skin rules in `AGENTS.md`, for who can change each skin and what stays
  as its source defines it.
- `development/skins.md`, for the review steps, the component checks and the
  design decisions of each skin.

## Steps

1. Find the skin's `author` in `docs/_data/skin_catalog.yml`. Ask before
   changing a third-party skin, unless the user named it.
2. Find the cause. Compare the computed styles with the skin's source and
   with the Bootstrap version that the theme loads. A stock color of a
   third-party skin is recorded, not fixed.
3. Fix it in the skin's own file, with Bootstrap tokens where they exist.
   Change a shared file only for a problem that every skin has.
4. Check the skin with a minimal fixture and the component checks, at 390 and
   1280 px in both color modes. Then run its tests, as `test/README.md`
   explains, and leave the full matrix to CI.
5. Update what the change affects: the contrast registers,
   `development/skins.md`, the catalog images and `CHANGELOG.md`.

For a new skin, also add its line to `_includes/skins/catalog.html`, its entry
in `docs/_data/skin_catalog.yml`, its primary color in
`test/browser/skin-identity.json` and, for third-party work, its license.

## Report

State the skins and files changed, the tests run with their results, the
contrast exceptions with their measured ratios, and what remains open.
