source "https://rubygems.org"

gem "jekyll", "4.4.1"

group :jekyll_plugins do
  # chulapa's blog index pagination: paginate, paginate_path and paginator.
  gem "jekyll-paginate", "~> 1.1"
  # sitemap.xml, as in chulapa, which also feeds the 404 page's suggestion.
  gem "jekyll-sitemap", "~> 1.4"
  # Algolia support.
  gem 'jekyll-algolia', '~> 1.0'
end

# jekyll-algolia requires ostruct without declaring it.
gem "ostruct"

# Hard dependencies
gem 'wdm', '>= 0.1.0', platforms: :windows
