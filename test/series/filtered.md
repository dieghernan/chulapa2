---
layout: default
title: One series of another page
header_type: post
permalink: /test/series/filtered/
published: false
---

{% assign walk_start = site.pages | where: 'url', '/test/series/walk-start/' | first %}
{% include snippets/series-chapters.html series_page=walk_start series_id='tapas-tour' %}

series_page shows another page's series, and series_id keeps one of them.
