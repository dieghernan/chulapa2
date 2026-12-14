---
title: Project page
subtitle: A hero header with project links, mathematics and comments
excerpt: A hero header with project buttons, MathJax formulas and Disfora comments.
categories: [layouts]
tags: [layout-default, header-hero, project-links, mathjax, comments, date]
header_type: hero
date: 2026-11-28
last_modified_at: 2026-12-05
show_date: true
show_comments: true
mathjax: true
project_links:
  - label: Go to MathJax.org
    url: https://www.mathjax.org/
    icon: bi bi-calculator
  - label: View the source
    url: https://github.com/dieghernan/chulapa2
    icon: bi bi-github
---

A `hero` header fills the top of the page with the primary color.
`project_links` adds a button for each link, with an optional
[Bootstrap Icons](https://icons.getbootstrap.com/) class.
See the [header settings]({{ '/docs/front-matter' | relative_url }}#header).

```yaml
---
title: Project page
header_type: hero
show_comments: true
mathjax: true
project_links:
  - label: Go to MathJax.org
    url: https://www.mathjax.org/
    icon: bi bi-calculator
  - label: View the source
    url: https://github.com/dieghernan/chulapa2
    icon: bi bi-github
---
```

## Mathematics

`mathjax: true` loads MathJax for this page. The
[math guide]({{ '/docs/rich-content' | relative_url }}#math) shows how to
write inline and display formulas.

{% capture math_source %}
Euler's identity $$e^{i\pi} + 1 = 0$$ is an inline formula.

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6}
$$
{% endcapture %}

{{ math_source | strip }}

{% include demo-source.html code=math_source label="View formula source" %}

## Comments

`show_comments` adds the comments of the site's provider, here
[Disfora](https://disfora.com/), after the article. Set the provider in
`_config.yml` as the
[comments guide]({{ '/docs/comments-and-analytics' | relative_url }}) explains.
