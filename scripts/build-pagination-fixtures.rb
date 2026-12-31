require "jekyll"

# Load only v2. The CLI loads the classic plugin from the Gemfile, and
# Jekyll ignores a null YAML override for the classic paginate setting.
config = Jekyll.configuration(
  "config" => %w[test/_config.yml test/_archive.yml test/_paginate-v2.yml],
  "destination" => File.join(ENV.fetch("CHULAPA2_TEST_SITE", "_site_test"), "test", "v2"),
  "baseurl" => "/chulapa2/test/v2",
  "url" => ENV.fetch("CHULAPA2_TEST_URL", "http://127.0.0.1:4173"),
  "disable_disk_cache" => true,
  "quiet" => true
)
config.delete("paginate")
Jekyll::Site.new(config).process
