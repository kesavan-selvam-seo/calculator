'use strict';
const fs=require('node:fs');
const path=require('node:path');
function render(xml,home,categoryHtml={},english="",comparisons=""){
const base="https://www.calcuportal.com";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths=[...new Set([...xml.matchAll(/<loc>\s*https:\/\/www\.calcuportal\.com(\/[^<]*?)\s*<\/loc>/g)].map(m=>m[1]).filter(p=>!/[?#]/.test(p)))];
const names={"calculators":"Calculators","categories":"Calculator Categories","compare":"Compare & Discover","ncert-solutions":"NCERT Solutions","jee":"JEE Overview","jee-main":"JEE Main","jee-advanced":"JEE Advanced","exam-tools":"Exam Tools","aptitude":"Aptitude & Reasoning","worksheets":"Kids Worksheets","english":"English Learning","difference-between":"Difference Between","periodic-table":"Periodic Table","riddles":"Riddles & Puzzles","blog":"Blogs & Articles","full-forms":"Full Forms","other":"About & Resources"};
const catNames={"finance":"Finance & Loans","math":"Math & Scientific","health-fitness":"Health & Fitness","date-age":"Date & Age","conversions":"Conversions & Units","games":"Games & Random","business-productivity":"Business & Productivity","astrology-numerology":"Astrology & Numerology","love-relationship":"Love & Relationships"};
const acronyms=new Set("ai ac dc dna rna ram rom api bmi bmr cbse cgpa emi epfo evs gk gpa gst hcf icse iit jee lcm lkg mba ncert neet nta pan pdf pyq pyqs rbi seo sip ukg upi url upsc usd uk usa tdee irr bmi fd rd ppf".split(" "));
const pretty=s=>s.split("-").map(w=>acronyms.has(w)?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
const parts=p=>p.split("/").filter(Boolean);
const group=p=>Object.hasOwn(names,parts(p)[0])?parts(p)[0]:"other";
const catMap=new Map();for(const p of Object.keys(categoryHtml).sort()){const main=categoryHtml[p].match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||"";for(const m of main.matchAll(/href=["'](?:https:\/\/www\.calcuportal\.com|(?:\.\.\/)*\/?)?(\/?calculators\/[^"'?#]+)["']/g)){const u="/"+m[1].replace(/^\/+/,"");if(paths.includes(u)&&!catMap.has(u))catMap.set(u,catNames[parts(p)[1]]||pretty(parts(p)[1]));}}
// Reuse the lesson categories and titles from the English hub.
const lessons=new Map();
const decode=s=>s.replace(/&amp;/g,"&").replace(/&#(?:39|x27);/g,"'").replace(/&quot;/g,'"').trim();
for(const section of english.matchAll(/<section[^>]*\bdata-eh-category\b[^>]*>([\s\S]*?)<\/section>/gi)){
  const groupName=section[1].match(/<h2>([^<]+)<\/h2>/i)?.[1];
  if(!groupName) continue;
  for(const m of section[1].matchAll(/<a href="(\/english\/[^"]+)">([^<]+)/g))
    lessons.set(m[1],{topic:decode(groupName),title:decode(m[2])});
}
const comparisonHubs={"biology":"Biology","physics":"Physics","computer-science":"Computer Science","social-science":"Geography & Social Science","chemistry":"Chemistry","commerce":"Economics & Commerce","maths":"Maths & Statistics"};
const comparisonLessons=new Map();
for(const section of comparisons.matchAll(/<section[^>]*data-db-cluster="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi)){
 for(const m of section[2].matchAll(/<a class="db-topic"[^>]+href="(\/difference-between\/[^"]+)"[^>]*>[\s\S]*?<b>([^<]+)<\/b>/g))
  comparisonLessons.set(m[1],{topic:comparisonHubs[section[1]]||pretty(section[1]),title:"Difference Between "+decode(m[2])});
}
const aptitudeTitles={
  "/aptitude/reasoning-questions/": "Reasoning Questions with Answers",
  "/aptitude/aptitude-test/": "Online Aptitude Test",
  "/aptitude/aptitude-questions/": "Aptitude Questions and Answers",
  "/aptitude/quantitative-aptitude/": "Quantitative Aptitude",
  "/aptitude/logical-reasoning/": "Logical Reasoning",
  "/aptitude/reasoning-syllabus/": "Reasoning Syllabus and Topic List",
  "/aptitude/reasoning-mock-test/": "Reasoning Mock Test",
  "/aptitude/quantitative-aptitude-syllabus/": "Quantitative Aptitude Syllabus",
  "/aptitude/mathematical-reasoning/": "Mathematical Reasoning Questions",
  "/aptitude/reasoning-tricks/": "Reasoning Tricks and Shortcuts",
  "/aptitude/simplification-questions/": "Simplification and Approximation Questions",
  "/aptitude/percentage-questions/": "Percentage Questions",
  "/aptitude/profit-and-loss-questions/": "Profit, Loss and Discount Questions",
  "/aptitude/time-and-work-questions/": "Time and Work Questions",
  "/aptitude/number-system-questions/": "Number System, HCF and LCM Questions",
  "/aptitude/ratio-and-proportion-questions/": "Ratio, Proportion and Partnership Questions",
  "/aptitude/vedic-maths-tricks/": "Vedic Maths Tricks and Aptitude Formulas",
  "/aptitude/simple-interest-questions/": "Simple and Compound Interest Questions",
  "/aptitude/average-questions/": "Average Questions",
  "/aptitude/probability-questions/": "Probability Questions",
  "/aptitude/boat-and-stream-questions/": "Boats and Streams Questions",
  "/aptitude/mixture-and-alligation-questions/": "Mixture and Alligation Questions",
  "/aptitude/speed-distance-time-questions/": "Speed, Distance and Time Questions",
  "/aptitude/permutation-and-combination-questions/": "Permutation and Combination Questions",
  "/aptitude/surds-and-indices-questions/": "Surds, Indices and Logarithms Questions",
  "/aptitude/problems-on-ages/": "Problems on Ages",
  "/aptitude/pipe-and-cistern-questions/": "Pipes and Cisterns Questions",
  "/aptitude/mensuration-questions/": "Geometry, Mensuration and Trigonometry Questions",
  "/aptitude/problems-on-trains/": "Problems on Trains",
  "/aptitude/algebra-and-quadratic-equations/": "Algebra and Quadratic Equation Questions",
  "/aptitude/blood-relation-questions/": "Blood Relation Questions",
  "/aptitude/coding-decoding-questions/": "Coding and Decoding Questions",
  "/aptitude/puzzle-questions/": "Floor, Box and Scheduling Puzzles",
  "/aptitude/syllogism-questions/": "Syllogism Questions",
  "/aptitude/number-series-questions/": "Number Series Questions",
  "/aptitude/seating-arrangement-questions/": "Seating Arrangement Questions",
  "/aptitude/venn-diagram-questions/": "Venn Diagram Questions",
  "/aptitude/inequality-reasoning-questions/": "Inequality Reasoning Questions",
  "/aptitude/analogy-reasoning-questions/": "Analogy Reasoning Questions",
  "/aptitude/calendar-reasoning-questions/": "Calendar Reasoning Questions",
  "/aptitude/order-and-ranking-questions/": "Order and Ranking Questions",
  "/aptitude/direction-reasoning-questions/": "Direction Sense Questions",
  "/aptitude/assertion-and-reason-questions/": "Assertion and Reason Questions",
  "/aptitude/clock-reasoning-questions/": "Clock Reasoning Questions",
  "/aptitude/critical-reasoning-questions/": "Critical Reasoning Questions",
  "/aptitude/missing-number-reasoning-questions/": "Missing Number and Mathematical Operations Questions",
  "/aptitude/alphabet-reasoning-questions/": "Alphabet and Letter Series Questions",
  "/aptitude/analytical-reasoning-questions/": "Analytical, Deductive and Inductive Reasoning",
  "/aptitude/input-output-reasoning-questions/": "Input Output Reasoning Questions",
  "/aptitude/classification-reasoning-questions/": "Classification and Odd One Out Questions",
  "/aptitude/dice-reasoning-questions/": "Dice and Cube Reasoning Questions",
  "/aptitude/mirror-image-questions/": "Mirror and Water Image Questions",
  "/aptitude/non-verbal-reasoning-questions/": "Non-Verbal and Spatial Reasoning Questions",
  "/aptitude/counting-figures-questions/": "Counting Figures and Figure Series Questions",
  "/aptitude/paper-cutting-and-folding-questions/": "Paper Folding and Cutting Questions",
  "/aptitude/data-interpretation-questions/": "Data Interpretation Questions",
  "/aptitude/data-sufficiency-questions/": "Data Sufficiency Questions",
  "/aptitude/verbal-reasoning-questions/": "Verbal Reasoning Questions",
  "/aptitude/verbal-ability-questions/": "Verbal Ability Questions",
  "/aptitude/placement-aptitude-questions/": "Aptitude Questions for Placements",
  "/aptitude/company-aptitude-questions/": "TCS and Other Company Aptitude Practice",
  "/aptitude/upsc-csat/": "UPSC CSAT Practice Questions",
  "/aptitude/ugc-net-teaching-research-aptitude/": "UGC NET Teaching and Research Aptitude",
  "/aptitude/ssc-reasoning-syllabus/": "SSC CGL Reasoning Syllabus and Practice",
  "/aptitude/cuet-general-aptitude-test/": "CUET General Aptitude Test Practice",
  "/aptitude/gate-general-aptitude/": "GATE General Aptitude Questions",
  "/aptitude/ca-foundation-quantitative-aptitude/": "CA Foundation Quantitative Aptitude Practice",
  "/aptitude/clat-legal-logical-reasoning/": "CLAT Legal and Logical Reasoning Practice",
  "/aptitude/rrb-reasoning/": "RRB Group D and NTPC Reasoning Practice",
  "/aptitude/banking-reasoning/": "Banking Reasoning for IBPS and SBI",
  "/aptitude/cat-lrdi-gmat-critical-reasoning/": "CAT LRDI and GMAT Critical Reasoning Practice",
  "/aptitude/ctet-reasoning/": "CTET Reasoning Practice Questions",
  "/aptitude/brain-teasers-and-maths-puzzles/": "Brain Teasers and Maths Puzzles",
  "/aptitude/mental-ability-questions/": "Mental Ability Questions",
  "/aptitude/iq-test-questions/": "IQ-Style Questions and Psychometric Practice",
  "/aptitude/reasoning-questions-for-kids/": "Reasoning Questions for Kids and School Students"
};
const label=p=>{if(aptitudeTitles[p])return aptitudeTitles[p];const a=parts(p),g=group(p);if(!a.length)return "Home";if(p==="/sitemap/")return "HTML Sitemap";if(a.length===1)return names[a[0]]||pretty(a[0]);if(lessons.has(p))return lessons.get(p).title;if(g==="periodic-table")return pretty(a[1])+" (Element)";if(g==="categories")return catNames[a[1]]||pretty(a[1]);if(g==="difference-between"){return comparisonLessons.get(p)?.title||comparisonHubs[a[1]]||"Difference Between "+pretty(a[1]).replace(/\bCpp\b/g,"C++");}if(g==="full-forms")return a[1].replace(/-full-form$/,"").toUpperCase()+" Full Form";if(g==="ncert-solutions"){let c=pretty(a[1]);if(a.length===2)return c+" NCERT Solutions";let subject=pretty(a[2]);if(a.length===3)return c+" "+subject+" NCERT Solutions";return c+" "+subject+" – "+a.slice(3).map(pretty).join(" – ");}if(g==="worksheets")return a.slice(1).map(pretty).join(" ")+" Worksheets";if(g==="exam-tools"&&a[1]==="jee-main-quiz"&&a.length>2)return "JEE Main "+a.slice(2).map(pretty).join(" – ")+" Quiz";let t=a.slice(1).map(pretty).join(" – ");if(g==="jee-main"&&!/jee main/i.test(t))return "JEE Main "+t;return t;};
const sub=(p,g)=>{const a=parts(p);if(a.length<2)return "Overview";if(g==="aptitude")return "Practice topics";if(g==="periodic-table")return "Elements";if(g==="english")return lessons.get(p)?.topic||"Other English lessons";if(g==="difference-between")return comparisonLessons.get(p)?.topic||"Subject hubs";if(g==="ncert-solutions"||g==="worksheets")return pretty(a[1]);if(g==="calculators")return catMap.get(p)||"Other Calculators";if(g==="full-forms")return /^[a-z]/i.test(a[1])?a[1][0].toUpperCase():"0–9";if(g==="exam-tools")return a.length>2?"JEE Main "+pretty(a[2])+" Quizzes":"Predictors, Quizzes & Tools";if(g==="blog")return a.length>2?pretty(a[1]):"Articles & Categories";if(g==="jee-main")return a.length>2?pretty(a[1]):/^\d|percentile|marks-vs|rank-vs/.test(a[1])?"Marks, Rank & Percentile":"Exam & Preparation";return "Pages";};
const cmp=(a,b)=>a.localeCompare(b,"en",{numeric:true});
const byGroup=Object.keys(names).map(g=>({g,name:names[g],ps:paths.filter(p=>group(p)===g)})).filter(x=>x.ps.length);
const link=p=>`<li><a href="${esc(base+p)}"${p==="/sitemap/"?' aria-current="page"':""}>${esc(label(p))}</a></li>`;
const list=ps=>`<ul class="sm-links">${ps.map(link).join("\n")}</ul>`;
const sections=byGroup.map(({g,name,ps})=>{const hub=ps.find(p=>p===`/${g}/`);const items=ps.filter(p=>p!==hub);const map=new Map();for(const p of items){const k=sub(p,g);if(!map.has(k))map.set(k,[]);map.get(k).push(p)}
const blocks=[...map].sort((a,b)=>cmp(a[0],b[0])).map(([title,ps])=>{ps.sort((a,b)=>parts(a).length-parts(b).length||cmp(label(a),label(b)));const nested=g==="ncert-solutions"?[...new Set(ps.filter(p=>parts(p).length>2).map(p=>parts(p)[2]))].sort(cmp):[];let body;if(nested.length){const root=ps.filter(p=>parts(p).length===2);body=(root.length?list(root):"")+nested.map(s=>`<div class="sm-subject"><h4>${esc(pretty(s))}</h4>${list(ps.filter(p=>parts(p)[2]===s))}</div>`).join("");}else body=list(ps);return `<div class="sm-group"><h3>${esc(title)}</h3>${body}</div>`}).join("\n");
return `<section class="sm-section" id="${g}" aria-labelledby="${g}-title"><div class="sm-section-head"><h2 id="${g}-title">${esc(name)}</h2><span class="sm-count">${ps.length} ${ps.length===1?"page":"pages"}</span></div>${hub?`<div class="sm-hub">${list([hub])}</div>`:""}${blocks?`<div class="sm-grid${g==="full-forms"?" sm-az":""}">${blocks}</div>`:""}<a class="sm-back" href="#directory-top">Back to top ↑</a></section>`}).join("\n");
const header=home.match(/<header id="cp-primary-header"[\s\S]*?<\/header>/)?.[0];const footer=home.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];if(!header||!footer)throw Error("Missing shared header/footer");
return `<!doctype html>
<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>HTML Sitemap | CalcuPortal</title><meta name="description" content="Find all CalcuPortal calculators, NCERT solutions, JEE resources, exam tools, worksheets, full forms and articles in our organized HTML sitemap."><meta name="robots" content="index, follow"><link rel="canonical" href="${base}/sitemap/"><link rel="icon" href="/favicon.png" type="image/png"><link rel="stylesheet" href="/homepage.css?v=20261206"><link rel="stylesheet" href="/assets/css/primary-header.css?v=2">
<style>
.sm{width:min(1160px,calc(100% - 48px));margin-inline:auto;padding:26px 0 56px;color:var(--text-main);font-family:var(--font-sans)}
.sm a{color:var(--primary-strong);text-decoration:underline;text-decoration-color:transparent;text-underline-offset:3px;overflow-wrap:anywhere}
[data-theme=dark] .sm a{color:var(--primary)}.sm a:hover,.sm a:focus-visible{text-decoration-color:currentColor}
.sm a:focus-visible,.sm input:focus-visible,.sm button:focus-visible{outline:2px solid var(--border-focus);outline-offset:3px}.sm [hidden]{display:none!important}
.sm-crumb{font-size:13px;color:var(--text-muted);margin-bottom:24px}.sm h1{font:800 clamp(32px,4vw,46px)/1.15 var(--font-heading);letter-spacing:-.035em;margin-bottom:12px}
.sm-intro{max-width:760px;font-size:15px;line-height:1.7;color:var(--text-muted)}.sm-tools{display:flex;align-items:center;flex-wrap:wrap;gap:12px 20px;margin:22px 0 0}
.sm-filter{display:flex;align-items:center;gap:8px;flex:1;max-width:520px;min-width:0}.sm-filter input{width:100%;min-width:0;border:1px solid var(--border-medium);border-radius:10px;background:var(--bg-surface);color:var(--text-main);padding:11px 14px;font-size:15px}.sm-filter button{padding:8px 10px;font-size:13px;color:var(--primary-strong)}.sm-status{font-size:13px;color:var(--text-muted)}.sm-xml{font-size:13px;margin-left:auto}
.sm-index{margin-top:28px;padding:18px 22px;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:14px}.sm-index h2{font:700 16px var(--font-heading);margin-bottom:10px}.sm-index ul{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px 20px}.sm-index a{display:inline-block;padding:6px 0;font-size:14px;font-weight:600}
.sm-section{scroll-margin-top:100px;margin-top:32px;padding-top:24px;border-top:1px solid var(--border-medium)}.sm-section-head{display:flex;gap:12px;align-items:baseline;margin-bottom:18px}.sm-section h2{font:750 25px/1.3 var(--font-heading);letter-spacing:-.025em}.sm-count{font-size:12px;color:var(--text-muted);white-space:nowrap}.sm-hub{margin:-6px 0 18px}.sm-hub a{font-weight:700}
.sm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 30px;align-items:start}.sm-group{min-width:0}.sm-group h3{font:700 16px/1.5 var(--font-heading);margin:0 0 8px;padding-bottom:7px;border-bottom:1px solid var(--border-subtle)}.sm-group h4{font-size:13px;font-weight:700;color:var(--text-muted);margin:12px 0 2px}.sm-links{list-style:none;margin:0;padding:0}.sm-links li{margin:0}.sm-links a{display:inline-block;padding:5px 0;font-size:14px;line-height:1.5}.sm-links a[aria-current]{font-weight:700}.sm-az{grid-template-columns:repeat(4,minmax(0,1fr))}.sm-back{display:inline-block;margin-top:18px;font-size:12px;font-weight:600}.sm-empty{padding:24px 0;color:var(--text-muted)}
@media(max-width:900px){.sm{width:calc(100% - 36px)}.sm-grid,.sm-az{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.sm-index ul{grid-template-columns:repeat(2,minmax(0,1fr))}.sm-xml{margin-left:0}}
@media(max-width:520px){.sm{width:calc(100% - 28px);padding-top:18px}.sm-grid,.sm-az{grid-template-columns:1fr;gap:20px}.sm-index{padding:14px}.sm-index ul{gap:4px 12px}.sm-index a{font-size:13px;min-height:38px}.sm-links a{display:block;padding:9px 0;font-size:14px;min-height:40px}.sm-section{margin-top:24px;padding-top:20px}.sm-section h2{font-size:21px}.sm-filter{flex-basis:100%}.sm-filter input{font-size:16px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style><link rel="stylesheet" href="/assets/css/primary-footer.css?v=1"><script src="/assets/js/primary-header.js?v=5" defer></script></head><body>${header.replace(/\saria-current="page"/g,"")}
<main id="main-content" class="sm"><div id="directory-top"><nav class="sm-crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <span aria-current="page">Sitemap</span></nav><h1>CalcuPortal Sitemap</h1><p class="sm-intro">Browse all pages on CalcuPortal by category. Find calculators, NCERT solutions, exam preparation resources, worksheets, full forms and articles using the links below.</p>
<div class="sm-tools"><div class="sm-filter" id="sm-filter" hidden><label class="sr-only" for="sm-query">Filter sitemap links</label><input id="sm-query" type="search" placeholder="Find a page…" autocomplete="off"><button id="sm-clear" type="button" hidden>Clear</button></div><span class="sm-status" id="sm-status" role="status">${paths.length} pages · ${byGroup.length} categories</span><a class="sm-xml" href="${base}/sitemap.xml">XML Sitemap</a></div>
<nav class="sm-index" aria-label="Sitemap sections"><h2>Browse by category</h2><ul>${byGroup.map(({g,name})=>`<li><a href="#${g}">${esc(name)}</a></li>`).join("")}</ul></nav></div><p class="sm-empty" id="sm-empty" hidden>No matching pages. Try another keyword.</p>
${sections}</main>${footer}
<script>(()=>{const q=document.getElementById('sm-query'),clear=document.getElementById('sm-clear'),status=document.getElementById('sm-status'),empty=document.getElementById('sm-empty'),sections=[...document.querySelectorAll('.sm-section')];document.getElementById('sm-filter').hidden=false;function filter(){const words=q.value.toLowerCase().trim().split(/\\s+/).filter(Boolean);let total=0,groups=0;for(const sec of sections){let n=0;for(const li of sec.querySelectorAll('.sm-links li')){const a=li.querySelector('a'),hay=(a.textContent+' '+a.getAttribute('href')+' '+sec.querySelector('h2').textContent).toLowerCase();li.hidden=!words.every(w=>hay.includes(w));if(!li.hidden)n++}for(const box of sec.querySelectorAll('.sm-group,.sm-subject,.sm-hub'))box.hidden=!box.querySelector('li:not([hidden])');sec.hidden=!n;sec.querySelector('.sm-count').textContent=n+(n===1?' page':' pages');document.querySelector('.sm-index a[href="#'+sec.id+'"]').parentElement.hidden=!n;if(n)groups++;total+=n}clear.hidden=!q.value;empty.hidden=total!==0;status.textContent=total+' pages · '+groups+' categories'}q.addEventListener('input',filter);clear.addEventListener('click',()=>{q.value='';filter();q.focus()});})();</script></body></html>`;
}
const root=path.resolve(__dirname,'..');
const index=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const childPaths=[...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if (!childPaths.length) throw Error('Missing sitemap entries');
const xml=index.includes('<sitemapindex') ? childPaths.map(url=>{
  if (!/^https:\/\/www\.calcuportal\.com\/(?:[a-z0-9-]+\/sitemap|sitemap-main)\.xml$/.test(url)) throw Error('Unexpected sitemap '+url);
  const file=path.join(root,new URL(url).pathname.slice(1));
  const data=fs.readFileSync(file,'utf8');
  if (!data.includes('<urlset') || !data.includes('<url>')) throw Error('Empty sitemap '+url);
  return data;
}).join('\n') : index;
const home=['primary-header.html','primary-footer.html'].map(name=>
  fs.readFileSync(path.join(root,'assets','components',name),'utf8')).join('\n');
const categoryHtml={};
for(const m of xml.matchAll(/<loc>https:\/\/www\.calcuportal\.com(\/categories\/[^/<]+\/)\s*<\/loc>/g)){const p=m[1];const file=path.join(root,p.slice(1),'index.html');if(fs.existsSync(file))categoryHtml[p]=fs.readFileSync(file,'utf8');}
const output=path.join(root,'sitemap','index.html');
fs.mkdirSync(path.dirname(output),{recursive:true});
const english=fs.readFileSync(path.join(root,'english','index.html'),'utf8');
const comparisonPath=path.join(root,"difference-between","index.html");
const comparisons=fs.existsSync(comparisonPath)?fs.readFileSync(comparisonPath,"utf8"):"";
const result=render(xml,home,categoryHtml,english,comparisons);
const count=(xml.match(/<url>/g)||[]).length;
if (!count || (result.match(/<li><a href="https:\/\/www\.calcuportal\.com\//g)||[]).length !== count)
  throw Error('XML and HTML sitemap counts differ');
fs.writeFileSync(output,result);
console.log('HTML sitemap regenerated');
