// Bootstrap creates a carousel on its first use, or on load when it plays
// automatically. Create the ones that stop at their ends now, so their
// previous and next buttons start disabled where there is nothing to show.
const bundle = document.querySelector("script[data-bootstrap-bundle]");
const carousels = document.querySelectorAll('.carousel[data-bs-ends="stop"]');
if (bundle && carousels.length > 0) {
  const { Carousel } = await import(bundle.src);
  for (const carousel of carousels) Carousel.getOrCreateInstance(carousel);
}
