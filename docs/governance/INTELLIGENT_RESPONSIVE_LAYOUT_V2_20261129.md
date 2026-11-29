# Intelligent responsive layout v2 — acceptance protocol

Owner-authorized scope: all published and packaged HTML surfaces, including newsroom pages, student and customer shells, public products, journals and payment interfaces. Preserve all original URLs, copy, product identity, prices, permissions, newsroom engine and publishing data. Only the common adaptive stylesheet and release assembly/QA change.

- CSS-only adaptive layer, final stylesheet cascade, logical RTL/LTR sizing, viewport height and width media queries, content-derived cache version. No device-sniffing, added tracking or global overflow suppression.
- All packaged document routes in Chromium, including both newsroom indexes and all articles, across 27 viewports (280px phone to 7680px 8K); reload-free resize checks. Exact Yandex machine verification proof excluded from UI certification, not from deployment.
- Firefox and WebKit on the matched representative route set, including both newsroom indexes, products, journal, public/unauthenticated private shells and checkout. This does not imply full cross-browser route coverage, real-device certification, authenticated administrative workflows or live payment tests.
- Eight sharded Chromium jobs and two cross-browser jobs; require both individual success and aggregate evidence for the exact immutable source SHA. A missing route, incomplete viewport, failed job or missing evidence is not a pass.
- Existing one-click deploy action unchanged. No production mutation by the certification workflow. Keep newsroom source and the existing news freeze guard intact; the shared responsive CSS is explicitly owner-authorized.
- No assertion of passing the new matrix before the completed aggregate artifact exists. Verify live exact SHA and representative physical devices after owner-controlled publication.
