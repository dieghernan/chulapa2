# frozen_string_literal: true

require "set"

if defined?(Jekyll::Algolia::Site)
  module Jekyll::Algolia::Hooks
    # Match the published pages eligible for the theme's local search index.
    def self.should_be_excluded?(path)
      !@searchable_paths.include?(path)
    end

    def self.before_indexing_each(record)
      # The raw Markdown copy is for llms-full.txt. Algolia extracts rendered sections.
      record.except(:markdown)
    end

    Jekyll::Hooks.register :site, :post_read do |site|
      next unless site.is_a?(Jekyll::Algolia::Site)

      documents = site.pages + site.collections.values.select(&:write?).flat_map(&:docs)
      @searchable_paths = documents.filter_map do |document|
        data = document.data
        next unless data["title"]
        next if data["include_on_search"] == false || data["layout"] == "search"
        next if data["robots"].to_s.include?("noindex")

        document.path
      end.to_set
    end
  end
end
