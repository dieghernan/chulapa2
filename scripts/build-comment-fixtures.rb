require "jekyll"

root = File.expand_path("..", __dir__)
destination = File.join(root, ENV.fetch("CHULAPA2_TEST_SITE", "_site_test"), "test", "comments")
url = ENV.fetch("CHULAPA2_TEST_URL", "http://127.0.0.1:4173")

variants = {
  "custom-empty" => { "provider" => "custom" },
  "custom" => { "provider" => "custom" },
  "disfora" => { "provider" => "disfora" },
  "disfora-options" => {
    "provider" => "disfora",
    "disfora" => {
      "verification_token" => 'verify"&fixture',
      "ratings" => true,
      "floating_button" => true,
      "floating_button_position" => "bottom-left",
      "lang" => "en",
      "theme_styles" => false
    }
  }
}

variants.each do |variant, comments|
  config = Jekyll.configuration(
    "config" => File.join(root, "test/_config.yml"),
    "source" => root,
    "destination" => File.join(destination, variant),
    "baseurl" => "/chulapa2/test/comments/#{variant}",
    "url" => url,
    "comments" => comments,
    "quiet" => true
  )
  site = Jekyll::Site.new(config)
  if variant == "custom"
    site_includes = File.join(root, "test/_comments/_includes")
    theme_includes = site.includes_load_paths
    site.define_singleton_method(:includes_load_paths) { [site_includes, *theme_includes] }
  end
  site.read
  stylesheet = site.pages.find { |page| page.relative_path == "assets/css/main.scss" }
  site.pages.clear
  site.pages << stylesheet
  site.posts.docs.clear
  site.static_files.clear

  pages = {
    "/" => {},
    "/enabled/" => { "show_comments" => true, "lang" => "es" },
    "/disabled/" => { "show_comments" => false },
    "/pinned/" => {
      "show_comments" => true,
      "disfora_ratings" => false,
      "canonical_url" => "https://example.com/seo/",
      "disfora_page_url" => "/original/?topic=one&view=all#comments"
    }
  }
  pages.each do |permalink, data|
    page = Jekyll::PageWithoutAFile.new(site, root, permalink.delete_prefix("/"), "index.html")
    page.data.merge!("layout" => "default", "title" => "Comments fixture", "permalink" => permalink)
    page.data.merge!(data)
    page.content = "<p>Comments fixture content.</p>"
    site.pages << page
  end
  site.render
  site.write
end
