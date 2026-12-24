---
title: 'Use <span class="chulapa">chulapa2</span> with AI tools'
subtitle: Machine-readable docs and agent skills for language models and coding agents
series:
  - id: how-to
    order: 11
render_with_liquid: false
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: How-to guides
    url: /docs#how-to
---

<span class="chulapa">chulapa2</span> publishes its documentation in a form
that language models read well, and agent skills for coding agents. Give
them to your assistant so its answers follow the current documentation.
Always review an agent's changes against the documentation.

## Give a model the documentation

The documentation follows the [llms.txt](https://llmstxt.org/) convention:

| File | Content |
| --- | --- |
| [`llms.txt`](../llms.txt) | An index of every documentation page, with links and descriptions. |
| [`llms-full.txt`](../llms-full.txt) | The full text of the documentation in one Markdown file. |

Paste the address of `llms-full.txt` into a chat, or attach the file, and ask
your question. Tools that browse can start from `llms.txt` and open only the
pages they need.

## Install the agent skills

A skill is a step-by-step playbook that a coding agent, such as Claude
Code, Codex or GitHub Copilot, follows for one task. Install every
<span class="chulapa">chulapa2</span> skill with the
[Skills CLI](https://github.com/vercel-labs/skills), from your site's
folder:

```sh
npx skills add dieghernan/chulapa2
```

To install only one, add its name:

```sh
npx skills add dieghernan/chulapa2 --skill chulapa2-sites
```

The command copies the skills into your agent's configuration. Then describe
the task, such as "Add a page with a photo gallery" or "Plan the migration of
this site to chulapa2". Each skill's description tells the agent when it
applies.

Two skills work on your site:

| Skill | Use it to | Guide |
| --- | --- | --- |
| [`chulapa2-sites`](https://github.com/dieghernan/chulapa2/blob/main/.agents/skills/chulapa2-sites/SKILL.md) | Add pages, components, settings or styles to a <span class="chulapa">chulapa2</span> site, or review it. It looks first for what the theme and Bootstrap 6 already do. | [Front matter and layouts](front-matter), [Public includes](includes) |
| [`chulapa-migration`](https://github.com/dieghernan/chulapa2/blob/main/.agents/skills/chulapa-migration/SKILL.md) | Plan, apply or verify the move of a <span class="chulapa">chulapa</span> site to <span class="chulapa">chulapa2</span>, keeping its addresses, feeds and customizations. It includes a script that lists the classes with no style in the built site. | [Migrate from <span class="chulapa">chulapa</span>](migrating-from-chulapa) |

The other two work on the theme itself, in a copy of its repository:

| Skill | Use it to |
| --- | --- |
| [`chulapa-skins`](https://github.com/dieghernan/chulapa2/blob/main/.agents/skills/chulapa-skins/SKILL.md) | Create, review or update a bundled skin, or check its contrast. See the [skin notes for maintainers](https://github.com/dieghernan/chulapa2/blob/main/development/skins.md). |
| [`chulapa2-blog-covers`](https://github.com/dieghernan/chulapa2/blob/main/.agents/skills/chulapa2-blog-covers/SKILL.md) | Make the header and sharing images of the posts in this site's blog. |

Without the CLI, point your agent at the skill's `SKILL.md` address and
describe what you want to do.

For your own HTML written for an older Bootstrap, use
[Bootstrap's agent skills](https://getbootstrap.com/docs/6.0/getting-started/ai/),
such as `bootstrap-v5-v6-migration`.
