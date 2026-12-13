# frozen_string_literal: true

# Keeps each documentation page's Markdown source in `markdown`, before
# Jekyll converts it, so llms-full.txt can publish the text as written.
# Relative links such as `](../skins)` become absolute, because they do not
# resolve outside the site. This plugin belongs to the documentation site,
# not to the theme.
Jekyll::Hooks.register :site, :post_read do |site|
  # Algolia extracts rendered sections. Its records do not need the raw copy.
  next if defined?(Jekyll::Algolia::Site) && site.is_a?(Jekyll::Algolia::Site)

  docs = site.collections["docs"]
  next unless docs

  origin = "#{site.config['url']}#{site.config['baseurl']}/"
  docs.docs.each { |doc| doc.data["markdown"] = doc.content.gsub("](../", "](#{origin}") }
end
