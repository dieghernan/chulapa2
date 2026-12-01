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
