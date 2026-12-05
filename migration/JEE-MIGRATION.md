# JEE migration — articles relocated, static redirects active in source

The ten JEE articles now reside under /jee/. The previous blog paths contain instant meta refresh and JavaScript fallback redirect pages with noindex and destination canonicals. These are not HTTP 301 responses. Existing exam tool URLs remain unchanged.

- /blog/education/jee-main/ → /jee/main/
- /blog/education/jee-advanced-2027/ → /jee/advanced/
- /blog/education/jee-main-2027-syllabus/ → /jee/main/syllabus/2027/
- /blog/education/jee-main-2028-syllabus/ → /jee/main/syllabus/2028/
- /blog/education/jee-main-2027-sample-paper/ → /jee/main/sample-papers/2027/
- /blog/education/jee-main-chapter-wise-weightage/ → /jee/main/chapter-wise-weightage/
- /blog/education/jee-main-previous-year-question-papers/ → /jee/main/previous-year-question-papers/
- /blog/education/jee-main-inorganic-chemistry-exceptions-quiz/ → /jee/main/inorganic-chemistry-exceptions-quiz/
- /blog/education/how-to-fill-jee-main-form-2027/ → /jee/main/application-form/2027/
- /blog/education/how-many-candidates-registered-for-jee-main-2027/ → /jee/main/registered-candidates/2027/

The headerless CSV is an exact-match HTTP 301 import template, not active edge configuration. For a future edge upgrade, verify the new destinations respond with HTTP 200, configure the exact-match permanent redirects, test the old URLs for direct HTTP 301 responses, and retain the rules indefinitely. Review Search Console and sitemap after deployment. The article migration preserves original content; factual updates and browser runtime QA are separate tasks.
