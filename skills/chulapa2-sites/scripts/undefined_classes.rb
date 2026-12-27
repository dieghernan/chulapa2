# frozen_string_literal: true

# Lists the classes in a built site that no stylesheet of their page defines.
# Usage: ruby undefined_classes.rb BUILD_FOLDER

require "net/http"
require "set"
require "uri"

BUILD = File.expand_path(ARGV.fetch(0) { abort "Usage: ruby undefined_classes.rb BUILD_FOLDER" })
abort "Not a folder: #{BUILD}" unless File.directory?(BUILD)

# Names that never need a style: code languages and microformats. Bootstrap 4
# spacing and sizing classes, such as p-md-3 and h-auto, are not microformats.
IGNORED = /\A(?:language-.+|highlighter-rouge|(?:h|p|u|dt|e)-(?!auto\z|(?:sm|md|lg|xl|xxl)-)[a-z].*)\z/
# Names without a style that chulapa2 writes for its scripts, skins and tests.
# List them one by one: other chulapa-* names can be classes that it retired.
THEME_HOOKS = %w[
  archive citation citation-text cloudcategory cloudtag indexcards pagination-inner
  search-all search-dialog search-toggle series series-nav simplelist-item
].to_set { |name| "chulapa-#{name}" }
CLASS_NAME = /\.((?:\\\h{1,6}\s?|\\.|[\w-]|[^\x00-\x7F])+)/

# Comments and the contents of scripts and code blocks match first, so the tags
# written inside them do not count.
TOKEN = %r{<!--.*?-->|<style\b[^>]*>(?<css>.*?)</style>|<(?<raw>script|pre)\b.*?</\k<raw>>|(?<tag><[a-z](?:"[^"]*"|'[^']*'|[^'">])*>)}mi

STYLESHEETS = {}
UNREAD = {}

def download(url, redirects = 3)
  response = Net::HTTP.get_response(URI(url))
  case response
  when Net::HTTPSuccess then response.body.force_encoding("UTF-8").scrub
  when Net::HTTPRedirection
    raise "too many redirects" if redirects.zero?

    download(URI.join(url, response["location"]).to_s, redirects - 1)
  else raise "HTTP #{response.code}"
  end
end

def read(path)
  File.read(path, encoding: "UTF-8").scrub
end

# The file in the build for a URL path, with or without the site's baseurl.
def local_file(path, folder)
  return File.expand_path(path, folder) unless path.start_with?("/")

  parts = path.split("/").reject(&:empty?)
  parts.each_index.map { |i| File.join(BUILD, *parts.drop(i)) }.find { |file| File.file?(file) }
end

# Only class names in selectors count, so drop comments, strings and values.
def defined_classes(css)
  css = css.gsub(%r{/\*.*?\*/}m, "").gsub(/url\([^)]*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/m, "")
  css.scan(/([^{};]*)\{/).flatten.flat_map { |selector| selector.scan(CLASS_NAME).flatten }.to_set do |name|
    name.gsub(/\\(\h{1,6})\s?/) { [$1.hex].pack("U") }.gsub(/\\(.)/, '\1')
  end
end

# The CSS of a stylesheet, from the build when the address is the site's own.
# Without a canonical link, the site's host is unknown, so the build goes first.
def stylesheet_text(uri, folder, site_host)
  own = [nil, site_host].include?(uri.host)
  local = local_file(uri.path, folder) if own || site_host.nil?
  return read(local) if local

  own ? raise("not in the build") : download(uri.to_s)
end

# Imports are absolute URLs of font services, which define no classes.
def stylesheet(href, folder, site_host)
  uri = URI(href.start_with?("//") ? "https:#{href}" : href)
  key = uri.host || href.start_with?("/") ? href : [folder, href]
  STYLESHEETS[key] ||= defined_classes(stylesheet_text(uri, folder, site_host))
rescue StandardError => e
  UNREAD[href] = e.message
  Set.new
end

def attribute(tag, name)
  tag[/\s#{name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/im] && ($1 || $2 || $3)
end

# The class names that each stylesheet and style element of a page defines.
def page_styles(file, inline, tags)
  links = tags.grep(/\A<link\b/i)
  canonical = links.find { |tag| attribute(tag, "rel") == "canonical" }
  site_host = canonical && URI(attribute(canonical, "href")).host
  # A script can fill in the address of a stylesheet that has none.
  hrefs = links.select { |tag| attribute(tag, "rel").to_s.split.include?("stylesheet") }
               .filter_map { |tag| attribute(tag, "href") }
  inline.map { |css| defined_classes(css) } + hrefs.map { |href| stylesheet(href, File.dirname(file), site_host) }
end

def class_names(tags)
  tags.flat_map { |tag| attribute(tag, "class").to_s.split }.uniq
end

def needs_style?(name)
  !name.match?(IGNORED) && !THEME_HOOKS.include?(name)
end

def undefined_classes(file)
  tokens = read(file).to_enum(:scan, TOKEN).map { Regexp.last_match }
  tags = tokens.filter_map { |token| token[:tag] }
  styles = page_styles(file, tokens.filter_map { |token| token[:css] }, tags)
  class_names(tags).select { |name| needs_style?(name) && styles.none? { |names| names.include?(name) } }
end

pages = Dir.glob("#{BUILD}/**/*.html").sort
abort "No HTML files in #{BUILD}" if pages.empty?

found = Hash.new { |hash, name| hash[name] = [] }
pages.each { |file| undefined_classes(file).each { |name| found[name] << file } }

puts "#{pages.size} pages, #{found.size} classes without a style"
found.sort_by { |name, files| [-files.size, name] }.each do |name, files|
  puts "#{name}\t#{files.size} pages\t#{files.first.delete_prefix("#{BUILD}/")}"
end

unless UNREAD.empty?
  warn "Could not read these stylesheets, so the list may name classes they define:"
  UNREAD.each { |href, message| warn "  #{href}: #{message}" }
  exit 1
end
