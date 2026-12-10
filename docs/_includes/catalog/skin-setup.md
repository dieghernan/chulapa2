## Use this skin

In `_config.yml`, set `skin` inside your existing `chulapa-skin` section. Keep
any other settings, including your `vars` overrides:

```yaml
chulapa-skin:
  skin: {{ page.skin }}
  use-dual-mode: true
```

`use-dual-mode: true` adds the alternate appearance and the color mode control
in the navbar, as on this page. Remove it to keep the skin's own mode only.
Restart your local preview after changing `_config.yml`.

## Customize and check

Your existing `vars` overrides still apply. Check text, links, buttons and
keyboard focus against the actual backgrounds on your site, including hover,
active and disabled states. A skin preview does not guarantee accessible
contrast for your custom colors.

{%- assign catalog_skins = site.skins | where_exp: "item", "item.skin" | sort: "skin" %}

<h2 id="skin-selector">Select a skin</h2>
<p>Jump to the <a href="#bsd-navbars">Bootstrap examples</a>, then switch skins
to compare the same section.</p>

<div class="catalog-picker sticky-top my-7" style="top: 4.5rem;">
  <form class="theme-info theme-subtle theme-border p-4 rounded-5">
    <div class="row align-items-center">
      <div class="col-auto">
        <label for="skin-preview" class="col-form-label-sm">Skin preview</label>
      </div>
      <div class="col-auto flex-fill">
        <select class="form-control form-control-sm" id="skin-preview">
          {%- for doc in catalog_skins %}
          <option value="{{ doc.url | relative_url }}"{% if doc.skin == page.skin %} selected{% endif %}>{{ doc.skin }}</option>
          {%- endfor %}
        </select>
      </div>
    </div>
  </form>
</div>

{% include catalog/picker-style.html %}
<script type="module">
  document.getElementById("skin-preview").addEventListener("change", (event) => {
    const select = event.currentTarget;
    const pickerBottom = select.closest(".catalog-picker").getBoundingClientRect().bottom;
    const headings = document.querySelectorAll(
      "#prev-next-example, #series-example, #bootstrap-demo :is(h2, h3)[id]"
    );
    let section = "skin-selector";
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > pickerBottom + 32) break;
      section = heading.id;
    }
    const url = new URL(select.value, window.location.href);
    url.hash = section;
    window.location.assign(url);
  });
</script>
