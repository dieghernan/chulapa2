---
layout: default
title: Long masonry gallery
permalink: /test/snippets/masonry/
published: false
include_on_search: false
header_type: base
---

{% capture photos %}{% for i in (1..150) %}/test/_fixtures/figures/figure-120.svg?n={{ i }},{% endfor %}{% endcapture %}
{% include snippets/masonry.html external=photos index_items=150 preview_width=120 preview_height=80 photoswipe=true %}
{% include snippets/masonry.html external="/test/_fixtures/figures/figure-600.svg" preview_width=600 preview_height=300 %}
