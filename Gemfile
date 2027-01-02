source "https://rubygems.org"

# The development fixtures in test/. The public site has its own docs/Gemfile.

gem "jekyll", "4.4.1"

# Load v2 only in its own fixture process.
gem "jekyll-paginate-v2", "~> 3.0", require: false

group :jekyll_plugins do
  # chulapa's blog index pagination: paginate, paginate_path and paginator.
  gem "jekyll-paginate", "~> 1.1"
  # sitemap.xml, as in chulapa, which also feeds the 404 page's suggestion.
  gem "jekyll-sitemap", "~> 1.4"
end

# Hard dependencies
gem 'wdm', '>= 0.1.0', platforms: :windows

# Liquid requires bigdecimal without declaring it (issue #207).
gem "bigdecimal"
