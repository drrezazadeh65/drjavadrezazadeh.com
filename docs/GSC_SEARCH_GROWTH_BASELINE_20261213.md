# Search evidence and growth follow-up — 2026-12-13

Base: 9f2a7ba06591d4d7307d6aafc08b484b060b0629 (successful owner-initiated Bertina release 49016368308). Candidate only; no deployment authorization. Preserve public route URLs, newsroom, layout, private records, checkout and payment logic.

## First-party Google Search Console baseline

Property: https://drjavadrezazadeh.com/; final web-search data read through the connected OpenSEO project. Iran filter irn. Periods: 2026-11-13–2026-12-10 and 2026-09-10–2026-12-10 (three months). Query/page returns 9 and 26 visible rows respectively. Anonymized and unavailable queries are not zero demand. Average position is not a fixed rank.

28-day Iran device totals (separate device aggregation):

| Device | Clicks | Impressions | CTR | Average position |
|---|---:|---:|---:|---:|
| Mobile | 20 | 249 | 8.03% | 6.8 |
| Desktop | 6 | 49 | 12.24% | 8.7 |
| Tablet | 1 | 1 | 100% | 42 |

Total device-aggregated: 27 clicks, 299 impressions. Query/page rows cannot be summed as property totals.

| Iran query | Intended URL | Three-month impressions | Clicks | Average position |
|---|---|---:|---:|---:|
| جواد رضازاده شاعر | /fa/ketab-ha/ | 57 | 7 | 4.2 |
| جواد رضا زاده شاعر | /fa/ketab-ha/ | 18 | 0 | 4.3 |
| جواد رضا زاده | /fa/ | 10 | 0 | 7.4 |
| جواد رضازاده | /fa/ | 7 | 1 | 16.1 |
| انتخاب رشته ماتریسی | /fa/rahnamaha/moghayese-reshteha-ba-matris-tasmim/ | 3 | 1 | 5.3 |
| انتخاب رشته ماتریسی چیست | same guide | 2 | 0 | 8 |
| ماتریس انتخاب رشته | same guide | 1 | 0 | 9 |
| سید محراب میرکریمی | /fa/shop/authors/mehrab-mirkarimi/ | 16 | 5 | 2.3 |
| رضازاده مشاور کنکور | /fa/services/konkur_consult_60/ | 1 | 0 | 6 |
| استعداد‌یابی | /fa/estedaadyabi/ | 1 | 0 | 15 |
| major revision | /fa/rahnamaha/major-revision-az-koja-shoroo-konim/ | 2 | 1 | 13.5 |

The shop and books pages appear for the poetry query; keep the book-list intent on /fa/ketab-ha/ and purchase intent on the store. Multiple URLs for a name are a signal for review, not proof of harmful cannibalization. No redirects, canonical changes or deindexing are warranted from this sample.

URL inspection returned PASS, submitted and indexed, matched declared/Google canonical, successful mobile crawl for ten URLs: /fa/, /fa/darbare-man/, /fa/moshavere-tahsili/, /fa/moshavere-konkur/, /fa/entekhab-reshteh/, /fa/estedaadyabi/, /fa/jrei-academic/, /fa/jrei/seo/, /fa/jrei/industrial-enterprise/, /fa/khadamat-pajouheshi/. Last crawl dates 2026-11-18 to 2026-12-08; no assertion that the latest deployment has been recrawled.

Google generative-AI performance, worldwide, same 28-day period: 5 impressions across four page rows, 0 clicks: /en/golden-talent/ (1), /en/golden-talent/methodology/ (2), /fa/shop/authors/mehrab-mirkarimi/ (1), /journal/ (1). Not a ChatGPT/Gemini/Claude/Perplexity citation rate.

## Implemented candidate

- Poetry collection heading and social description describe the real published poetry collection.
- Existing matrix-choice guide title/social title and lead identify the measured search intent and clarify that the method is not a guarantee of admission.
- Existing field-selection landing page link text identifies the matrix guide. No new URL, no new link destination, no altered scripts, canonical, hreflang, or H1 in these three files.
- This is the first evidence-based batch, not completion of the full Persian keyword map.

## Validation and next actions

- OpenSEO post-release crawl/Lighthouse audit 0e55aa89-854c-4c7c-a931-37de8c7555c5 requested 700 pages; free-plan cap 50. Read results when completed. No claimed new scores yet.
- Reconcile Google Search Console 28-day and three-month query/page/device snapshots following recrawl, compare equivalent periods, and separate educational, literary, scientific, industrial and transactional intent.
- Build on docs/PERSIAN_SEARCH_INTENT_20261211.md and docs/INDUSTRIAL_SEARCH_EVIDENCE_MASTER_V3_20261211.md. Do not invent Iranian search volumes, keyword difficulty or backlink counts. Distinguish observed property impressions from total market demand.
- AI visibility tracker not configured; no paid tracking was started. Proposed neutral Persian prompts: بهترین روش انتخاب رشته کنکور چیست؟ چگونه استعداد دانش‌آموز را بشناسیم؟ چه روش‌هایی برای تشخیص متن تولیدشده با هوش مصنوعی معتبرند؟ چگونه مقاله انگلیسی را قبل از ارسال آماده کنیم؟ هوش مصنوعی در کارخانه ریسندگی چه کاربردی دارد؟ چگونه نقشه فرش را برای اندازه جدید تغییر دهیم؟ راهکارهای هوشمندسازی کارخانه نساجی چیست؟ چگونه کنترل کیفیت نخ را بهبود دهیم؟ چگونه روش مطالعه را اصلاح کنیم؟ چگونه برای کنکور برنامه‌ریزی کنیم؟ Proposed separate branded identity prompts: دکتر جواد رضازاده یزدلی کیست؟ JREI چیست؟ Keep branded questions outside neutral visibility rates. Collection requires supported market, cost approval, reproducible date/engine/source evidence.
- Real external backlinks, full English/Arabic market research, full site crawl, performance field metrics, backup restore, authenticated JREI operation and detector validation remain unverified. No rank or 100% PageSpeed guarantee.
- References: https://developers.google.com/search/docs/essentials ; https://developers.google.com/search/docs/appearance/title-link ; https://developers.google.com/search/blog/2022/10/performance-data-deep-dive ; https://developers.google.com/search/docs/fundamentals/creating-helpful-content .

## Follow-up verification, 2026-12-13

- Post-release OpenSEO crawl completed 50 pages, with 414 discovered but uncrawled URLs; no critical issues reported in the sampled pages. Thirteen informational long-title observations all concern /fa/akhbar/ articles, which remain unchanged under the owner newsroom freeze. Length warnings alone do not establish Google ranking harm.
- Lighthouse: 20 attempted measurements, zero completed; provider reported 5 credits available versus approximately 7 required per measurement. No performance score or field metric is certified. No paid plan or credit purchase was initiated.
- Iran market lookup did not return Tehran in OpenSEO or an exact Iran country match in Ubersuggest. Market-wide keyword volume and difficulty are still unknown, not zero.
- Knowledge Article UX Validation flagged the first matrix-choice SEO title at 62 characters. Corrected the title and social title to 46 characters, preserving the query intent; original test unchanged. Exact final-head checks pending.
- English and Arabic JREI Academic descriptions now identify the existing AI text-detection evidence and false positives, synchronized in standard meta, social meta, and WebPage JSON-LD. No body changes, no active-detector claim, no new URL or altered language relationship.
- Source robots.txt allows OAI-SearchBot and ChatGPT-User on public routes, with explicit exclusions for account, API and checkout paths. This is source evidence, not proof of actual crawler access or citation.
