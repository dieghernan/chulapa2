// Splits the published llms-full.txt into one document per page. The site
// already builds that file from the Diátaxis series, so a new page joins the
// index without another list to maintain.
import { createHash } from "node:crypto";

export const SITE = "https://dieghernan.github.io/chulapa2/";

const PAGE = /\n---\n\n# (?<title>[^\n]+)\n\n(?<subtitle>[^\n]*)\n\nSection: (?<section>[^\n]+)\nURL: (?<url>\S+)\n/g;

export function splitDocs(source) {
  const text = source.replaceAll("\r\n", "\n");
  const pages = [...text.matchAll(PAGE)];
  return pages.map((match, index) => {
    const { title, subtitle, section, url } = match.groups;
    const slug = url.startsWith(`${SITE}docs/`) ? url.slice(`${SITE}docs/`.length) : "";
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Unexpected documentation address: ${url}`);
    const body = text.slice(match.index + match[0].length, pages[index + 1]?.index).trim();
    const content = `# ${title}\n\n${subtitle}\n\n${body}\n`;
    // The key carries the content's hash. Comparing keys is then enough to
    // know what changed, with no manifest to store.
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 12);
    return { slug, title, section, url, content, key: `docs/${slug}.${hash}.md` };
  });
}
