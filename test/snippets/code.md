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

A button that copies a command, hidden until the script runs:

<button class="btn-outline btn-sm" type="button" data-chulapa-copy="bundle exec jekyll serve" hidden>
  Copy the command <i class="bi bi-copy" aria-hidden="true"></i>
</button>
