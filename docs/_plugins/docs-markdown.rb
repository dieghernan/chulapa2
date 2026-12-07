# frozen_string_literal: true

# Keeps each documentation page's Markdown source in `markdown`, before
# Jekyll converts it, so llms-full.txt can publish the text as written.
# This plugin belongs to the documentation site, not to the theme.
Jekyll::Hooks.register :site, :post_read do |site|
  docs = site.collections["docs"]
  next unless docs

  docs.docs.each { |doc| doc.data["markdown"] = doc.content }
end

# jekyll-algolia copies the front matter into every record. The Markdown
# source would repeat the page in each one and exceed the record size limit.
module Jekyll
  module Algolia
    module Hooks
      def self.before_indexing_each(record, _node, _context)
        record.delete(:markdown)
        record.delete("markdown")
        record
      end
    end
  end
end
