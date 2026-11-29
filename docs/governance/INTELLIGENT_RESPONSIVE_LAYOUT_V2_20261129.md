# Intelligent responsive layout v3 — acceptance protocol

Owner-authorized scope: all published and packaged HTML surfaces, including newsroom pages, student and customer shells, public products, journals and payment interfaces. Preserve all original URLs, copy, product identity, prices, permissions, newsroom engine and publishing data. Only the common adaptive stylesheet and release assembly/QA change.

- CSS-only adaptive layer, final stylesheet cascade, logical RTL/LTR sizing, viewport height and width media queries, content-derived cache version. No device-sniffing, added tracking or global overflow suppression.
- All packaged document routes in Chromium, including both newsroom indexes and all articles, across 27 viewports (280px phone to 7680px 8K); reload-free resize checks. Exact Yandex machine verification proof excluded from UI certification, not from deployment.
- Firefox and WebKit on the matched representative route set, including both newsroom indexes, products, journal, public/unauthenticated private shells and checkout. This does not imply full cross-browser route coverage, real-device certification, authenticated administrative workflows or live payment tests.
- Eight sharded Chromium jobs and two cross-browser jobs; require both individual success and aggregate evidence for the exact immutable source SHA. A missing route, incomplete viewport, failed job or missing evidence is not a pass.
- Existing one-click deploy action unchanged. No production mutation by the certification workflow. Keep newsroom source and the existing news freeze guard intact; the shared responsive CSS is explicitly owner-authorized.
- No assertion of passing the new matrix before the completed aggregate artifact exists. Verify live exact SHA and representative physical devices after owner-controlled publication.


## Revision 4 — 29 November 2026

The 29 November browser matrix exposed two distinct defects: (1) legacy role, bookstore and JHELA shell selectors retained narrower max-width values because their specificity exceeded the additive v3 selectors; (2) three approved JREI API catalogue pages in the browser route inventory did not expose the computed adaptive stylesheet marker. The release assembler now re-scans the completed public artifact immediately before adaptive stylesheet injection and audits that final inventory. Wide-shell rules explicitly override legacy max-width caps without changing page content, URLs, checkout logic, news content or private API behaviour. The three API catalogue pages also carry a defensive source-level stylesheet reference. The full responsive matrix must pass again before deployment.


## Revision 5 — 29 November 2026

The failed Chromium matrix identified a common cause across Persian and English private dashboards: the sidebar offsets the workspace, but the previous wide-shell rule sized its child main element against the viewport. At 1280px this produced a 1493px document width. The new rule sizes only the direct main child against the remaining workspace width, preserving the sidebar and responsive gutter. The adaptive stylesheet revision marker and browser assertion are advanced together to revision 4, including the three JREI API catalogue pages. The WebKit sample also reported local JSON fetch exceptions on the static test server; these remain a separate item to investigate and must not be hidden by relaxing the page-error assertion.
