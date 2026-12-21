require "jekyll"

root = File.expand_path("..", __dir__)
catalog = File.join(root, "_includes/skins/catalog.html")
skins = File.readlines(catalog, chomp: true).map { |line| line.split("|").first }
preview_catalog = SafeYAML.load_file(File.join(root, "docs/_data/skin_catalog.yml"))
# The catalog images capture the navbar without the search button and the
# submenu that the browser tests open.
catalog_images = ENV["CHULAPA2_SKIN_CATALOG_IMAGES"] == "1"
config_files = (catalog_images ? %w[test/_config.yml] : %w[test/_config.yml test/_search.yml]).map { |file| File.join(root, file) }
url = ENV.fetch("CHULAPA2_TEST_URL", "http://127.0.0.1:4173")
# The browser fixtures use this base path by default.
preview_path = ENV.fetch("CHULAPA2_SKIN_BASEURL", "/chulapa2/test/skins")
destination = ENV.fetch("CHULAPA2_SKIN_DESTINATION", File.join(root, ENV.fetch("CHULAPA2_TEST_SITE", "_site_test"), "test", "skins"))
fixture_pages = %w[test/auto-themer/skin.html test/headers/hero.md test/headers/hero-photo.md test/article/sink.md test/tags.md test/article/landing.md test/snippets/indexcards.md test/archive.md test/blog/index.html test/series/walk-start.md test/series/walk-middle.md test/series/walk-detour.md test/series/walk-end.md test/series/tapas-first.md test/skins/preview.html test/search.md]

# The previews are development fixtures, so search engines skip them.
Jekyll::Hooks.register :pages, :post_render do |page|
  page.output = page.output.sub(/<meta charset="utf-8">/, "\\0\n    <meta name=\"robots\" content=\"noindex\">")
end

# Below the navigation bar of each skin's pages, a selector opens the same
# page and section in another skin, and a link returns to the skins index.
Jekyll::Hooks.register :pages, :post_render do |page|
  skin = page.site.config["chulapa-skin"]
  next unless skin.is_a?(Hash) && page.output.include?('id="site-header"')
  # The catalog image shows the skin alone, with Bootstrap selected.
  if page.data["skin_preview_image"]
    page.output = page.output.sub(
      /<a class="nav-link"( href="[^"]+"><span>Bootstrap<\/span><\/a>)/,
      '<a class="nav-link active fw-bold" aria-current="page"\1'
    )
    next
  end

  current = skin["skin"]
  options = skins.map do |name|
    %(<option value="#{name}"#{' selected' if name == current}>#{name}</option>)
  end.join
  picker = <<~HTML
    <div class="container">
      <nav class="d-flex flex-wrap align-items-center gap-3 py-5 border-bottom" aria-label="Skin previews">
        <label for="skin-preview">Skin</label>
        <select class="form-control w-auto" id="skin-preview">#{options}</select>
        <a href="#{preview_path}/">All skins</a>
      </nav>
    </div>
    <script type="module">
      document.getElementById("skin-preview").addEventListener("change", (event) => {
        const current = "#{preview_path}/#{current}/";
        const destination = new URL(window.location.href);
        if (!destination.pathname.startsWith(current)) return;
        destination.pathname = `#{preview_path}/${event.currentTarget.value}/${destination.pathname.slice(current.length)}`;
        window.location.assign(destination.href);
      });
    </script>
  HTML
  page.output = page.output.sub(%r{</header>}) { "</header>\n#{picker}" }
end

# The index lists every skin with links to its pages, on Bootstrap's defaults.
# Its cleanup clears the previous previews, so it is built first.
index = Jekyll::Site.new(Jekyll.configuration(
  "config" => config_files,
  "source" => root,
  "destination" => destination,
  "baseurl" => preview_path,
  "url" => url,
  # The site's Home and About links have no page among the previews.
  "navbar" => { "nav" => [] },
  # The color mode button then shows in a navbar without a menu.
  "chulapa-skin" => { "use-dual-mode" => true },
  "unpublished" => true,
  "quiet" => true
))
index.read
index.pages.select! { |page| page.path == "test/skins/index.html" || page.path.start_with?("assets/") }
index.pages.find { |page| page.path == "test/skins/index.html" }.data["permalink"] = "/"
index.static_files.select! { |file| file.relative_path.start_with?("/assets/") }
index.posts.docs.clear
index.docs_to_write.clear
index.render
index.cleanup
index.write
Jekyll::StaticFile.reset_cache

skins.each do |skin|
  navbar_items = [
    { "title" => "Bootstrap", "url" => "/" },
    { "title" => "Components", "url" => "/test/article/sink/" },
    { "title" => "Hero", "url" => "/test/headers/hero/" },
    { "title" => "Tags", "url" => "/test/tags/" }
  ]
  # A submenu with the current page, for the menu contrast checks.
  unless catalog_images
    navbar_items << {
      "title" => "More",
      "child" => [{ "title" => "Skin home", "url" => "/" }]
    }
  end
  config = Jekyll.configuration(
    "config" => config_files,
    "source" => root,
    "destination" => File.join(destination, skin),
    "baseurl" => "#{preview_path}/#{skin}",
    # scripts/preview-test.mjs passes the URL for the configured test port.
    "url" => url,
    "skin_preview_path" => preview_path,
    "chulapa-skin" => { "skin" => skin, "use-dual-mode" => true },
    # Links between the four preview pages of the skin.
    "navbar" => { "nav" => navbar_items },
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
  preview = site.pages.find { |page| page.path == "test/skins/preview.html" }
  preview.data.merge!(preview_catalog.fetch(skin).slice("title", "subtitle"))
  # The sink's images and galleries and the index cards read the fixture photos.
  site.static_files.select! { |file| file.relative_path.start_with?("/assets/", "/test/assets/", "/test/_fixtures/") }
  site.docs_to_write.clear
  # jekyll-paginate writes the blog fixture's pages.
  site.generate
  site.render
  site.cleanup
  # Each skin writes the same source assets to a different destination.
  Jekyll::StaticFile.reset_cache
  site.write
end
