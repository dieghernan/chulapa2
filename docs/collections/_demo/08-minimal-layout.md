---
layout: minimal
title: Minimal layout
subtitle: A blank canvas between the navbar and the footer
excerpt: The minimal layout leaves the page to your own HTML, with Bootstrap's grid and components.
categories: [layouts]
tags: [layout-minimal, header-splash, image, bootstrap]
header_type: splash
show_header: true
header_image: https://images.unsplash.com/photo-1773731914131-9a1b29fda396?auto=compress&fm=webp&fit=crop&w=1200&q=80
header_image_alt: ""
---
<div class="container py-5">
  <div class="row align-items-center g-5 mb-5">
    <div class="md:col-6">
      <h2 class="fs-3xl">Your own layout</h2>
      <p class="fs-lg">The <code>minimal</code> layout keeps the navbar and the footer and leaves everything between them to you. <code>show_header: true</code> adds the page header, here a <code>splash</code> header with a photo, and <code>show_navbar: false</code> and <code>show_footer: false</code> remove the navbar and the footer.</p>
      <p>See the <a href="{{ '/docs/front-matter' | relative_url }}#layouts">layout reference</a>.</p>
    </div>
    <div class="md:col-6">
<pre class="highlight"><code>---
layout: minimal
title: Minimal layout
header_type: splash
show_header: true
header_image: https://images.unsplash.com/photo-1773731914131-9a1b29fda396
---</code></pre>
    </div>
  </div>
  <div class="row g-4">
    <div class="md:col-4">
      <div class="card h-100">
        <div class="card-body">
          <h3 class="card-title fs-lg"><i class="bi bi-grid-3x3-gap me-2" aria-hidden="true"></i>Bootstrap's grid</h3>
          <p class="card-text">Write HTML with Bootstrap 6 classes, such as this row of cards.</p>
        </div>
      </div>
    </div>
    <div class="md:col-4">
      <div class="card h-100">
        <div class="card-body">
          <h3 class="card-title fs-lg"><i class="bi bi-palette me-2" aria-hidden="true"></i>The skin's colors</h3>
          <p class="card-text">Components follow the skin and the color mode, with no extra CSS.</p>
        </div>
      </div>
    </div>
    <div class="md:col-4">
      <div class="card h-100">
        <div class="card-body">
          <h3 class="card-title fs-lg"><i class="bi bi-file-earmark-code me-2" aria-hidden="true"></i>Your own main</h3>
          <p class="card-text">Wrap the content in your own <code>&lt;main&gt;</code> to set its classes and ID.</p>
        </div>
      </div>
    </div>
  </div>
  {% include photo-credit.html id="minimal-layout" %}
</div>
