# frozen_string_literal: true

require "nokogiri"

# Builds the alternative texts of the skin gallery from the skin catalog,
# so each skin's title and subtitle live in one place. A page opts in with
# `gallery_alts_from_catalog: true`. This plugin belongs to the
# documentation site, not to the theme.
Jekyll::Hooks.register :site, :post_read do |site|
  catalog = site.data["skin_catalog"] || {}
  alts = catalog.each_value.to_h do |skin|
    # Keep the text of titles with markup, such as Chulapa's. Nokogiri comes
    # with jekyll-algolia.
    title = Nokogiri::HTML::DocumentFragment.parse(skin["title"].to_s).text
    [skin["image"], "#{title}: #{skin['subtitle']}"]
  end

  site.pages.each do |page|
    page.data["gallery_alts"] = alts if page.data["gallery_alts_from_catalog"]
  end
end
