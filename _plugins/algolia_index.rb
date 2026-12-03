# frozen_string_literal: true

# The site's Algolia index uses the same front matter exclusions as local search.
if defined?(Jekyll::Algolia::Site)
  module Jekyll::Algolia::Hooks
    def self.before_indexing_each(record, _node, _site)
      return if record[:title].to_s.empty?
      return if record[:include_on_search] == false || record[:robots].to_s.include?("noindex")

      record
    end
  end
end
