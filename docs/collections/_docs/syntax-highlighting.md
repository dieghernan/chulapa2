---
title: Syntax highlighting palettes
subtitle: Preview every code highlighting palette
series:
  - id: reference
    order: 6
  - id: appearance-previews
    order: 4
breadcrumb_list:
  - label: Docs
    url: /docs
  - label: Reference
    url: /docs#reference
---

{%- capture highlight_catalog -%}{%- include highlight/catalog.html -%}{%- endcapture -%}
{%- assign palettes = highlight_catalog | split: ' ' | sort -%}

Pick a palette to preview it on the code below, with the bar at the
bottom of the screen. The selector changes only
this page. To use a palette on your site, copy the setting it shows into
`_config.yml`, as [Theming and skins](theming#syntax-highlighting-palettes)
explains.

<form class="catalog-picker" id="highlight-preview" aria-label="Highlighting palette preview">
  <div class="btn-group catalog-picker-bar shadow">
      <button type="button" class="btn-solid theme-inverse" data-palette-step="-1" aria-label="Previous palette"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
      <div class="btn-solid theme-inverse catalog-picker-name">
        <i class="bi bi-code-slash" aria-hidden="true"></i>
        <span class="text-truncate" id="highlight-picker-name" aria-hidden="true">theme</span>
        <i class="bi bi-chevron-up" aria-hidden="true"></i>
        <select id="highlight-palette" aria-label="Palette" autocomplete="off">
          {%- for name in palettes %}
          <option value="{{ name }}"{% if name == 'theme' %} selected{% endif %}>{{ name }}</option>
          {%- endfor %}
        </select>
      </div>
      <button type="button" class="btn-solid theme-inverse" data-palette-step="1" aria-label="Next palette"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
      {% include catalog/picker-toc.html %}
  </div>
</form>
<output form="highlight-preview" for="highlight-palette" class="d-block">
<div class="language-yaml highlighter-rouge"><div class="highlight"><pre class="highlight"><code><span class="na">chulapa-skin</span><span class="pi">:</span>
  <span class="na">highlight</span><span class="pi">:</span> <span class="s" id="highlight-palette-name">theme</span></code></pre></div></div>
</output>

`theme` follows the skin and the color mode: switch the mode in the navbar
to see both. The other palettes keep their own colors in both modes.

{% include catalog/picker-style.html %}
<link rel="stylesheet" id="highlight-palette-css" disabled>
<script>
  (() => {
    const select = document.getElementById("highlight-palette");
    const stylesheet = document.getElementById("highlight-palette-css");
    const name = document.getElementById("highlight-palette-name");
    const pickerName = document.getElementById("highlight-picker-name");
    const base = "{{ '/assets/css/highlight/' | relative_url }}";
    select.addEventListener("change", () => {
      const palette = select.value;
      name.textContent = pickerName.textContent = palette;
      if (palette === "theme") {
        stylesheet.disabled = true;
        return;
      }
      stylesheet.href = `${base}${palette}.css`;
      stylesheet.disabled = false;
    });
    for (const button of document.querySelectorAll("[data-palette-step]")) {
      button.addEventListener("click", () => {
        const count = select.options.length;
        select.selectedIndex = (select.selectedIndex + Number(button.dataset.paletteStep) + count) % count;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
  })();
</script>

## HTML

```html
<nav aria-label="Guides">
  <a href="/docs/install" class="active">Install</a>
  <!-- More guides follow. -->
</nav>
```

## CSS

```css
/* Make keyboard focus visible. */
.card a:focus-visible {
  outline: 2px solid var(--accent, #0645ad);
}

@media (min-width: 48rem) {
  .card-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}
```

## JavaScript

```javascript
// Number the guides.
const guides = ["Install", "Publish"];
guides.forEach((title, index) => {
  console.log(`${index + 1}. ${title}`);
});
```

## Python

This block numbers its lines with `linenos` and marks two with
`mark_lines`.

{% highlight python linenos mark_lines="3 4" %}
from pathlib import Path

def markdown_pages(directory: Path) -> list[str]:
    """Return the Markdown pages, without drafts."""
    return sorted(
        page.name for page in directory.glob("*.md")
        if not page.name.startswith("_")
    )
{% endhighlight %}

## Ruby

```ruby
# Sum the squares of the even numbers.
total = (1..10).select(&:even?).sum { |n| n**2 }
puts "Total: #{total}" if total > 100
```

## YAML

```yaml
title: My site
chulapa-skin:
  skin: gitdev
  use-dual-mode: true # Adds the color mode selector.
```

## Shell

```shell
bundle install
bundle exec jekyll serve --livereload
```

## Diff

```diff
 chulapa-skin:
-  highlight: default
+  highlight: github
```
