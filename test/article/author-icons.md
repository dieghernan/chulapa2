---
layout: default
title: Author icons
permalink: /test/article/author-icons/
published: false
show_author: true
author:
  name: Guest Author
  links:
    - {label: X, icon: bi bi-twitter-x, url: 'https://x.com/dhernangomez'}
    - {label: Mastodon, icon: bi bi-mastodon, url: 'https://fosstodon.org/@dhernangomez'}
    - {label: Bluesky, icon: bi bi-bluesky, url: 'https://bsky.app/profile/dieghernan.bsky.social'}
    - {label: GitHub, icon: bi bi-github, url: 'https://github.com/dieghernan'}
    - {label: ORCID, icon: icon-orcid, url: 'https://orcid.org/0000-0001-8457-4658'}
---

<style>
.icon-orcid {
  display: inline-block;
  inline-size: max(1em, 16px);
  block-size: max(1em, 16px);
  forced-color-adjust: none;
  background: url("{{ '/test/_fixtures/orcid.svg' | relative_url }}") center / contain no-repeat;
  background-image: light-dark(url("{{ '/test/_fixtures/orcid.svg' | relative_url }}"), url("{{ '/test/_fixtures/orcid-dark.svg' | relative_url }}"));
}
.icon-r-bloggers, .icon-dev {
  display: inline-block;
  inline-size: 1.25em;
  block-size: 1em;
  background-color: currentColor;
  forced-color-adjust: preserve-parent-color;
  mask: var(--mark) center / contain no-repeat;
}
.icon-r-bloggers { --mark: url("{{ '/test/_fixtures/r-bloggers.svg' | relative_url }}"); }
.icon-dev { --mark: url("{{ '/test/_fixtures/dev.svg' | relative_url }}"); }
</style>
