# NCERT Solutions 2026–27 — Master Content Mapping

**Project scope:** Classes 1–12  
**Academic year:** 2026–27  
**Status:** Mapping framework — source verification pending  
**Canonical hub:** https://www.calcuportal.com/ncert-solutions/

## Purpose

This document is the source of truth for planning the NCERT Solutions section. Record the exact textbook and chapter structure before creating class, subject or chapter URLs. Do not infer a subject list or chapter title from memory, an older academic year, a third-party website or a different textbook edition.

## Non-negotiable content rules

1. Use the applicable official NCERT textbook/source for the 2026–27 academic year wherever published.
2. Record the exact book title, class, subject, edition/reprint/year, language and official source URL.
3. Preserve official chapter numbering and chapter titles. If a source has units, themes or parts instead of numbered chapters, record that structure as published.
4. Do not assume every class has the same subject structure or that every subject has a single textbook.
5. Do not create a public URL for a subject or chapter until its source mapping and content are verified.
6. If the official 2026–27 source is not yet available, mark the item `Pending official source`; do not silently substitute a prior edition.
7. Maintain a source note for any rationalisation, deleted chapter, renamed chapter or textbook transition that affects URL/content decisions.
8. The NCERT Solutions hub remains `noindex,follow` until the planned resource set is sufficiently complete and QA-approved.

## Class-level coverage tracker

Use one row per class and expand the subject/book details in the detailed mapping table below.

| Class | Academic year | Subject/book inventory | Chapter mapping | Content QA | Status |
|---|---|---|---|---|---|
| Class 1 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 2 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 3 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 4 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 5 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 6 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 7 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 8 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 9 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 10 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 11 | 2026–27 | Pending official source | Pending | Not started | Not mapped |
| Class 12 | 2026–27 | Pending official source | Pending | Not started | Not mapped |

## Detailed subject and textbook mapping

Create one row for every distinct textbook. If a class has multiple books for a subject, create separate rows and relate them through the same subject.

| Class | Subject | Exact textbook title | Edition/reprint/year | Language | Official source URL | Source checked on | Verification status |
|---|---|---|---|---|---|---|---|
| 1–12 | To be verified | To be verified | 2026–27 source required | To be confirmed | To be added | — | Pending |

## Chapter-level mapping

Create one row per official chapter/unit/lesson, keeping the source's original order and naming.

| Class | Subject | Textbook title | Official chapter no. | Exact official chapter title | Proposed page slug | Official source URL/page | Mapping status |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | Pending source |

### Chapter slug rules

- Use lowercase, hyphen-separated, readable slugs.
- Keep the class and subject in the parent path.
- Do not put academic year in every URL unless there is a deliberate versioning requirement.
- Do not change a published slug casually; use a redirect plan if a correction is necessary.
- Avoid creating chapter URLs for content that is not ready.

## Proposed URL hierarchy

The following is the planned pattern, not a statement that these pages already exist:

```text
/ncert-solutions/
/ncert-solutions/class-1/
/ncert-solutions/class-1/<subject>/
/ncert-solutions/class-1/<subject>/<chapter>/
...
/ncert-solutions/class-12/
/ncert-solutions/class-12/<subject>/
/ncert-solutions/class-12/<subject>/<chapter>/
```

Subject slugs must be standardised once the official subject inventory is verified. For example, use a single consistent convention for Mathematics/Maths across all relevant classes rather than mixing variants.

## Content and page readiness tracker

A chapter page can move to **Ready for publication** only when all applicable checks pass:

- [ ] Official 2026–27 textbook/source and edition verified
- [ ] Exact chapter title and question order checked against the source
- [ ] All in-scope exercise questions accounted for
- [ ] Solutions independently checked for correctness
- [ ] Explanations are original, clear and age-appropriate
- [ ] Diagrams, tables, units and mathematical notation checked
- [ ] Class, subject and chapter breadcrumbs are correct
- [ ] Parent/child and relevant contextual internal links work
- [ ] Title, meta description, H1 and canonical are checked
- [ ] Structured data matches visible page content
- [ ] Mobile layout and accessibility checked
- [ ] No placeholder copy, broken links or unsupported claims

## Publication and indexing gates

1. Keep incomplete class/subject/chapter pages unpublished; do not create thin placeholder URLs.
2. QA a complete representative cluster before scaling the template.
3. Publish only complete, useful pages with self-referencing canonicals.
4. Remove `noindex` only from pages approved for indexing.
5. Add only canonical, indexable, live pages to the XML sitemap.
6. Add navigation links to the hub and completed class pages when ready.
7. Recheck rendered HTML, internal links, sitemap output and Search Console indexing after deployment.

## Next execution steps

1. Collect and verify official 2026–27 source material for each class.
2. Populate the class → subject → textbook inventory.
3. Populate the exact chapter mapping from each verified book.
4. Finalise subject and chapter slugs.
5. Approve reusable class, subject and chapter page templates.
6. Build and QA one complete pilot cluster, then scale across Classes 1–12.

**Important:** This file intentionally does not pre-fill chapter names or subject lists. Those details must come from the applicable 2026–27 source material, not assumptions.
