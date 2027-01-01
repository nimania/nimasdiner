import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const dist=path.resolve('site-dist');
const read=p=>fs.readFileSync(path.join(dist,p),'utf8');
const root=read('index.html'), diner=read('diner/index.html'), nima=read('nima/index.html'), social=read('social-responsibility/index.html'), projects=read('projects/index.html'), report=read('social-responsibility/report-2010/index.html'), jadval=read('jadval/index.html'), nameh=read('nameh/index.html');
assert.match(root,/<title>نیما افشارنادری \| روزنامه‌نگار و تحلیلگر رفتار و استراتژی<\/title>/);
assert.match(root,/rel="canonical" href="https:\/\/nimania\.net\/"/);
assert.match(diner,/rel="canonical" href="https:\/\/nimania\.net\/diner\/"/);
assert.match(diner,/رستوران را با <em>عدد و سیستم<\/em>/);
assert.match(diner,/class="hero-shelf"/);
for(const id of ['main','get-book','author','inside'])assert.match(root,new RegExp('id="'+id+'"'));
assert.equal((root.match(/<h1>/g)||[]).length,1);
for(const p of ['/diner/','/library/','/consultation/','/media/','/jan-kalam/','/jan-e-majara/','/noktehaye-nima/'])assert.ok(root.includes('href="'+p+'"'));
assert.ok(!root.includes('href="/photography/"'));
const sitemap=read('sitemap.xml');
for(const u of ['https://nimania.net/','https://nimania.net/diner/','https://nimania.net/library/','https://nimania.net/consultation/'])assert.ok(sitemap.includes('<loc>'+u+'</loc>'));
assert.ok(!sitemap.includes('https://nimania.net/diner/menu/mermaid/'));
for(const [page,html] of [['root',root],['nima',nima],['social',social],['projects',projects],['jadval',jadval],['nameh',nameh],['report',report],['diner',diner]]){
 const refs=[...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map(m=>m[1]).filter(x=>!x.startsWith('//'));
 for(const ref of refs){
  const p=ref.split(/[?#]/)[0];const local=path.join(dist,p,p.endsWith('/')?'index.html':'');
  assert.ok(fs.existsSync(local),page+' missing local target '+ref);
 }
 console.log(page+': '+refs.length+' internal paths verified');
}
console.log('Preview: personal-brand title, separate Diner entry, canonical, sitemap, legacy anchors, and local navigation passed.');
assert.match(root,/\/assets\/personal\/Estedad\.woff2/);
assert.ok(fs.existsSync(path.join(dist,'assets/personal/Estedad-OFL.txt')));
assert.doesNotMatch(root,/مطالعه و مشاهده|کارهایی بیرون از تحریریه|از دفتر کار و آرشیو/);
console.log('Simplified front page and new licensed typeface verified.');
assert.match(root,/class="diner" id="diner"/);
assert.equal((root.match(/id="get-book"/g)||[]).length,1);
assert.match(root,/href="\/diner\/">سایت نیما داینر/);
assert.match(root,/class="diner-nav-link" href="\/diner\/">نیما داینر/,"Personal homepage Diner navigation must stand out");
assert.match(read("diner/index.html"),/class="wrap diner-back-home"><a href="\/">خانه نیمانیا/,"Diner homepage must link back to personal homepage");
console.log('Compact Diner, library and consultation entry verified.');
assert.match(nima,/rel="canonical" href="https:\/\/nimania\.net\/nima\/"/);
assert.ok(sitemap.includes('<loc>https://nimania.net/nima/</loc>'));
assert.match(read('about/index.html'),/درباره نیما داینر/,'Existing Diner /about/ must stay');
assert.match(root,/google-site-verification/);
for(const html of [root,nima,social,projects,nameh,report])assert.doesNotMatch(html,/github\.io/);
console.log('V4 home and /nima/ verified; Diner /about/ preserved.');
assert.match(social,/rel="canonical" href="https:\/\/nimania\.net\/social-responsibility\/"/);
assert.ok(sitemap.includes('<loc>https://nimania.net/social-responsibility/</loc>'));
assert.match(projects,/rel="canonical" href="https:\/\/nimania\.net\/projects\/"/);
assert.ok(sitemap.includes('<loc>https://nimania.net/projects/</loc>'));
for(const [n,html] of [['root',root],['nima',nima],['social',social],['projects',projects],['jadval',jadval],['nameh',nameh],['report',report]])assert.doesNotMatch(html,/(?:href|src)="(?!https:|\/|#|mailto:)/,n+' has an unconverted relative link');
assert.ok(sitemap.includes('<loc>https://nimania.net/social-responsibility/report-2010/</loc>'));
for(const p of ['jadval','nameh'])assert.ok(sitemap.includes('<loc>https://nimania.net/'+p+'/</loc>'));
assert.doesNotMatch(jadval.replaceAll('https://nimania.github.io/payamejadval/',''),/github\.io/);
for(const html of [jadval,nameh])assert.match(html,/src="\/assets\/personal\/site\.js\?v=[0-9a-f]{8}"/);

// Videos, writings and single-project pages.
for(const p of ['videos','writing','ketab','references','references/hirschman-exit-voice-loyalty','references/olson-logic-of-collective-action','references/atabaki-authoritarian-modernization','projects/retro','projects/pendar','projects/pishkhan','projects/graffiti','projects/websites','projects/badbadak','projects/reading-research','social-responsibility/isar','social-responsibility/unesco']){
 const html=read(p+'/index.html');
 assert.ok(html.includes('rel="canonical" href="https://nimania.net/'+p+'/"'),p+' canonical');
 assert.ok(sitemap.includes('<loc>https://nimania.net/'+p+'/</loc>'),p+' sitemap');
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.doesNotMatch(html,/noindex|github\.io/);
 assert.doesNotMatch(html,/(?:href|src)="(?!https:|\/|#|mailto:)/,p+' has an unconverted relative link');
 for(const [,ref] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
  const q=ref.split(/[?#]/)[0];assert.ok(fs.existsSync(path.join(dist,q,q.endsWith('/')?'index.html':'')),p+' missing local target '+ref);
 }
}
// Owner request 2027-01-01: the channel page opens videos on YouTube, where his income comes from.
assert.doesNotMatch(read('videos/index.html'),/data-video="/);
assert.ok((read('videos/index.html').match(/data-yt="/g)||[]).length>=20,'Video archive is too short');
assert.ok((read('writing/index.html').match(/<li data-k="/g)||[]).length>=20,'Writing archive is too short');
// Owner decision 2026-12-26: home videos open on YouTube; the archive keeps in-page playback.
assert.ok((root.match(/href="https:\/\/www\.youtube\.com\/watch\?v=/g)||[]).length>=7,'Home must link its videos to YouTube');
assert.doesNotMatch(root,/data-video="/);
const find=read('jostoju/index.html');
assert.match(find,/content="noindex,follow"/);
assert.ok(!sitemap.includes('/jostoju/'));
assert.doesNotMatch(find,/(?:href|src)="(?!https:|\/|#|mailto:)|github\.io/,'search has an unconverted link');
for(const [,ref] of find.matchAll(/(?:href|src)="(\/[^"]*)"/g)){
 const q=ref.split(/[?#]/)[0];assert.ok(fs.existsSync(path.join(dist,q,q.endsWith('/')?'index.html':'')),'search missing local target '+ref);
}
assert.ok((find.match(/<li data-t="/g)||[]).length>=60,'Search list is too short');
assert.ok(root.includes('href="/jostoju/"'));
console.log('Videos, writings and project pages verified.');

// Reference books: independent catalogue and timestamped programme links.
for (const [slug,sec] of [['hirschman-exit-voice-loyalty',423],['olson-logic-of-collective-action',1090]]) {
 const book=read('references/'+slug+'/index.html');
 assert.ok(book.includes('https://youtu.be/7qCwncYLfoI?t='+sec));
 assert.ok(book.includes('اشاره‌شده در برنامهٔ نیما'));
 assert.match(book,/aria-current="(?:page|location)">ارجاعات و منابع/);
 assert.ok(read('references/index.html').includes('href="/references/'+slug+'/"'));
}
for (const page of ['index.html','ketab/index.html','videos/index.html','jan-kalam/index.html']) assert.ok(read(page).includes('href="/references/"'),page+' references link');
console.log('Reference books, index, edition links, canonical and source-video timestamps verified.');

const programmeReferences=read('videos/index.html').match(/<aside class="program-reference"[\s\S]*?<\/aside>/)?.[0];
assert.ok(programmeReferences,'Videos must expose the programme references');
for(const href of ['https://youtu.be/7qCwncYLfoI','/references/hirschman-exit-voice-loyalty/','/references/olson-logic-of-collective-action/']) assert.ok(programmeReferences.includes('href="'+href+'"'),href+' missing in programme references');
assert.equal((read('videos/index.html').match(/class="program-reference"/g)||[]).length,1);
assert.ok(programmeReferences.includes('href="https://youtu.be/lCdSMo5fiFM"') && programmeReferences.includes('href="/references/atabaki-authoritarian-modernization/"'));
console.log('Direct book references in Videos programme panel verified.');

const guide=read('videos/index.html').match(/<details class="programme-guide"[^>]*>[\s\S]*?<\/details>/)?.[0];
assert.ok(guide && guide.includes('آشنایی با برنامه‌ها'),'Collapsed programme guide missing');
assert.doesNotMatch(guide,/<details[^>]*\bopen\b/);
for(const slug of ['jan-kalam','barayand','karname','damasanj','radar']) assert.ok(guide.includes('href="/'+slug+'/"'),slug+' guide link missing');
assert.equal((read('videos/index.html').match(/class="filters"/g)||[]).length,1,'Expected single visible filter row');

const atabaki=read('references/atabaki-authoritarian-modernization/index.html');
const atabakiAscii=atabaki.replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
assert.ok(atabakiAscii.includes('9789643116170') && atabakiAscii.includes('9781784537067'));
assert.ok(read('references/index.html').includes('href="/references/atabaki-authoritarian-modernization/"'));
assert.ok(atabaki.includes('https://taaghche.com/book/149171/') && atabaki.includes('https://www.bloomsbury.com/uk/men-of-order-9781784537067/'));
assert.ok(atabaki.includes('https://youtu.be/lCdSMo5fiFM?t=195'));
console.log('Atabaki catalogue route and bibliography verified.');

const referenceIndex=read('references/index.html');
assert.equal((referenceIndex.match(/class="ref-cover"/g)||[]).length,3,'Three real reference covers');
for(const coverUrl of ['https://images.booksense.com/images/604/276/9780674276604.jpg','https://images.booksense.com/images/514/537/9780674537514.jpg','https://denabooks.com/wp-content/uploads/2023/07/2-13.jpg']) assert.ok(referenceIndex.includes('src="'+coverUrl+'"'),coverUrl+' missing');
assert.equal((referenceIndex.match(/منبع جلد:/g)||[]).length,3,'Cover source attribution');

// Protest atlas: every case stays readable without scripts, at its established fragment.
const protests=read('atlas/protests/index.html');
assert.match(protests,/rel="canonical" href="https:\/\/nimania\.net\/atlas\/protests\/"/);
for(let i=1;i<=45;i++)assert.ok(protests.includes('<details id="event-'+i+'"'),'Missing case '+i);
for(const id of ['compare','cases','method','map','pair','slogans','stats','gamaan'])assert.ok(protests.includes('id="'+id+'"'),id);
const protestIds=[...protests.matchAll(/<details id="event-(\d+)"/g)].map(m=>m[1]);
assert.equal(new Set(protestIds).size,protestIds.length,'Duplicate protest case id');
// Shahestan atlas: a separate evidence-based route, with the older atlas preserved.
const shah=read('atlas/shahestan/index.html');
assert.ok(read('atlas/index.html').includes('href="/atlas/shahestan/"'));
assert.ok(read('projects/index.html').includes('href="/atlas/shahestan/"'));
assert.match(shah,/rel="canonical" href="https:\/\/nimania\.net\/atlas\/shahestan\/"/);
assert.ok(sitemap.includes('<loc>https://nimania.net/atlas/shahestan/</loc>'));
assert.equal((shah.match(/<h1>/g)||[]).length,1);
assert.equal((shah.match(/data-phase="[012]"/g)||[]).length,3);
assert.equal((shah.match(/data-map="[^"]+"/g)||[]).length,7);
assert.ok(shah.includes('بدون مقیاس') && shah.includes('OpenStreetMap'));
assert.ok(!shah.includes('drive.google.com') && !shah.includes('book 1.pdf'));
console.log('Shahestan atlas: evidence notes, separate URL, sitemap, source attribution and navigation verified.');
assert.match(shah,/id="sa-geo-title"/);
assert.match(shah,/id="sa-urban-context-title"/);
assert.match(shah,/id="sa-terrain-title"/);
assert.equal((shah.match(/class="sa-terrain-card"/g)||[]).length,8);
assert.ok(shah.includes("۲۴٫۵ هکتار") && shah.includes("۲۷ قطعه") && shah.includes("دلیل ایمن‌بودن"));
assert.ok(shah.includes("۹ مرکز جدید") && shah.includes("۵٫۵ میلیون نفر") && shah.includes("۴۱٪"));
assert.equal((shah.match(/data-geo="[^"]+"/g)||[]).length,14);
assert.ok(shah.includes('۹۵۰ متر') && shah.includes('مرز دقیق زمین‌ها هنوز بازسازی نشده'));
assert.ok(shah.includes('https://www.openstreetmap.org/node/5894949558') && shah.includes('https://asmaneh.com/posts/iswqb/'));
console.log('Shahestan geographical anchor layer, uncertainty disclosure and links verified.');
assert.match(shah,/id="sa-data-title"/);
assert.match(shah,/id="sa-land-title"/);
assert.match(shah,/id="sa-people-title"/);
assert.match(shah,/id="sa-sector-title"/);
assert.equal((shah.match(/data-sector="[0-9]+"/g)||[]).length,5);
assert.ok(shah.includes("۲٬۴۲۱٬۵۰۰") && shah.includes("۴۷٫۲٪"));
assert.equal((shah.match(/data-people-view="[a-z]+"/g)||[]).length,2);
assert.ok(shah.includes("۱۸۹٬۲۲۷") && shah.includes("۱۸۹٬۲۰۰") && shah.includes("۳۵٬۵۰۰"));
assert.equal((shah.match(/data-land-view="[a-z]+"/g)||[]).length,3);
assert.ok(shah.includes("۲۲۲ + ۱۹۹ + حدود ۱۳۳ = ۵۵۴") && shah.includes("۱۲۱ + ۴۰ + ۴۳ + ۱۸ = ۲۲۲"));
assert.match(shah,/id="sa-district-title"/);
assert.match(shah,/id="sa-history-title"/);
assert.match(shah,/id="sa-precedents-title"/);
assert.equal((shah.match(/data-precedent="[a-z]+"/g)||[]).length,5);
assert.match(shah,/id="sa-model-title"/);
assert.match(shah,/id="sa-far-title"/);
assert.match(shah,/id="sa-far-area"/);
assert.match(shah,/id="sa-far-value"/);
assert.ok(shah.includes("۱٬۹۸۹٬۴۷۵") && shah.includes("۰٫۹۳"));
assert.match(shah,/id="sa-principles-title"/);
assert.equal((shah.match(/data-principle-kind="[a-z]+"/g)||[]).length,10);
assert.equal((shah.match(/data-principle-view="[a-z]+"/g)||[]).length,4);
assert.match(shah,/id="sa-contents-title"/);
assert.match(shah,/id="sa-print-button"/);
assert.equal((shah.match(/class="sa-print-sheet"/g)||[]).length,2);
const briefPrint=shah.split('<div id="sa-print-brief"')[1].split("</div>")[0];
assert.ok(briefPrint.includes("۲۹ مهر ۱۳۵۳") && briefPrint.includes("۲٫۳ کیلومتر تونل") && briefPrint.includes("۲۰۰ میلیون ریال") && briefPrint.includes("دو گزارش منظر و تقاضا"));
assert.ok(briefPrint.includes("۱۳۴۷–۱۳۵۰")&&briefPrint.includes("۵۳۲ هکتار")&&briefPrint.includes("مصوبه ۱۳۸۴"));
assert.ok(shah.includes("@media print") && shah.includes("window.print()"));
assert.match(shah,/id="sa-topic-query"/);
assert.match(shah,/id="sa-topic-results"/);
assert.match(shah,/const topicIndex=\[/);
assert.ok(shah.includes('[data-mob-view=metro]') && shah.includes('[data-design-stage=tange]'));
assert.ok(shah.includes('normalizeTopic') && shah.includes('sa-return'));

const offlineShah=read('atlas/shahestan/shahestan-atlas-offline.html');
assert.ok(shah.includes('download="shahestan-atlas-offline.html"'));
assert.ok(offlineShah.includes('data:font/woff2;base64,') && offlineShah.includes('SIL OPEN FONT LICENSE'));
assert.ok(offlineShah.includes('name="robots" content="noindex,follow"') && !sitemap.includes('shahestan-atlas-offline.html'));
assert.ok(offlineShah.includes('data-src="about:blank"') && !offlineShah.includes('drive.google.com'));
assert.ok(!offlineShah.includes('class="diner-global-nav"') && !offlineShah.includes('site-global.css') && !offlineShah.includes('src="/persian-digits.js"'));
assert.ok(offlineShah.includes('id="sa-model-svg"') && offlineShah.includes('data-demand-scenario="high"'));
assert.match(shah,/id="sa-archive-title"/);
assert.match(shah,/id="sa-services-title"/);
assert.match(shah,/id="sa-implementation-title"/);
assert.match(shah,/id="sa-demand-title"/);
assert.match(shah,/id="sa-faq-title"/);
assert.match(shah,/هفت پرسش متداول/);
assert.match(shah,/id="sa-quicknav"/);
assert.match(shah,/id="sa-topic-directory-list"/);
assert.match(shah,/id="sa-climate-title"/);
assert.match(shah,/تابستان؛ سایهٔ نمای جنوبی/);
assert.match(shah,/زمستان؛ ورود نور و گرمای خورشید/);
assert.match(shah,/id="sa-housing-title"/);
assert.equal((shah.match(/class="sa-housing-row"/g)||[]).length,4);
assert.match(shah,/حداقل ۴۰۰ متر مربع/);
assert.match(shah,/id="sa-finance-title"/);
assert.match(shah,/هفت وظیفهٔ سازمان اجرایی پیشنهادی/);
assert.match(shah,/۱ تا ۵ سال اول/);
assert.match(shah,/id="sa-culture-title"/);
assert.equal((shah.match(/class="sa-culture-card"/g)||[]).length,4);
assert.match(shah,/سالن ملی اپرا/);
assert.match(shah,/id="sa-gov-demand-title"/);
assert.match(shah,/۱٬۵۲۸٬۰۰۰ متر مربع/);
assert.match(shah,/۳۷۸٬۰۰۰ متر مربع/);
assert.match(shah,/id="sa-design-history-title"/);
assert.equal((shah.match(/data-design-stage="[a-z]+"/g)||[]).length,4);
assert.equal((shah.match(/data-demand-scenario="[a-z]+"/g)||[]).length,3);
assert.equal((shah.match(/data-parcel-step="[0-3]"/g)||[]).length,4);
assert.equal((shah.match(/data-light-view="[012]"/g)||[]).length,3);
assert.equal((shah.match(/class="sa-archive-card" data-archive-kind="[a-z]+"/g)||[]).length,26);
assert.ok(shah.includes('<meta property="og:image" content="https://nimania.net/assets/atlas/shahestan-og.jpg">'));
assert.ok(shah.includes('<meta property="og:image:width" content="1200">'));
assert.ok(shah.includes('<meta property="og:image:height" content="630">'));
assert.ok(shah.includes('<meta name="twitter:image" content="https://nimania.net/assets/atlas/shahestan-og.jpg">'));
assert.ok(shah.includes('og:image:alt'));
assert.ok(!root.includes('shahestan-og.jpg') && !projects.includes('shahestan-og.jpg'));
const shareCard=fs.readFileSync(path.join(dist,'assets/atlas/shahestan-og.jpg'));
assert.equal(shareCard.subarray(0,2).toString('hex'),'ffd8');
assert.ok(shareCard.length<180000);
assert.ok(shah.includes('href="/assets/atlas/shahestan-research-brief-1405-10-09.pdf"'));
assert.ok(!offlineShah.includes('id="sa-print-download"'));
const printPDF=fs.readFileSync(path.join(dist,'assets/atlas/shahestan-research-brief-1405-10-09.pdf'));
assert.equal(printPDF.subarray(0,5).toString('ascii'),'%PDF-');
assert.ok(printPDF.length>100000&&printPDF.length<400000);
assert.match(shah,/id="sa-today-landmarks-title"/);
assert.match(shah,/mapcarta.com\/W152850624/);
assert.match(shah,/mapcarta.com\/W677820655/);
assert.match(shah,/id="sa-afterlife-title"/);
assert.match(shah,/emam.com\/posts\/plain\/4106/);
assert.match(shah,/یک میلیون متر مربع/);
assert.match(shah,/id="sa-modern-library-title"/);
assert.match(shah,/۷ مرداد ۱۳۷۴/);
assert.match(shah,/pirraz-consulting.html/);
assert.match(shah,/id="sa-library-project-title"/);
assert.match(shah,/AJ-1977-01.pdf/);
assert.match(shah,/PA-1978-06.pdf/);
assert.match(shah,/von Gerkan/);
assert.match(shah,/id="sa-field-report-title"/);
assert.match(shah,/PA-1976-10.pdf/);
assert.match(shah,/کاشت ۵۰ درخت/);
assert.match(shah,/id="sa-award-title"/);
assert.match(shah,/PA-1978-01.pdf/);
assert.match(shah,/id="sa-tibbalds"/);
assert.match(shah,/Francis Tibbalds/);
assert.equal((shah.match(/data-archive-view="[a-z]+"/g)||[]).length,5);
assert.match(shah,/id="sa-mobility-title"/);
assert.equal((shah.match(/data-mob-view="[a-z]+"/g)||[]).length,3);
assert.equal((shah.match(/data-mob-station="[0-4]"/g)||[]).length,5);
assert.equal((shah.match(/data-atlas-export="[a-z]+"/g)||[]).length,5);
for(const [name,lines,pattern] of [
 ['shahestan-program-1976.csv',14,/5130000/],
 ['shahestan-reference-points.csv',8,/35\.746/],
 ['shahestan-population-employment-1976.csv',14,/189227/],
]){
 const direct=read('atlas/shahestan/'+name);
 assert.equal(direct.split('\r\n').length,lines);
 assert.match(direct,pattern);
 assert.ok(shah.includes('href="/atlas/shahestan/'+name+'" download='));
 assert.ok(!offlineShah.includes('href="/atlas/shahestan/'+name+'"'));
 assert.ok(!sitemap.includes(name));
}
assert.match(shah,/shahestan-archive-sources.csv/);
const sourceCSV=read("atlas/shahestan/shahestan-archive-sources.csv");
assert.equal(sourceCSV.split("\r\n").length,43);
assert.match(sourceCSV,/loc.gov\/loc\/lcib\/0408\/iran.html/);
assert.match(shah,/id="sa-architect-testimony-title"/);
assert.match(shah,/id="sa-early-plan-title"/);
assert.match(shah,/id="sa-later-plans-title"/);
assert.match(sourceCSV,/hoghogh.ai\/circulars\/c-ecf2705d/);
assert.match(shah,/id="sa-parliament-debate-title"/);
assert.match(sourceCSV,/amagestate.com\/legal\/abbasabad-tehran-master-plan-compensation/);
assert.match(sourceCSV,/Tehran-Metro-2019.pdf/);
assert.match(shah,/id="sa-metro-built-title"/);
assert.match(sourceCSV,/laws.tehran.ir\/Law\/TreeText\/5306/);
assert.match(shah,/id="sa-company-charter-title"/);
assert.match(sourceCSV,/oldid=97802/);
assert.match(shah,/id="sa-legal-history-title"/);
assert.match(sourceCSV,/c69d436a-355a-458e-b961-11bf113c0a3c/);
assert.match(shah,/id="sa-archive-roadmap-title"/);
assert.match(sourceCSV,/pirraz-consulting.html/);
assert.match(sourceCSV,/PA-1978-06.pdf/);
assert.match(sourceCSV,/emam.com\/posts\/plain\/4106/);
assert.ok(!sitemap.includes("shahestan-archive-sources.csv"));
assert.ok(!offlineShah.includes('href="/atlas/shahestan/shahestan-archive-sources.csv"'));
assert.match(shah,/shahestan-fact-ledger-1976.csv/);
const factCSV=read("atlas/shahestan/shahestan-fact-ledger-1976.csv");
assert.equal(factCSV.split("\r\n").length,42);
assert.match(factCSV,/housing.common.unit/);
assert.ok(!sitemap.includes("shahestan-fact-ledger-1976.csv"));
assert.match(shah,/class="sa-note sa-static-ledger"/);
assert.ok(!offlineShah.includes('href="/atlas/shahestan/shahestan-fact-ledger-1976.csv"'));
assert.match(shah,/housing.common.unit/);
assert.equal((shah.match(/data-model-pattern="[a-z]+"/g)||[]).length,2);
assert.equal((shah.match(/data-model-angle="[012]"/g)||[]).length,3);
assert.equal((shah.match(/data-history-view="[a-z]+"/g)||[]).length,3);
assert.equal((shah.match(/class="sa-event"/g)||[]).length,11);
assert.equal((shah.match(/data-district="[a-z]+"/g)||[]).length,8);
assert.match(shah,/id="sa-walk-next"/);
assert.equal((shah.match(/data-program-view="[0123]"/g)||[]).length,4);
assert.ok(shah.includes('۵٬۱۳۰٬۰۰۰') && shah.includes('۱٬۸۴۰٬۰۰۰') && shah.includes('۹۰ هزار متر مربع اختلاف'));
assert.ok(shah.includes('ذکر نشده') && shah.includes('۴۴٫۸٪') && shah.includes('۳۱٫۲٪'));
console.log('Shahestan master use programme, phase discrepancy and explicit missing value verified.');
// Scroll-driven 3D story on top of the Shahestan research file.
assert.ok(shah.includes('id="sa-story"') && shah.includes('id="st-canvas"') && offlineShah.includes('id="st-canvas"'));
assert.equal((shah.match(/data-st="[a-z0-9]+"/g)||[]).length,11);
assert.ok((shah.match(/<details class="file">/g)||[]).length>=38);
assert.ok(shah.includes('جای تک‌تک ساختمان‌ها') && shah.includes('Copernicus DEM') && shah.includes('id="sa-cite"'));
console.log('Shahestan 3D story, disclosed assumptions, collapsible research file and citation verified.');

// Shahestan album: own renders are labelled, every asset exists, and the route is indexable.
{
 const album=read('atlas/shahestan/album/index.html');
 assert.match(album,/rel="canonical" href="https:\/\/nimania\.net\/atlas\/shahestan\/album\/"/);
 assert.ok(sitemap.includes('<loc>https://nimania.net/atlas/shahestan/album/</loc>'));
 assert.ok(shah.includes('href="https://nimania.net/atlas/shahestan/album/"'));
 const files=[...new Set([...album.matchAll(/\/assets\/atlas\/album\/[\w.-]+/g)].map(m=>m[0]))];
 assert.equal(files.filter(f=>f.endsWith('.jpg')).length,35);
 assert.equal(files.filter(f=>f.endsWith('.webp')).length,70);
 for(const f of files)assert.ok(fs.statSync(path.join(dist,f)).size>10000,f);
 assert.equal((album.match(/بازسازی مفهومی" ?(?:loading|decoding)|بازسازی مفهومی"/g)||[]).length>=11,true);
 assert.ok(album.includes('https://mashruteh.org/wiki/')&&album.includes('آرشیو مشروطه')&&album.includes('کتاب اول طرح جامع'));
 assert.match(album,/<video controls playsinline preload="none"[^>]*poster="\/assets\/atlas\/film\/shahestan-film-poster\.jpg"/);assert.doesNotMatch(album,/autoplay/i);
 for(const f of ['shahestan-film.mp4','shahestan-film-poster.jpg'])assert.ok(fs.statSync(path.join(dist,'assets/atlas/film',f)).size>20000,f);
 console.log('Shahestan album: 11 labelled renders, 24 credited historical images, assets, sitemap and atlas link verified.');
}
