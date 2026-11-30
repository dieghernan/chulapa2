require "jekyll"

root = File.expand_path("..", __dir__)
catalog = File.join(root, "_includes/skins/catalog.html")
skins = File.readlines(catalog, chomp: true).map { |line| line.split("|").first }
# The deploy workflow publishes the previews under the site's base path while
# chulapa2 is in development. The browser tests use the defaults.
preview_path = ENV.fetch("CHULAPA2_SKIN_BASEURL", "/chulapa2/test/skins")
destination = ENV.fetch("CHULAPA2_SKIN_DESTINATION", File.join(root, "_site_test", "test", "skins"))
fixture_pages = %w[test/auto-themer/skin.html test/headers/hero.md test/article/sink.md test/tags.md]

# The previews are development fixtures, so search engines skip them.
Jekyll::Hooks.register :pages, :post_render do |page|
  page.output = page.output.sub(/<meta charset="utf-8">/, "\\0\n    <meta name=\"robots\" content=\"noindex\">")
end

skins.each do |skin|
  config = Jekyll.configuration(
    "config" => %w[_config.yml test/_config.yml].map { |file| File.join(root, file) },
    "source" => root,
    "destination" => File.join(destination, skin),
    "baseurl" => "#{preview_path}/#{skin}",
    # scripts/preview-test.mjs passes the URL for the configured test port, and
    # the deploy workflow passes the public origin.
    "url" => ENV.fetch("CHULAPA2_TEST_URL", "http://127.0.0.1:4173"),
    "skin_preview_path" => preview_path,
    "chulapa-skin" => { "skin" => skin, "use-dual-mode" => true },
    # Footer links cover both the Bootstrap Icons and the Font Awesome fallback.
    "footer" => {
      "links" => [
        { "label" => "GitHub", "url" => "https://github.com/dieghernan/chulapa2", "icon" => "bi bi-github" },
        { "label" => "Email", "url" => "fixture@example.com", "icon" => "fas fa-envelope" }
      ]
    },
    "unpublished" => true,
    "quiet" => true
  )
  site = Jekyll::Site.new(config)
  site.read
  site.pages.select! { |page| fixture_pages.include?(page.path) || page.path.start_with?("assets/") }
  site.pages.find { |page| page.path == "test/auto-themer/skin.html" }.data["permalink"] = "/"
  # The sink's galleries read the internal fixture photos.
  site.static_files.select! { |file| file.relative_path.start_with?("/assets/", "/test/_fixtures/gallery/") }
  site.docs_to_write.clear
  site.render
  site.cleanup
  # Each skin writes the same source assets to a different destination.
  Jekyll::StaticFile.reset_cache
  site.write
end
