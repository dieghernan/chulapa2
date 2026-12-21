---
layout: minimal
title: Minimal page that fills the viewport
fill_viewport: true
show_footer: false
permalink: /test/minimal-fill/
published: false
---

<main id="app-main" class="flex-fill min-h-0 d-flex">
  <nav class="flex-shrink-0 overflow-auto border-end p-3" aria-label="Panels">
    <ul class="list-unstyled mb-0">
      {%- for i in (1..60) %}
      <li>Panel {{ i }}</li>
      {%- endfor %}
    </ul>
  </nav>
  <div id="app-canvas" class="flex-fill bg-2">Canvas</div>
</main>
