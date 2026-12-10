---
layout: default
title: Media snippets
subtitle: Video and Spotify players from chulapa's public includes
header_type: base
permalink: /test/snippets/media/
published: false
---

## YouTube

{% include snippets/video.html provider="youtube" id="1hXYuWTWVww" name="Menorca - Isla Bonita" video_res="mqdefault" %}

The `youtube.html` include gives the same player.

{% include snippets/youtube.html id="1hXYuWTWVww" name="Menorca video" upload_date="2020-05-01T10:00:00Z" description="A visit to &lt;/script&gt; Menorca." duration="PT3M" %}

{% include snippets/video.html provider="youtube" id="aqz-KE-bpKQ" name="Direct YouTube player" nolazy=true %}

## Other providers

{% include snippets/video.html provider="vimeo" id="76979871" %}

{% include snippets/video.html provider="dailymotion" id="xfixture" %}

{% include snippets/video.html provider="google-drive" id="fixture" %}

{% include snippets/video.html provider="bilibili" id="BVfixture" %}

## Video file

{% include snippets/video.html fileurl="https://archive.org/download/bb_and_grampy/bb_and_grampy_512kb.mp4" name="Betty Boop and Grampy" thumbnail_url="/test/assets/img/kitchen-sink/harbor.webp" upload_date="2020-05-01" %}

## Spotify

{% include snippets/spotify.html id="51UMKmK4msZFxtUhOu06zs" title="Belief by John Mayer on Spotify" %}

{% include snippets/spotify.html type="album" id="5Dgqy4bBg09Rdw7CQM545s" title="Unknown Pleasures by Joy Division on Spotify" %}

## Incomplete embeds

These render nothing: a provider without an id, an unknown provider and an
unknown Spotify type.

{% include snippets/video.html provider="youtube" %}
{% include snippets/video.html provider="unknown" id="abc" %}
{% include snippets/spotify.html type="episode" id="abc" %}
