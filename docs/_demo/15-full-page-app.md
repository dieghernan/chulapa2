---
layout: minimal
title: Full-page app
subtitle: A page that fits the screen, such as a map or a viewer
excerpt: fill_viewport fits a minimal page to the screen, with the navbar on top and your app filling the rest.
categories: [layouts]
tags: [layout-minimal, bootstrap]
fill_viewport: true
show_footer: false
---
<main id="app" class="flex-fill min-h-0 d-flex flex-column md:flex-row">
  <section class="flex-shrink-0 overflow-auto p-4" style="max-inline-size: 24rem" aria-labelledby="app-title">
    <h1 class="fs-2xl" id="app-title">Full-page app</h1>
    <p><code>fill_viewport: true</code> fits this <code>minimal</code> page to the screen. The navbar keeps its height and the <code>&lt;main&gt;</code> fills the rest, so the page itself never scrolls.</p>
<pre class="highlight"><code>---
layout: minimal
fill_viewport: true
show_footer: false
---
&lt;main class="flex-fill min-h-0"&gt;
  Your app
&lt;/main&gt;</code></pre>
    <p class="mb-0">Use it for a map, a viewer or a tool. See the <a href="{{ '/docs/front-matter' | relative_url }}#full-page-apps">full-page apps reference</a>.</p>
  </section>
  <div class="flex-fill d-grid place-items-center bg-2 p-4">
    <p class="fs-lg text-center mb-0"><i class="bi bi-arrows-fullscreen me-2" aria-hidden="true"></i>This area fills the rest of the screen.</p>
  </div>
</main>
