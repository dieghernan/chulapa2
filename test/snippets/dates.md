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
  <li lang="es">{% include snippets/datetranslate.html date="24-Jan-2026" lang="es" %}</li>
  <li lang="es">{% include snippets/datetranslate.html date="Sat. 24/January/2026" lang="es" %}</li>
  <li lang="fr">{% include snippets/datetranslate.html date="24-Jun-2026" lang="fr" %}</li>
  <li lang="fr">{% include snippets/datetranslate.html date="24-Jul-2026" lang="fr" %}</li>
  <li lang="it">{% include snippets/datetranslate.html date="Fri 24/Jul/2026" lang="it" %}</li>
  <li lang="de">{% include snippets/datetranslate.html date="24-Dec-2026" lang="de" %}</li>
</ul>
