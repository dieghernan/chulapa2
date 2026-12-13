---
title: Video and audio
subtitle: Responsive players with structured data
excerpt: Embed YouTube or Vimeo videos and Spotify players with one include each.
categories: [rich-content]
tags: [layout-default, header-base, video, audio]
header_type: base
series:
  - id: rich-content
    order: 3
---

{% include snippets/series-chapters.html %}

See the [video and audio guide]({{ '/docs/rich-content' | relative_url }}#video-and-audio)
and the [include parameters]({{ '/docs/includes' | relative_url }}#video-and-audio).

## Video

`snippets/video.html` embeds a video at the width of the article. This
YouTube preview loads the player on activation. The
[video metadata reference]({{ '/docs/seo-and-feeds' | relative_url }}#videos)
shows which fields to supply for structured data.

```liquid
{% raw %}{% include snippets/video.html provider="youtube" id="1hXYuWTWVww"
   name="Menorca - Isla Bonita"
   description="Aerial footage of Menorca, filmed in 2019 with a Mavic Pro drone."
   thumbnail_url="https://img.youtube.com/vi/1hXYuWTWVww/hqdefault.jpg"
   upload_date="2019-07-27T12:44:00-07:00"
   duration="PT2M52S" %}{% endraw %}
```

{% include snippets/video.html provider="youtube" id="1hXYuWTWVww"
   name="Menorca - Isla Bonita"
   description="Aerial footage of Menorca, filmed in 2019 with a Mavic Pro drone."
   thumbnail_url="https://img.youtube.com/vi/1hXYuWTWVww/hqdefault.jpg"
   upload_date="2019-07-27T12:44:00-07:00"
   duration="PT2M52S" %}

## Audio

`snippets/spotify.html` embeds a Spotify track, album or playlist.

```liquid
{% raw %}{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" type="track" title="Belief by John Mayer on Spotify" %}{% endraw %}
```

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" type="track" title="Belief by John Mayer on Spotify" %}
