# Loading and layout stability

Baseline for [#347](https://github.com/dieghernan/chulapa2/issues/347), January 1, 2027. Local fixtures use [64e7c1d74](https://github.com/dieghernan/chulapa2/tree/64e7c1d74). Published pages include site overrides and can change independently. These are lab observations. Repeat comparisons on the same machine before attributing timing differences to a change.

## Test conditions

Use the [test guide](../test/README.md) to start the preview. The local runs used port 4397. For the Fuse size check, build with test/_config.yml and test/_search.yml, include unpublished pages and set the base URL to /chulapa2/test/search-fuse. For Algolia add test/_algolia.yml and use /chulapa2/test/search-algolia. Append /test/search/ to each base URL.

Playwright used fresh Chromium 161.0.8219.4 contexts at 390 × 844 CSS pixels, DPR 2, mobile emulation, 4× CPU slowdown, 40 ms latency, 10 Mbps down and 5 Mbps up. Desktop used 1440 × 844, DPR 1 and no throttling. Observe buffered layout shifts without recent input and the latest LCP entry through 4.2 seconds after DOMContentLoaded unless specified below. Use a cold cache. Single loads are diagnostic samples. Repeat each comparison five times before and after a fix.

## Gallery traffic

[COVID-19](https://dieghernan.github.io/COVID19/Galeria) already replaces the [theme script](../assets/js/gallery-images.js) with an empty module and reserves square previews. Restore the theme module with a browser response override. For the geometry control, inject `img.chulapa-masonry-img { aspect-ratio: auto !important }` before the closing head tag. Keep the original eager images. At 10.5 seconds after load, check that scrollY is zero, count requests under /assets/png/ and sum their Resource Timing transferSize values. One load per combination.

| Loading policy | Preview ratio | Maps | Bytes |
| --- | --- | ---: | ---: |
| Theme | Auto | 179 | 7,377,527 |
| Theme | 1:1 | 179 | 7,377,527 |
| Native lazy loading | Auto | 93 | 3,674,616 |
| Native lazy loading | 1:1 | 38 | 1,886,550 |

With space reserved, keeping distant images lazy cut traffic by 74.4%. Without reserved space, native loading still fetched 93 maps. Test mixed proportions, rapid scrolling, deep links and PhotoSwipe before changing masonry. Keep carousel navigation and article loading from [#291](https://github.com/dieghernan/chulapa2/pull/291) and [#292](https://github.com/dieghernan/chulapa2/pull/292) under separate tests.

## Search

[One World](https://dieghernan.github.io/search.html) uses Algolia. A cold Chrome DevTools Fast 4G trace at the mobile viewport with 4× CPU slowdown reported CLS 0.1087. The footer and attribution paragraph accounted for 0.1077 at 2,519 ms. The result heading became LCP at 2,585 ms, including 168 ms to first byte and 2,417 ms of render delay. DevTools estimated 221 ms of potential LCP savings from blocking requests including site-specific resources.

A separate default mobile Lighthouse 13.9.1 run with `--only-categories=performance` scored 50/100 with LCP 4.77 s, CLS 0.119 and total blocking time 1,584 ms. Profile long tasks in isolation before assigning that cost to the theme. The simulated timings are not directly comparable to the trace.

| Playwright sample | Largest individual shift | LCP (ms) | LCP element |
| --- | ---: | ---: | --- |
| Empty query, mobile | 0.107 | 4,088 | Heading |
| Empty query, desktop | 0.101 | 1,144 | Heading |
| [maps](https://dieghernan.github.io/search.html?q=maps), mobile | 0.182 | 2,280 | Paragraph |

All three samples moved the footer and paragraph. Check initial space with and without a query. Static local suggestions alone cannot fix the Algolia case. See [#203](https://github.com/dieghernan/chulapa2/issues/203).

On the local Algolia page, intercept the search POST and return one hit titled Tapas dish with URL /abc and nbHits set to 1. Return HTTP 503 for error. Enter tapas, dispatch input and call form.requestSubmit() synchronously. Wait 600 ms, enter error and wait another 600 ms. The mock recorded an empty query, tapas twice and error. The unavailable message appeared alongside the old Tapas dish link. These are mock calls, not billing data.

The empty Fuse page fetched the complete 88-document search.json within 1.3 seconds of load (31,432 decoded bytes, 31,732 transfer bytes from Jekyll). The [search module](../assets/js/chulapa_search.js) takes four suggestions from that response. Measure larger indexes before introducing another resource.

### Search changes in [#348](https://github.com/dieghernan/chulapa2/pull/348)

On the 88-document Fuse fixture, the four initial suggestions occupy 1,013 bytes compared with 31,432 bytes for the full JSON (96.8% less before typing, uncompressed). Opening search and then typing also costs one small request compared with fetching the index immediately. A direct query skips the suggestions. Custom indexes keep supplying their own suggestions.

The search layout reserves 80svh for the form, results and attribution when scripting is enabled. Bootstrap's `mt-auto` keeps the attribution near the bottom for short lists. This can put the attribution just below the fold. A fixed number of placeholder cards would not match both short and long lists.

For the comparison, use the local Algolia fixture at 390 × 844 and 1440 × 844 in Chromium without throttling. Delay the mock by 600 ms. Return four suggestions for the empty query and either 40 or zero matches for `?q=maps`. Each hit has a unique URL, a short heading and a one-sentence excerpt. Disable the 80svh rule for the control. Sum unexpected layout shifts through 850 ms after load. The table gives the median of five loads per cell. These short measurements isolate layout changes and do not predict production performance.

| Results | Mobile control | Mobile updated | Desktop control | Desktop updated |
| --- | ---: | ---: | ---: | ---: |
| Four suggestions | 0.0254 | 0 | 0.0070 | 0 |
| 40 matches | 0.1357 | 0.0267 | 0.1244 | 0.0147 |
| No matches | 0.0021 | 0 | 0.0007 | 0 |

Clear the input timer on submit and track the pending request per box to avoid issuing an identical query twice. A newer request supersedes the earlier response. The browser still completes the earlier fetch. This preserves shared suggestion requests and avoids a cancellation path.

## Mobile navigation

Alternate the [remote home page](https://dieghernan.github.io/chulapa2-remote/) and [Components](https://dieghernan.github.io/chulapa2-remote/sink) five times. Click the floating menu toggle targeting #chulapa-fab-menu 2.6 seconds after DOMContentLoaded. Observe Event Timing with a 16 ms threshold, take the longest duration with an interaction ID and verify the dialog opens within 800 ms.

| Page | Opening durations (ms) | Median (ms) |
| --- | --- | ---: |
| Home | 272, 368, 368, 216, 200 | 272 |
| Components | 632, timeout, 424, 400, 360 | 412 |

One click timed out after three seconds and is excluded from the median. Other lab work overlapped some runs. These samples cover the floating dialog, not the standard drawer or field INP. The isolated measurements below separate these costs.

### Isolated menu measurements

Use the default test configuration with test/_navbar-overflow.yml and test/_search.yml. Build a second copy with test/_navbar-fab.yml added. Include unpublished pages. In each build compare /test/article/untitled/ with the root Bootstrap component demo. The local demo differs from the published Components page. Both builds use the same menu links.

Use Chromium 161.0.8219.4 at 390 × 844, DPR 2, touch input and 4× CPU slowdown. Leave the network unthrottled. Reuse one browser context, wait for DOMContentLoaded, document.fonts.ready and another 500 ms, then tap the center of the toggle. Alternate the four cases five times. All 20 dialogs opened.

| Menu | Page | DOM elements | Interaction (ms) | Script (ms) | Style (ms) | Layout (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Floating | Short article | 155 | 112 | 14 | 103 | 7 |
| Floating | Component demo | 1,523 | 616 | 15 | 554 | 14 |
| Drawer | Short article | 156 | 136 | 15 | 62 | 6 |
| Drawer | Component demo | 1,524 | 632 | 17 | 557 | 15 |

Interaction is the longest Event Timing duration with a nonzero interaction ID per tap. The last three columns use CDP Performance.getMetrics deltas from just before the tap until 450 ms after the tap command returned. Each column gives its own median. The counters include work after the first paint and cannot be summed to reconstruct the interaction.

A separate DevTools timeline trace on the component demo recorded two large style updates during the click. In Bootstrap 6.0.0-alpha.2, DialogBase._showElement calls showModal(), then lockScroll measures the root around the dialog-open class change.

| Trace | Modal opening (ms / elements) | Scroll lock (ms / elements) |
| --- | ---: | ---: |
| Floating | 393 / 1,158 | 110 / 1,452 |
| Drawer | 325 / 1,150 | 108 / 1,448 |
| Floating without navbar.js | 373 / 1,158 | 114 / 1,452 |
| Floating with reduced motion | 337 / 1,150 | 109 / 1,452 |

These single traces locate work. They do not measure savings from disabling a feature. In a separate control, append a plain dialog with one word to the component demo, open it and read the root offsetWidth. Five runs gave median synchronous times of 135 ms with showModal() and 6 ms with show(). The latter leaves the background interactive. Keep modal focus behavior, scroll locking and Escape handling. Neither shortening the 800 ms reveal nor rewriting navbar.js addresses the two large style updates.

Disabling the theme stylesheet did not remove the cost. In a separate five-pair run, the plain modal took a median 418 ms with the theme and 443 ms without it. Compare within each run only, as timings varied between sessions.

A browser-only experiment applied `content-visibility: auto` and `contain-intrinsic-block-size: auto 750px` to direct sections of #bootstrap-kitchen-sink. In five alternating pairs the floating menu median fell from 672 to 328 ms. The #forms link still landed within one pixel of its target, but the document height went from 7,330 to 13,707 px during that jump. The control stayed at 19,618 px. Keep the existing layout. A section height chosen for one demo is unreliable for arbitrary site content.

## Fonts and optional code

- [GIFs](https://dieghernan.github.io/gifs/) requested 776 bytes of Comfortaa CSS. Google font files came from Fira Sans and Fira Code. No Comfortaa font file appeared during the sample.
- [Laurel examples](https://dieghernan.github.io/codigospostales/ejemplos/) showed zero shifts in two alternating pairs with fonts.gstatic.com allowed and blocked. The earlier 0.259 in [#346](https://github.com/dieghernan/chulapa2/issues/346) remains unconfirmed here. Repeat with delayed font responses before changing fallback metrics.
- Running `npx modern-web-guidance@latest legacy-scan . --json` returned seven matches in the Bootstrap demo and three CSS parse errors. The scan does not measure runtime cost. Compare [script inclusion](../_includes/components/scripts.html) with the actual selectors on plain preformatted blocks and non-lazy frames before narrowing the conditions.
