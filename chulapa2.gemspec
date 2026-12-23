# frozen_string_literal: true

# Loads this checkout as a gem-based theme, so the site in docs/ always builds
# against the current theme. The file list leaves out the site, the
# development fixtures and the test kitchen sink in _includes/demos.
Gem::Specification.new do |spec|
  spec.name = "chulapa2"
  spec.version = "0.1.0.alpha2.dev"
  spec.authors = ["dieghernan"]
  spec.summary = "A Jekyll theme built on Bootstrap 6."
  spec.homepage = "https://github.com/dieghernan/chulapa2"
  spec.license = "MIT"
  spec.metadata["plugin_type"] = "theme"

  spec.files = Dir.chdir(__dir__) do
    Dir.glob("{_data,_includes,_layouts,_sass,assets}/**/*").select { |file| File.file?(file) }
      .reject { |file| file.start_with?("_includes/demos/") } + %w[CHANGELOG.md LICENSE README.md]
  end

  spec.add_runtime_dependency "jekyll", "~> 4.3"
  # Liquid 4.0.4 requires bigdecimal without declaring it. Ruby 3.4 no longer
  # loads it by default. 3.1 ships with Ruby 3.3 and 3.4, so no build is needed.
  spec.add_runtime_dependency "bigdecimal", ">= 3.1"
end
