// Splits the published llms-full.txt into one document per page. The site
// already builds that file from the Diátaxis series, so a new page joins the
// index without another list to maintain.
import { createHash } from "node:crypto";

export const SITE = "https://dieghernan.github.io/chulapa2/";

const PAGE = /\n---\n\n# (?<title>[^\n]+)\n\n(?<subtitle>[^\n]*)\n\nSection: (?<section>[^\n]+)\nURL: (?<url>\S+)\n/g;

const FENCE = /^(`{3,}|~{3,})[^\n]*\n[^]*?^\1[ \t]*$/gm;

// Prose only: code keeps its examples as written. Page widgets and Liquid tags
// say nothing to a reader, and a relative link means nothing outside its page.
function cleanProse(text, url) {
  return text
    .replace(/^<(?:div|output|link|script|style)\b[^]*?(?=\n\n|$(?![^]))/gm, "")
    .replace(/^\{%.*%\}$/gm, "")
    .replace(/`[^`\n]+`|\]\((?!https?:|mailto:)([^)\s]+)\)/g, (match, target) =>
      target && URL.canParse(target, url) ? `](${new URL(target, url).href})` : match)
    .replace(/\n{3,}/g, "\n\n");
}

export function cleanPage(text, url) {
  let clean = "", end = 0;
  for (const fence of text.matchAll(FENCE)) {
    clean += cleanProse(text.slice(end, fence.index), url) + fence[0];
    end = fence.index + fence[0].length;
  }
  return (clean + cleanProse(text.slice(end), url)).trim();
}

export function splitDocs(source) {
  const text = source.replaceAll("\r\n", "\n");
  const pages = [...text.matchAll(PAGE)];
  return pages.map((match, index) => {
    const { title, subtitle, section, url } = match.groups;
    const slug = url.startsWith(`${SITE}docs/`) ? url.slice(`${SITE}docs/`.length) : "";
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Unexpected documentation address: ${url}`);
    const body = cleanPage(text.slice(match.index + match[0].length, pages[index + 1]?.index), url);
    const content = `# ${title}\n\n${subtitle}\n\n${body}\n`;
    // The key carries the content's hash. Comparing keys is then enough to
    // know what changed, with no manifest to store.
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 12);
    return { slug, title, section, url, content, key: `${slug}.${hash}.md` };
  });
}
