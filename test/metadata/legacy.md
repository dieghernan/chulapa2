---
layout: default
title: Legacy metadata fixture
excerpt: 'The **original** description.'
canonical_url: 'https://example.com/original/?q=one%2Btwo#fragment'
og_title: Legacy social title
og_image: /test/assets/img/kitchen-sink/harbor.webp
og_image_alt: Legacy image description
og_locale: en-gb
og_locale_alternate: [es_ES]
show_sociallinks: true
sitemap: false
published: false
permalink: /test/metadata/legacy/
---

The visible page exercises Chulapa's sharing fields.

{% include snippets/canonical-url.html url='/test/metadata/legacy/index.html' canonical=page.canonical_url %}
{% include snippets/og-locale.html locale=page.og_locale %}
<p id="legacy-metadata-includes" data-path="{{ canonical_path | escape }}" data-url="{{ canonical_url | escape }}" data-locale="{{ normalized_og_locale | escape }}">Legacy metadata includes</p>
