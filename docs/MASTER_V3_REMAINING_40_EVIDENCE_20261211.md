# Master V3 — remaining 40 actions, engineering evidence ledger
Date: 2026-12-11. Source candidate 21caedd95b44665e37cd90adad5766a09c6d78ca before this document. No production deployment. Status labels distinguish source implementation, observations and acceptance; a source change is not a production PASS.

| ID | Action | Evidence / state |
|---|---|---|
| 01 | Resolve technical warnings | Prior master audit passed with P0=0, P1=0; P2=33, mostly private account/checkout/assessment heading semantics. Protected surfaces not modified. Public image priorities corrected on five pages. Final audit pending. |
| 02 | CSS and JS performance | Added only calculator-scoped controls and a small deferred local calculator script. Existing large public and protected resource bundles still require coverage profiling and visual/functional regression before restructuring. No measured speed claim. |
| 03 | Images, fonts, cache | Earlier five public image priorities fixed; five further editorial pages corrected in this batch. Existing cache policy preserved. Image/font/cache profiling pending. |
| 04 | Mobile and desktop PageSpeed | Not independently measured for candidate; production is unchanged. |
| 05 | Core Web Vitals | Field data and comparable lab baseline required. |
| 06 | WCAG 2.2 AA | Calculator labels, keyboard focus, accessible output, reduced-risk local forms added. Full human accessibility audit not performed. |
| 07 | OEE calculator | Implemented in existing weaving page, numeric example, source and invalid-input handling. |
| 08 | Spinning waste calculator | Implemented in existing spinning page. |
| 09 | Yarn count and twist calculators | Both implemented in existing spinning page; Ne explicitly cotton count. |
| 10 | Carpet grid calculator | Implemented on design page; theoretical dimensions and explicit machine limitations, not a weaving-ready pattern. |
| 11 | Energy intensity calculator | Implemented on energy page. |
| 12 | Industrial knowledge | Earlier 87 industrial pages expanded; source-linked formula examples and regional context added. Additional substantive research remains possible. |
| 13 | Kashan and Aran va Bidgol | Existing industry page enriched with trade publication reference and contextual analysis; no invented local office. |
| 14 | Real industrial case evidence | Blocked until authorized actual metrics/sample designs and publication consent. No fictitious case studies. |
| 15 | AI technical knowledge | Earlier 87 non-news catalog pages expanded; NIST generative AI profile linked on security page. |
| 16 | JREI architecture | Earlier source content expanded; further validated architecture evidence required, not a live capability claim. |
| 17 | AI Detection reference | Earlier scientific studies and false-positive examples added; an actual detector requires a separately validated multilingual benchmark and real implementation. |
| 18 | AI technology comparison | Existing pages distinguish RAG, keyword/semantic search, local AI, agents, models, vision and generation. Full empirical comparison pending. |
| 19 | Verified JREI capabilities | No new live JREI operational evidence; describe proposed scope only. |
| 20 | Tool acceptance | Added tests/jrei-industrial-calculators.test.cjs and dedicated nondeploying workflow. CI and browser acceptance pending. |
| 21 | 45 knowledge guides | Earlier structural review completed; two guides expanded with UNESCO and Think. Check. Submit. exercises. Further editorial review based on evidence, not automatic rewriting. |
| 22 | Keyword overlap | Existing intent map; actual query/page overlap needs GSC. |
| 23 | Shop and product SEO | Persian shop buying guidance added; two author-page image priorities corrected. Product-level catalogue/offer audit remains. |
| 24 | Book structured data | Existing schema must be checked against actual verified product identifiers and offers; no fabricated ISBN or inventory. |
| 25 | Academic works discovery | Earlier academic page improvements and existing author identifiers. External profile verification and eligible scholarly content indexing still need evidence. |
| 26 | Journal discovery | Author guidelines enriched with scholarly discoverability; three public journal image priorities improved. No claim of journal indexation. |
| 27 | AI crawler access | robots.txt source permits OAI-SearchBot on public paths; live crawler logs and host behavior not verified. |
| 28 | ChatGPT/Gemini discovery | Reproducible prompt protocol in existing industrial evidence ledger; no measured platform-wide citation share. |
| 29 | Perplexity/Claude/Copilot discovery | Same protocol; external observations remain. |
| 30 | Personal brand | Existing profile links and consistent canonical full name; earning real external recognition remains. |
| 31 | Competitors/backlinks | Ubersuggest overview returned DA 3, 1035 backlinks, 930 referring domains, 1009 follow, 26 nofollow, 0 edu/gov referring domains. Provider estimate only. Competitive opportunity query returned HTTP 403 daily quota; Ahrefs earlier insufficient plan. |
| 32 | Natural editorial references | Requires real independent editorial decisions and approved outreach; no fabricated links or purchased placements. |
| 33 | GSC query/page data | No connected property data. OpenSEO integration suggested; read-only connection or owner export required. |
| 34 | DNS | Prior live-news and full-preflight failed with curl code 6 (host resolution). DNS resolver ownership not accessible; no DNS edits. |
| 35 | Visual crawl | Prior run: 634 passed, 10 timed out on legacy redirects; 2532 of 2572 screenshots. Local test now verifies declared canonical and exact local destination, captures it, and leaves independent production DNS/HTTP checks unchanged. Retest pending. |
| 36 | Responsive certification | Passed on prior candidate; latest candidate must pass again. |
| 37 | All final workflows | 23 checks registered on source candidate; no final all-pass certificate. |
| 38 | Backup/recovery | Actual host backup custody and restoration evidence not independently verified. |
| 39 | Merge | PR #97 remains open, not merged. |
| 40 | Sole release | No deployment. Owner approval and exact final candidate gate required. |

References for added calculators: https://www.oee.com/calculating-oee/ ; https://www.textileindex.org/en/materials/yarns/yarn-count-systems/ ; https://www.textileschool.com/173/yarn-spinning-formulas/ . All examples are hypothetical. For Google generative search, official guidance https://developers.google.com/search/docs/fundamentals/ai-optimization-guide explicitly says llms.txt is not used by Google Search. Do not manufacture rankings, citations, customer claims, or unverified operational results.

The static preview test correction does not modify protected news files, redirect URLs, DNS configuration, existing deployment workflow, payments, or private database. New calculator CSS selectors are scoped to data-jrei-calc. No third-party browser dependencies added. Verify public build includes the new JS asset and run actual browser calculator acceptance before production. No final release recommendation until every agreed pre-release gate passes.
