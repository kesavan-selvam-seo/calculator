# NCERT Solutions 2026–27 — Master Content Mapping

**Project scope:** Classes 1–12  
**Medium:** English medium  
**Page hierarchy:** Main hub → Class page → Subject page  
**Chapter-level URLs:** Not in scope  
**Status:** Initial directory structure created; subject inventory and textbook mapping require later verification

## Agreed page architecture

```text
/ncert-solutions/
/ncert-solutions/class-1/
/ncert-solutions/class-1/english/
/ncert-solutions/class-1/mathematics/
/ncert-solutions/class-1/environmental-studies/
...
/ncert-solutions/class-12/
/ncert-solutions/class-12/<subject>/
```

Each class has one class-level landing page. Each listed subject has one subject-level landing page. Chapter names, exercises and solutions may be added inside a subject page during the content optimisation phase; separate chapter URLs will not be created.

## Important implementation notes

1. The subject lists currently used in the directory are provisional placeholders to establish navigation and page templates.
2. Do not treat the initial subject lists as an authoritative 2026–27 NCERT textbook inventory.
3. Verify the exact class, subject, textbook title, edition/reprint/year and language against the applicable official NCERT source before adding detailed content.
4. Where the official 2026–27 source is not yet available, retain a pending status instead of substituting an older edition without disclosure.
5. Keep all initial hub, class and subject pages set to `noindex,follow` until the content is complete and approved for indexing.
6. Do not add incomplete pages to the XML sitemap. Add canonical, indexable URLs only after publication QA.
7. Preserve the class → subject navigation and use consistent lowercase, hyphen-separated subject slugs.
8. Do not create chapter-level URLs as part of this project scope.

## Page build tracker

| Class | Class page | Subject pages | Content status |
|---|---|---|---|
| Class 1 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 2 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 3 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 4 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 5 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 6 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 7 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 8 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 9 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 10 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 11 | Planned / built in rollout | Provisional directory | Placeholder only |
| Class 12 | Planned / built in rollout | Provisional directory | Placeholder only |

## Subject inventory — provisional

| Class range | Initial subject directory |
|---|---|
| Classes 1–5 | English, Mathematics, Environmental Studies |
| Classes 6–10 | English, Mathematics, Science, Social Science |
| Classes 11–12 | English, Physics, Chemistry, Mathematics, Biology, Computer Science, Accountancy, Business Studies, Economics |

This is a navigation scaffold, not a verified subject inventory. Confirm subject availability and naming per class against official textbooks before writing detailed content.

## Later optimisation phase

- Verify official textbook and subject mapping for every class.
- Add accurate textbook-aligned content within each subject page.
- Add lesson/chapter-wise sections inside subject pages without separate URLs.
- Complete SEO titles, meta descriptions, H1s and visible page copy.
- Add breadcrumbs, internal links and relevant structured data.
- Validate mobile layout, accessibility and all navigation paths.
- Review canonical tags, robots directives and sitemap eligibility.
- Remove `noindex` only after content and technical QA approval.

## Publication gate

The initial directory pages are intentionally placeholders and must remain `noindex,follow`. Do not submit them for indexing or include them in the XML sitemap until each page provides useful, verified content and passes QA.
