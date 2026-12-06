// Native disclosures draw their chevron in the summary's ::before.
export const markerTransform = (summary) =>
  summary.evaluate((element) => getComputedStyle(element, "::before").transform);
