---
layout: default
title: Date snippets
subtitle: The datetranslate include in each supported language
header_type: base
permalink: /test/snippets/dates/
published: false
---

<ul id="dates">
  <li lang="en">{% include snippets/datetranslate.html date="Monday, March 02, 2026" lang="en" %}</li>
  <li lang="pt">{% include snippets/datetranslate.html date="Monday, March 02, 2026" lang="pt" %}</li>
  <li lang="es">{% include snippets/datetranslate.html date="Monday, March 02, 2026" lang="es" %}</li>
  <li lang="de">{% include snippets/datetranslate.html date="Monday, Mar 02, 2026" lang="de" %}</li>
</ul>
