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

Pick a palette to preview it on the code below. The selector changes only
this page. To use a palette on your site, copy the setting it shows into
`_config.yml`, as [Theming and skins](theming#syntax-highlighting-palettes)
explains.

<div class="catalog-picker sticky-top my-7">
  <form class="theme-accent theme-subtle theme-border border rounded-5 p-3" id="highlight-preview" aria-label="Highlighting palette preview">
    <div class="row align-items-center">
      <div class="col-auto">
        <label for="highlight-palette" class="col-form-label-sm">Palette</label>
      </div>
      <div class="col-auto flex-fill">
        <select class="form-control form-control-sm" id="highlight-palette">
          {%- for name in palettes %}
          <option value="{{ name }}"{% if name == 'theme' %} selected{% endif %}>{{ name }}</option>
          {%- endfor %}
        </select>
      </div>
    </div>
  </form>
</div>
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
    const base = "{{ '/assets/css/highlight/' | relative_url }}";
    select.addEventListener("change", () => {
      const palette = select.value;
      name.textContent = palette;
      if (palette === "theme") {
        stylesheet.disabled = true;
        return;
      }
      stylesheet.href = `${base}${palette}.css`;
      stylesheet.disabled = false;
    });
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
