---
name: Skin migration
description: Migrate and verify Chulapa skins and the shared components they style in chulapa2.
---

Follow [AGENTS.md](../../AGENTS.md) and read the
[skin migration guide](../../development/skin-migration.md) before making changes.
Use the local Chulapa checkout as the source for rendered appearance and
configuration. Update it with a fast-forward pull before reading it.

1. Confirm ownership in Chulapa's skin catalog (`skin_author`). Maintainer
   skins need no approval; third-party skins need the maintainer's approval
   for the skin in scope. Keep vendor files read-only and leave uncertain
   third-party mappings pending.
2. Compare the effective styles from the original skin, shared Sass rules,
   and any upstream wrapper. Include fonts, spacing, borders, and states.
3. Inspect the pinned Bootstrap 6 CSS for each component. Keep existing
   Chulapa layout, include, and snippet names where their contracts match.
4. Prefer Bootstrap 6 classes, utilities and tokens. Add a project class only
   when Bootstrap cannot meet the requirement, and name it `.chulapa-<name>`.
   Keep the `.chulapa` brand class and Chulapa's documented Markdown callout
   classes. Follow [Project CSS classes](../../development/skin-migration.md#project-css-classes).
5. Apply verified values through project-owned CSS and existing theme tokens.
   Check user overrides, named and generated modes, and mobile and desktop
   renderings using the [test guide](../../test/README.md).
   Always check navbar menus, Project links and callouts in both modes using
   the [skin migration checklist](../../development/skin-migration.md#component-checks).
6. Record measured contrast exceptions, intentional differences, and open
   work in the migration guide. Keep the skin migration issue current.
   Add chulapa issues found on the way, such as contrast failures, to the
   [chulapa tracking issue](https://github.com/dieghernan/chulapa/issues/235)
   as checkbox items. Leave chulapa's code unchanged.
7. When a change adds, extends or retires a `_config.yml` setting or front
   matter key, update the [configuration](../../docs/collections/_docs/configuration.md)
   or [front matter](../../docs/collections/_docs/front-matter.md) reference. Record renamed
   and retired chulapa keys, with the reason and any replacement, in the
   [migration guide](../../docs/collections/_docs/migrating-from-chulapa.md).
8. When a change adds user-facing text fixed in English, such as visible
   HTML, an `aria-label`, `title` or `alt` value, CSS `content` or a string
   in JavaScript, add it to the
   [localization tracking issue](https://github.com/dieghernan/chulapa2/issues/36)
   as a checkbox item with the file and the strings.
9. When a change adds or extends an option, or changes chulapa's design or
   behavior, add an item with the pull request to the
   [improvements tracking issue](https://github.com/dieghernan/chulapa2/issues/38).
