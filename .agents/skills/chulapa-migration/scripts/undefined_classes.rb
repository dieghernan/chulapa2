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
CLASS_NAME = /\.((?:\\\h{1,6}\s?|\\.|[\w-]|[^\x00-\x7F])+)/

$unread = {}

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

# Imports are absolute URLs of font services, which define no classes.
def stylesheet(href, folder, site_host)
  uri = URI(href.start_with?("//") ? "https:#{href}" : href)
  key = uri.host && uri.host != site_host ? uri.to_s : local_file(uri.path, folder)
  @stylesheets ||= {}
  @stylesheets[key || href] ||= defined_classes(uri.host && uri.host != site_host ? download(key) : read(key || href))
rescue StandardError => e
  $unread[href] = e.message
  Set.new
end

def attribute(tag, name)
  tag[/\s#{name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/im] && ($1 || $2 || $3)
end

pages = Dir.glob("#{BUILD}/**/*.html").sort
abort "No HTML files in #{BUILD}" if pages.empty?

found = Hash.new { |hash, name| hash[name] = [] }
pages.each do |file|
  html = read(file).gsub(/<!--.*?-->/m, "")
  inline = html.scan(%r{<style\b[^>]*>(.*?)</style>}mi).flatten
  html = html.gsub(%r{<(script|style|pre)\b.*?</\1>}mi, "")
  tags = html.scan(/<[a-z][^\s>]*(?:"[^"]*"|'[^']*'|[^'">])*>/i)
  links = tags.grep(/\A<link\b/i)
  canonical = links.find { |tag| attribute(tag, "rel") == "canonical" }
  site_host = canonical && URI(attribute(canonical, "href")).host
  sheets = links.select { |tag| attribute(tag, "rel").to_s.split.include?("stylesheet") && attribute(tag, "href") }

  styled = inline.map { |css| defined_classes(css) }
  styled += sheets.map { |tag| stylesheet(attribute(tag, "href"), File.dirname(file), site_host) }
  used = tags.flat_map { |tag| attribute(tag, "class").to_s.split }.uniq
  used.each do |name|
    found[name] << file unless name.match?(IGNORED) || styled.any? { |names| names.include?(name) }
  end
end

puts "#{pages.size} pages, #{found.size} classes without a style"
found.sort_by { |name, files| [-files.size, name] }.each do |name, files|
  puts "#{name}\t#{files.size} pages\t#{files.first.delete_prefix("#{BUILD}/")}"
end

unless $unread.empty?
  warn "Could not read these stylesheets, so the list may name classes they define:"
  $unread.each { |href, message| warn "  #{href}: #{message}" }
  exit 1
end
