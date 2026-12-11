# frozen_string_literal: true

# Loads this checkout as a gem-based theme, so the site in docs/ always builds
# against the current theme. The file list leaves out the site, the
# development fixtures and the test kitchen sink in _includes/demos.
Gem::Specification.new do |spec|
  spec.name = "chulapa2"
  spec.version = "0.0.0"
  spec.authors = ["dieghernan"]
  spec.summary = "A Jekyll theme built on Bootstrap 6."
  spec.homepage = "https://github.com/dieghernan/chulapa2"
  spec.license = "MIT"
  spec.metadata["plugin_type"] = "theme"

  spec.files = Dir.chdir(__dir__) do
    Dir.glob("{_data,_includes,_layouts,_sass,assets}/**/*").select { |file| File.file?(file) }
      .reject { |file| file.start_with?("_includes/demos/") } + %w[LICENSE README.md]
  end

  spec.add_runtime_dependency "jekyll", "~> 4.3"
  spec.add_runtime_dependency "bigdecimal", "~> 4.1"
end
