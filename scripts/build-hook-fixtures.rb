require "jekyll"

# Build one page with the chulapa hooks and custom.scss that a site would add.
# The fixtures live in test/_hooks, which the main build ignores.
root = File.expand_path("..", __dir__)
hooks = File.join(root, "test", "_hooks")

config = Jekyll.configuration(
  "config" => %w[test/_config.yml].map { |file| File.join(root, file) },
  "source" => root,
  "destination" => File.join(root, ENV.fetch("CHULAPA2_TEST_SITE", "_site_test"), "test", "hooks"),
  "baseurl" => "/chulapa2/test/hooks",
  # scripts/preview-test.mjs passes the URL for the configured test port.
  "url" => ENV.fetch("CHULAPA2_TEST_URL", "http://127.0.0.1:4173"),
  # The site's own dictionaries; the theme's come from the root _data below.
  "data_dir" => "test/_hooks/_data",
  # A site tagline, which the home page's browser title adds.
  "subtitle" => "A theme for hooks",
  # Disqus, for the comment strings of the language pages.
  "comments" => { "provider" => "disqus", "disqus_shortname" => "fixture" },
  "unpublished" => true,
  "quiet" => true
)
site = Jekyll::Site.new(config)
# A site's own _includes take precedence over the theme's.
site_includes = File.join(hooks, "_includes")
theme_includes = site.includes_load_paths
site.define_singleton_method(:includes_load_paths) { [site_includes, *theme_includes] }
site.read
# Jekyll merges a theme's _data under the site's, key by key.
theme_data = Jekyll::DataReader.new(site).read("_data")
site.data = Jekyll::Utils.deep_merge_hashes(theme_data, site.data)
site.pages.select! { |page| page.path == "test/markdown.md" || page.path.start_with?("assets/") }
site.pages << Jekyll::Page.new(site, hooks, "assets/css", "custom.scss")
# A home page without a title, whose header falls back to the site's (#192).
site.pages << Jekyll::Page.new(site, hooks, "", "index.html")
# Pages that read partial site dictionaries (#36).
site.pages << Jekyll::Page.new(site, hooks, "", "pt.md")
site.pages << Jekyll::Page.new(site, hooks, "", "es.md")
site.static_files.select! { |file| file.relative_path.start_with?("/assets/") }
site.posts.docs.clear
site.render
site.cleanup
site.write

# One page of a site with a plain custom.css, without front matter.
plain = Jekyll::Site.new(config.merge(
  "destination" => File.join(config["destination"], "..", "hooks-plain"),
  "baseurl" => "/chulapa2/test/hooks-plain"
))
plain.read
plain.pages.select! { |page| page.path == "test/markdown.md" || page.path == "assets/css/main.scss" }
plain.static_files.replace([Jekyll::StaticFile.new(plain, File.join(hooks, "plain"), "/assets/css", "custom.css")])
plain.posts.docs.clear
plain.render
plain.write
