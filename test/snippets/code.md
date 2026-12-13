---
layout: default
title: Code blocks
subtitle: chulapa's copy button
header_type: base
permalink: /test/snippets/code/
published: false
---

A highlighted block with a line wider than the column:

```ruby
def market_hours(stall)
  "#{stall.name} opens at #{stall.opening_time} and closes at #{stall.closing_time}, except on public holidays and the first Monday of each month"
end
```

A block without a language:

```
plain text block
```

A block with line numbers, whose copy leaves the numbers out:

{% highlight ruby linenos %}
first = 1
second = 2
{% endhighlight %}

A block that marks its second line:

{% highlight ruby mark_lines="2" %}
opening = "08:00"
closing = "14:00"
{% endhighlight %}

Line numbers from Kramdown's global `line_numbers` option, whose cells are
`.rouge-gutter` and `.rouge-code`. The fixture sites leave that option off, so
the block copies Kramdown's markup:

<div class="language-ruby highlighter-rouge"><div class="highlight"><pre class="highlight"><code><table class="rouge-table"><tbody><tr><td class="rouge-gutter gl"><pre class="lineno">1
2
</pre></td><td class="rouge-code"><pre><span class="n">third</span> <span class="o">=</span> <span class="mi">3</span>
<span class="n">fourth</span> <span class="o">=</span> <span class="mi">4</span>
</pre></td></tr></tbody></table></code></pre></div></div>

A button that copies a command, hidden until the script runs:

<button class="btn-outline btn-sm" type="button" data-chulapa-copy="bundle exec jekyll serve" hidden>
  Copy the command <i class="bi bi-copy" aria-hidden="true"></i>
</button>
