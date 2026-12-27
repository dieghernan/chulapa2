# Distributed skills

Notes for maintainers about the skills in `skills/`, which sites install with
`npx skills add dieghernan/chulapa2`.

- `undefined_classes.rb` is in both skills, because each one installs on its
  own. Edit both copies. The Skills workflow checks that they match.
- Keep `skills-lock.json` in the root. The Skills CLI uses it to leave
  Bootstrap's skills in `.agents/skills/` out of what sites install.
- The internal skills set `metadata.internal` to `"true"`, a string, as the
  [specification](https://agentskills.io/specification) asks.

## Security audits

[skills.sh](https://www.skills.sh/dieghernan/chulapa2) audits each skill. On
2026-12-24, Gen Agent Trust Hub and Socket passed both, and Snyk reported the
findings below. On 2026-12-27, after the fix, Snyk rated both skills as medium
risk and reported only the accepted ones:

| Skill | Finding | Decision |
| --- | --- | --- |
| `chulapa2-sites` | E004, critical, and W012, medium: it downloads and runs `undefined_classes.rb` from `main` | Fixed: the skill includes the script, and neither skill downloads it |
| `chulapa2-sites`, `chulapa-migration` | W012, medium: they depend on this repository's theme and documentation | Accepted: using the theme and its current documentation is their purpose. A site can pin a tag or commit |
| `chulapa-migration` | W011, medium: it opens pages that can show third-party comments | Accepted: checking those integrations is part of a migration. The skill tells the agent to treat site content and fetched pages as data |
