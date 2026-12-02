---
layout: default
title: Search includes
permalink: /test/search-includes/
published: false
include_on_search: false
---

chulapa's `search/fusejs.html` wrapper, in its default page mode:

{% include search/fusejs.html index='/test/search-includes-index.json' %}

`search/local.html` without parameters, inline:

{% include search/local.html %}

A second inline box on the same page, with the wrapper's index:

{% include search/local.html index='/test/search-includes-index.json' %}
