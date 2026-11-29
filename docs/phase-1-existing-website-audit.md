# CalcuPortal Phase 1 — Existing Website Audit

**Audit date:** 29 November 2026  
**Repository:** `kesavan-selvam-seo/calculator`  
**Audited branch / commit:** `main` / `1dd7b6cb09f16b8d09ec65d7527bba836137ad02`  
**Scope:** Repository structure, HTML landing-page inventory, navigation samples, sitemap-to-file coverage, robots.txt, and selected page metadata.  
**Important limitation:** This is a repository-based technical/content-structure audit. It does not include Google Search Console, GA4, server logs, a complete live crawl, Core Web Vitals field data, or manual review of all 725 HTML pages. Findings below are labelled accordingly.

## 1. Executive summary

CalcuPortal already has substantial content and tool sections. The immediate need is not to create every proposed category from scratch; it is to organise the existing assets, clarify navigation, identify content gaps, and then build only the missing hubs.

Repository inventory at the audited commit:

| Area | HTML index pages / files | Notes |
|---|---:|---|
| Whole site | 725 | Includes the root homepage |
| Calculators | 133 | Calculator directory plus 132 tool pages |
| Calculator categories | 10 | Category index plus 9 category pages |
| Exam Tools | 15 | Hub plus 14 nested tools / quiz pages |
| Full Forms | 465 | Hub plus 464 detail-page files; landing page links to 462 detail URLs |
| Blog | 95 | Blog hub, category hubs, and articles |
| Root-level utility / policy pages | 11 | Includes homepage, About, Contact, legal pages and primary section hubs |

The current sitemap contains **725 URLs**. All 724 non-root `index.html` paths and the root homepage have a matching sitemap URL in this repository snapshot. The sitemap therefore matches the repository page inventory at the time of this audit; this does not prove that every URL returns HTTP 200 or is indexed by Google.

## 2. Existing information architecture

### Existing top-level sections

- `/`
- `/calculators/`
- `/categories/` — calculator-category directory, not a site-wide topic directory
- `/exam-tools/`
- `/full-forms/`
- `/blog/`
- Informational / legal pages: `/about/`, `/contact/`, `/advertise/`, `/disclaimer/`, `/privacy-policy/`, `/terms-conditions/`

### Proposed hubs not found as top-level page directories

The following proposed sections are not currently present as top-level landing pages in the repository:

- `/cbse/`
- `/ncert-solutions/`
- `/jee/`
- `/neet/`
- `/aptitude/`

Some related JEE and CBSE content already exists under `/blog/education/`, and some JEE / NEET tools exist under `/exam-tools/`. These assets should be connected through new hubs rather than duplicated or moved without a migration plan.

## 3. Existing category and content inventory

### Calculator taxonomy

The repository contains nine calculator category pages:

- Date & Age
- Health & Fitness
- Finance
- Math
- Conversions
- Games
- Astrology & Numerology
- Business & Productivity
- Love & Relationship

The calculator inventory contains 132 individual tool pages plus the calculator directory. The separate `/categories/` page is specifically a calculator taxonomy; it should not be mistaken for the proposed global site architecture.

### Exam Tools

Existing hub: `/exam-tools/`

Existing child resources include JEE Main / JEE Advanced countdowns, JEE Main marks and rank tools, JEE Main college predictor, NEET marks / rank / college predictors, NEET countdown, and quiz pages. There are 14 child index pages in the repository, including nested quiz topic pages.

### Full Forms

- Landing page: `/full-forms/`
- Repository: 464 detail-page files plus the landing page.
- Landing page currently links to 462 distinct detail URLs.
- This is a small inventory discrepancy to reconcile: determine whether the two additional detail files are intentionally retained legacy/alternate pages or should be linked from the hub. Do not delete or redirect them until their traffic, backlinks, canonical and sitemap status are checked.

### Blog taxonomy

The blog has 95 index pages in total, including its root hub. The largest current clusters are:

| Blog area | Repository index pages |
|---|---:|
| Sports | 30 |
| Travel | 21 |
| General Knowledge | 15 |
| Education | 14 |
| Other root-level articles / category hubs | Remaining pages |

Education already contains JEE Main / Advanced guides, syllabus, sample paper, PYQ, chapter weightage, registration help and CBSE Class 10 / 12 date-sheet content.

General Knowledge contains India GK, geography, national symbols, festivals and important-days content.

The repository also contains category landing pages for Finance, Health & Fitness, Business & Career, Lifestyle and Technology. Some of these have limited dedicated child-page depth or articles stored at the blog root rather than under the category path. Their usefulness and indexability should be reviewed before expanding them.

## 4. Navigation findings

### Finding N1 — Primary navigation does not expose all existing major sections
**Priority: High**

The homepage navigation sample exposes Home, Calculators, Exam Tools, Education (linking to `/blog/education/`), Blog, About and Contact. Full Forms is not exposed in the primary navigation sample, despite being a large section with hundreds of detail pages.

**Recommendation:** Create a consistent global navigation model. Keep the header concise, but expose Full Forms and group academic hubs under a clear Study Resources menu when those hubs are ready.

### Finding N2 — Education currently points to a blog category, not a dedicated education hub
**Priority: High**

The homepage's Education navigation target is `/blog/education/`. This is a valid existing URL and should remain stable, but it is not a dedicated CBSE / JEE / NEET / NCERT learning-resource hub.

**Recommendation:** Once content is ready, introduce a dedicated Study Resources or Education hub and preserve `/blog/education/` as the editorial article category.

### Finding N3 — Header implementations vary between sections
**Priority: Medium**

The homepage and Exam Tools use a different navigation structure from the legacy-style Calculators / Categories templates. Blog pages also use their own header styling.

**Recommendation:** Standardise navigation labels, destinations, mobile menu behaviour, and breadcrumb conventions in a separate UI implementation task. Do not mass-rewrite page templates as part of this audit.

## 5. Sitemap and crawlability checks

### Finding T1 — Sitemap coverage matches repository page inventory
**Priority: Positive**

- Sitemap URLs: 725
- Repository HTML index pages: 725 including homepage
- All repository page paths have matching sitemap URLs in the checked snapshot.
- Sitemap includes 465 Full Forms URLs and 133 Calculator URLs.

This is a repository consistency check only. It does not validate HTTP response codes, Google indexing, canonical selection, rendered content, or whether URLs are blocked by hosting rules.

### Finding T2 — robots.txt is simple and permits crawling
**Priority: Positive**

Current file:

```text
User-agent: *
Allow: /
Disallow: /admin/
Sitemap: https://www.calcuportal.com/sitemap.xml
```

No broad crawl block was found in this file snapshot.

### Finding T3 — Page-level metadata needs a full automated crawl
**Priority: Medium / Needs validation**

Selected primary pages have title, meta description, index/follow directive and self-referencing canonical tags. This sample is not enough to claim that all 725 pages are correct.

**Recommendation:** Run a full URL crawl to collect status code, indexability, title length / duplication, meta description length / duplication, H1 count, canonical target, robots directives, structured data validity, redirect chains and internal inlinks.

## 6. Content architecture gaps and opportunities

### Priority 1 — Build the education resource layer without moving current URLs

Create hubs only when they can provide useful unique content and link to real resources:

1. `/cbse/` — connect existing CBSE exam information and future class / subject resources.
2. `/jee/` — connect current JEE articles and existing exam tools.
3. `/neet/` — connect NEET tools and future exam / preparation resources.
4. `/ncert-solutions/` — create the class → subject → chapter hierarchy only as each content set is complete.
5. `/aptitude/` — organise relevant math / percentage tools and practice content without duplicating canonical calculator pages.

### Priority 2 — Strengthen existing category hubs

- Review Business & Career, Lifestyle, Technology, Finance and Health & Fitness for thin or empty category experiences.
- Map blog-root guides such as EMI, BMI, age and percentage calculation to their relevant editorial hubs through contextual links and breadcrumbs where appropriate.
- Verify exact existing URLs before adding links; preserve all current article URLs in this phase.
- Review the EPFO incentive article's topical placement rather than assuming it belongs in Education.

### Priority 3 — Connect tools to relevant learning journeys

- Link JEE / NEET tools from their relevant exam hubs and articles.
- Link percentage and other suitable math tools from aptitude learning content.
- Link EMI / BMI / age guides to their matching calculator pages where the intent genuinely matches.
- Avoid generic, repetitive exact-match links.

## 7. Recommended implementation order

| Order | Task | Reason |
|---|---|---|
| 1 | Standardise global navigation and define Study Resources grouping | Improves discovery of existing assets and prepares for new hubs |
| 2 | Create a JEE / NEET resource hub plan using existing tools and articles | Most existing exam assets are already available |
| 3 | Build the NCERT Solutions landing page and class index only when content inventory is confirmed | Avoids empty or thin indexable pages |
| 4 | Build CBSE hub and connect current CBSE articles | Uses existing editorial assets |
| 5 | Build Aptitude hub from relevant tools and practice content | Avoids duplicate calculators |
| 6 | Improve thin blog category hubs and contextual linking | Strengthens existing content taxonomy |
| 7 | Run full crawl and validate page-level technical SEO | Establishes measurable QA baseline |

## 8. Required data before final SEO prioritisation

The following cannot be determined from the repository alone and should be pulled from Search Console / Analytics or a crawler:

- Organic clicks, impressions, CTR and average position by URL and query.
- Indexed vs not-indexed URL counts and exclusion reasons.
- Landing-page sessions, engagement and conversions / outbound actions.
- Top pages and queries by category.
- Internal inlink counts and orphan URLs.
- HTTP status codes, redirect chains and canonical mismatches.
- Core Web Vitals / mobile performance.
- Backlinks and referring domains for URLs that may be considered for migration.

## 9. URL migration policy

Do not move existing blog articles from `/blog/education/` to `/jee/`, or move any article into a new top-level hub in this phase. Build hubs and connect existing URLs through navigation, breadcrumbs and contextual links first. Any later migration requires evidence, a URL-to-URL redirect map, internal-link updates, canonical and sitemap updates, and post-launch monitoring.

## 10. Audit conclusion

The site already has substantial assets: calculators, calculator categories, exam tools, full forms and a sizeable blog. The immediate architecture gap is the absence of dedicated CBSE, NCERT Solutions, JEE, NEET and Aptitude top-level hubs, alongside inconsistent discovery through navigation.

**No website pages, URLs, navigation, canonicals or sitemap entries were changed by this audit.** This document records findings and recommended next steps. A separate implementation PR should handle any website changes after review.
