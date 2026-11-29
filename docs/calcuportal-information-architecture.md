# CalcuPortal Information Architecture & SEO Content Mapping

**Status:** Proposed architecture and existing-content mapping  
**Principle:** Organise by user intent and topical ownership. Preserve existing indexed URLs unless a separately approved migration is justified.

## 1. Recommended top-level architecture

| Section | Recommended URL | Purpose |
|---|---|---|
| Home | `/` | Route users to tools, exam resources and guides |
| Calculators | `/calculators/` | General-purpose calculators |
| CBSE | `/cbse/` | CBSE academic resources and student tools |
| NCERT Solutions | `/ncert-solutions/` | Class-wise and subject-wise textbook solutions |
| JEE | `/jee/` | JEE Main and Advanced resources and tools |
| NEET | `/neet/` | NEET UG resources and tools |
| Aptitude | `/aptitude/` | Quantitative aptitude, reasoning and verbal practice |
| Exam Tools | `/exam-tools/` | Shared exam utilities, countdowns and predictors |
| Full Forms | `/full-forms/` | Abbreviations and meanings |
| Blog | `/blog/` | Informational articles and evergreen guides |

Use a **Study Resources** navigation group if the header becomes crowded. Do not publish thin or empty hubs merely to fill the structure.

## 2. Education hub structure

### CBSE — `/cbse/`
- Classes 6–10 and Classes 11–12
- Subject hubs: Mathematics, Science, Physics, Chemistry, Biology, English and other supported subjects
- Board exam dates, syllabus, sample papers and academic calculators
- Contextual links to relevant NCERT Solutions class and subject pages

### NCERT Solutions — `/ncert-solutions/`
Recommended hierarchy:
- `/ncert-solutions/class-1/` through `/ncert-solutions/class-12/`
- Subject pages such as `/ncert-solutions/class-10/maths/` and `/ncert-solutions/class-12/physics/`
- Chapter solution pages below each subject, created only when the solutions are complete and useful.

User journey: **NCERT Solutions → Class → Subject → Chapter → Question-wise solution**.

Each class page links to its subjects; each subject page lists available chapters; each chapter page links back to its subject and class. Align chapter names with the applicable textbook edition and indicate the academic year/edition where relevant. Do not claim that chapter pages exist until they are created and checked.

### JEE — `/jee/`
- JEE Main and JEE Advanced
- Marks calculator, rank predictor and college predictor
- Percentile calculator only with a reliable methodology and clear caveats
- Countdown, exam schedule, syllabus, sample papers and previous-year questions
- Chapter-wise quizzes and weightage guides

### NEET — `/neet/`
- NEET UG
- Marks calculator, rank predictor and college predictor
- Countdown and exam schedule
- Biology, Physics and Chemistry practice
- Eligibility and exam-information guides

### Aptitude — `/aptitude/`
- Quantitative aptitude, logical reasoning and verbal ability
- Number system, percentages, ratio and proportion
- Profit and loss, time and work, speed, time and distance
- Practice quizzes and relevant calculators

Avoid duplicating an existing general calculator under Aptitude. Link to its canonical calculator and explain its aptitude use case on the topic hub.

## 3. Existing blog content mapping

**The URLs below are current repository URLs. Keep them unchanged in this phase.** This is a taxonomy and internal-linking plan, not a request to move files or change URL paths.

### Education and exams — retain under `/blog/education/`
| Existing URL | Link from |
|---|---|
| `/blog/education/cbse-class-10-board-exam-date-2027/` | CBSE → Class 10 |
| `/blog/education/cbse-class-12-board-exam-date-2027/` | CBSE → Class 12 |
| `/blog/education/jee-main/` | JEE → JEE Main |
| `/blog/education/jee-main-2027-syllabus/` | JEE Main → Syllabus |
| `/blog/education/jee-main-2028-syllabus/` | JEE Main → Syllabus |
| `/blog/education/jee-main-2027-sample-paper/` | JEE Main → Sample papers |
| `/blog/education/jee-main-previous-year-question-papers/` | JEE Main → Previous-year papers |
| `/blog/education/jee-main-chapter-wise-weightage/` | JEE Main → Chapter weightage |
| `/blog/education/jee-main-inorganic-chemistry-exceptions-quiz/` | JEE Main → Chemistry practice |
| `/blog/education/jee-advanced-2027/` | JEE Advanced |
| `/blog/education/how-to-fill-jee-main-form-2027/` | JEE Main → Registration |
| `/blog/education/how-many-candidates-registered-for-jee-main-2027/` | JEE Main → Exam statistics |
| `/blog/education/epfo-15000-incentive-eligibility-rules/` | Review for Business/Career or public-scheme category |

No dedicated NCERT Solutions article cluster was identified in the current blog tree. Build NCERT Solutions as its own resource section, not as a miscellaneous blog tag.

### General knowledge and important days
Retain under `/blog/general-knowledge/`:
- `general-knowledge-about-india`
- `indian-states-and-capitals`
- `indian-states-and-languages`
- `union-territories-of-india`
- `national-symbols-of-india`
- `national-parks-in-india`
- `important-rivers-of-india`
- `important-lakes-in-india`
- `major-dams-in-india`
- `highest-mountains-in-india`
- `diwali-2026`
- `navratri-colours-2026`
- `navratri-mantras-2026`
- `navratri-wishes-2026`

Important-days articles currently sit at the blog root; retain their URLs and surface them from the General Knowledge hub:
- `/blog/important-days-in-september/`
- `/blog/important-days-in-october/`
- `/blog/important-days-in-november/`
- `/blog/important-days-in-december/`

### Finance and calculation guides
- `/blog/finance/` — category hub
- `/blog/emi-calculation-guide/` — link to EMI calculator
- `/blog/percentage-calculation-guide/` — link to percentage calculator and Aptitude percentage topic
- `/blog/how-to-calculate-age/` — link to age calculator

### Health and fitness
- `/blog/health-fitness/` — category hub
- `/blog/how-to-calculate-bmi/` — link to BMI calculator and include suitable health-information caveats

### Travel — retain under `/blog/travel/`
- `bangalore-to-goa-distance`
- `bangalore-to-ooty-distance`
- `best-places-to-visit-in-goa`
- `best-places-to-visit-in-kerala`
- `best-places-to-visit-in-ooty`
- `best-time-to-visit-goa`
- `best-time-to-visit-kodaikanal`
- `best-time-to-visit-munnar`
- `best-time-to-visit-ooty`
- `chennai-to-pondicherry-distance`
- `goa-3-day-itinerary`
- `goa-trip-cost`
- `kerala-trip-cost`
- `kodaikanal-2-day-itinerary`
- `kodaikanal-trip-cost`
- `munnar-trip-cost`
- `ooty-2-day-itinerary`
- `ooty-trip-cost`
- `places-to-visit-in-kodaikanal`
- `places-to-visit-in-munnar`

Use the current URL pattern `/blog/travel/{slug}/`; slug names above are shorthand references.

### Sports — retain under `/blog/sports/`
- Asia Cup winners; cricket stadiums in India; Cricket World Cup winners
- Highest individual ODI score; net run rate calculation
- IPL season review, auction rules, guide, history, rules and format
- IPL fastest century and fastest fifty; highest individual score and highest team total
- IPL home grounds, teams list and winners list
- IPL impact player rule; points system and playoffs
- IPL most centuries, runs, sixes and wickets
- Orange Cap and Purple Cap winners
- International cricket most runs, wickets and centuries
- T20 World Cup winners

### Other existing blog sections and articles
- `/blog/technology/` — technology category hub; current tree has no article child identified.
- `/blog/business-career/` — business and career category hub; review whether the EPFO article belongs here.
- `/blog/lifestyle/` — lifestyle category hub; audit inventory before expanding.
- `/blog/apple-iphone-17-pro-max-buying-guide/` — technology / consumer-tech guide; surface from Technology.
- `/blog/emi-calculation-guide/` — Finance.
- `/blog/how-to-calculate-age/` — Everyday calculation guide.
- `/blog/how-to-calculate-bmi/` — Health & Fitness.
- `/blog/percentage-calculation-guide/` — Maths / Aptitude learning guide.

## 4. Internal linking rules

1. Each category hub links to all relevant child articles and tools.
2. Each article links to its parent hub through breadcrumbs and a contextual link.
3. Link articles to genuinely relevant calculators, exam hubs or NCERT resources—not generic sitewide links.
4. JEE articles link to JEE Main or JEE Advanced; NEET content to NEET; CBSE content to CBSE.
5. NCERT chapter pages link to their class and subject parents and, where useful, related CBSE resources.
6. Use descriptive, natural anchor text; avoid repetitive exact-match anchors.
7. Related articles must satisfy a similar user intent.
8. Keep canonicals self-referencing and include only live, canonical, indexable pages in the sitemap.

## 5. Navigation recommendation

Suggested navigation:
- Calculators
- CBSE
- NCERT Solutions
- JEE
- NEET
- Aptitude
- Blog

If space is limited, group CBSE, NCERT Solutions, JEE, NEET and Aptitude under **Study Resources**. Keep Blog distinct from functional tools and structured learning resources.

## 6. Phased implementation

### Phase 1 — Audit
- Confirm top-level hubs.
- Audit every existing URL, title, canonical, indexability and organic performance.
- Validate exact slugs and article-to-category mapping.
- Identify overlapping search intent and cross-link opportunities.

### Phase 2 — Build hubs
- Create CBSE, NCERT Solutions, JEE, NEET and Aptitude landing pages when each has sufficient unique content.
- Add class / subject / exam navigation and links to existing resources.
- Add breadcrumbs, suitable CollectionPage / ItemList schema and self-referencing canonicals.

### Phase 3 — Improve blog taxonomy
- Improve `/blog/` and existing category hubs.
- Add contextual links from articles to relevant hubs and tools.
- Keep existing article URLs stable.

### Phase 4 — Measure
- Track impressions, clicks, CTR, average position, indexed pages and internal-link discovery in Search Console.
- Compare results by hub and query intent; expand clusters based on demand and content quality.

## 7. URL migration policy

Do not move existing articles from `/blog/education/` to `/jee/`, or move blog guides into new top-level directories in this first phase. A URL change requires evidence that the current URL is materially wrong, a complete redirect map, internal-link updates, canonical and sitemap updates, and post-migration monitoring. Navigation, breadcrumbs and contextual links can establish category relationships without changing article URLs.

## 8. Pre-launch QA

- [ ] Every hub has unique, useful content.
- [ ] No empty or placeholder hubs are published as indexable pages.
- [ ] Existing article URLs return 200 and retain their current canonicals.
- [ ] Breadcrumbs reflect the intended hierarchy without implying a URL move.
- [ ] All internal links resolve; no guessed slugs.
- [ ] NCERT links point only to completed class, subject and chapter pages.
- [ ] Schema matches visible page content.
- [ ] Sitemap contains only canonical, indexable, live URLs.
- [ ] Mobile navigation and page templates are tested.
- [ ] Baseline Search Console performance is recorded before rollout.
