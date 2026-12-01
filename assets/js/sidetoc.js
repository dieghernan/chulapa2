// The side table of contents cuts long section titles at two lines in its
// column. A cut entry shows its full title as a tooltip.
for (const link of document.querySelectorAll("#sidetoc a")) {
  new ResizeObserver(() => {
    if (link.scrollHeight > link.clientHeight + 1) link.title = link.textContent.trim();
    else link.removeAttribute("title");
  }).observe(link);
}
