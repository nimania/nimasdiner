// Personal home at / and /nima/; legacy Diner landing at /diner/.
// HTML is imported from nimania/nimaafsharnaderi with tools/import-personal-home.py.
import fs from 'node:fs';
import {channelPage,hubPages,janKalamBlock,jananPage,programmeList} from './my-videos.mjs';
import {changeList,checkLinks,changesPage,changesFeed,addBell,addStructured} from './changes.mjs';
import {protestPlaces,iranHub,atlasHub,filmBank,sourcesPage,bookPages,theoryPages,karnamePage,ratingPage,peopleJSON,homeSlide,HOMECSS,eventsPage,peoplePage,theoriesHub,relationsPage,scenariosPage,signalsPage} from './protest-places.mjs';
const read=name=>fs.readFileSync(new URL('../content/personal-home/'+name,import.meta.url),'utf8');
const pick=(html,re)=>{const m=html.match(re);if(!m)throw Error('Personal page metadata missing');return m[1];};
const OTHER=JSON.parse(fs.readFileSync(new URL('../content/jan-kalam.json',import.meta.url),'utf8')).episodes.filter(e=>e.programme&&e.programme!=='jan-kalam');
function personalPages(date){
 return [['index.html','home.html'],['nima/index.html','nima.html'],['social-responsibility/index.html','social-responsibility.html'],['projects/index.html','projects.html'],['projects/retro/index.html','project-retro.html'],['projects/pendar/index.html','project-pendar.html'],['projects/pishkhan/index.html','project-pishkhan.html'],['projects/graffiti/index.html','project-graffiti.html'],['projects/websites/index.html','project-websites.html'],['projects/badbadak/index.html','project-badbadak.html'],['projects/reading-research/index.html','project-reading-research.html'],['social-responsibility/isar/index.html','isar.html'],['social-responsibility/unesco/index.html','unesco.html'],['videos/index.html','videos.html'],['writing/index.html','writing.html'],['ketab/index.html','ketab.html'],['references/index.html','references.html'],['references/hirschman-exit-voice-loyalty/index.html','reference-hirschman.html'],['references/olson-logic-of-collective-action/index.html','reference-olson.html'],['references/atabaki-authoritarian-modernization/index.html','reference-atabaki.html'],['jostoju/index.html','jostoju.html'],['jadval/index.html','jadval.html'],['nameh/index.html','nameh.html'],['social-responsibility/report-2010/index.html','report-2010.html']].map(([path,file])=>{
  let content=read(file);
  // The upstream writing list puts every programme text under /jan-kalam/; texts of other programmes live at /<programme>/<slug>/.
  for(const e of OTHER)content=content.replaceAll('/jan-kalam/'+e.slug+'/','/'+e.programme+'/'+e.slug+'/');
  // Keep the Diner entry visible on the personal homepage even after refreshing upstream content.
  if(file==='home.html'){
   content=content.replace('<li><a href="/diner/">نیما داینر</a></li>','<li><a class="diner-nav-link" href="/diner/">نیما داینر <span aria-hidden="true">↗</span></a></li>');
   content=content.replace('</head>','<style>.nima-site .top nav a.diner-nav-link{display:inline-flex;align-items:center;gap:.35rem;background:#ffce25;color:#1b1c1e!important;border:1px solid #d5a900;border-radius:999px;padding:.26rem .65rem;font-weight:800;white-space:nowrap;line-height:1.55}.nima-site .top nav a.diner-nav-link:hover,.nima-site .top nav a.diner-nav-link:focus-visible{background:#ffdf60;color:#1b1c1e!important;text-decoration:none;outline:2px solid #8a6800;outline-offset:2px}.diner-nav-link span{font-size:.85em}</style></head>');
  }
  return {path,content,index:!content.includes('content="noindex,follow"'),lastmod:date,
   title:pick(content,/<title>([^<]+)<\/title>/),
   description:pick(content,/<meta name="description" content="([^"]+)"/),
   searchText:pick(content,/<main[^>]*>([\s\S]*?)<\/main>/).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()};
 });
}
export function stagePersonalHome(pages, catalog, collections, date){
 const root=pages.find(p=>p.path==='index.html');
 if(!root)throw Error('Existing Diner home missing');
 const oldOrigin='https://nimania.github.io/nimasdiner';
 const diner=structuredClone(root);
 diner.path='diner/index.html';
 diner.content=diner.content.replaceAll('href="/nimasdiner/"','href="/nimasdiner/diner/"').replaceAll('href="'+oldOrigin+'/"','href="'+oldOrigin+'/diner/"').replaceAll('content="'+oldOrigin+'/"','content="'+oldOrigin+'/diner/"').replaceAll('"url":"'+oldOrigin+'/"','"url":"'+oldOrigin+'/diner/"');
 // A dedicated return link on the Diner landing; other Diner pages and canonical URLs remain untouched.
 diner.content=diner.content.replace('<main id="main">','<main id="main"><div class="wrap diner-back-home"><a href="/">خانه نیمانیا · سایت شخصی نیما افشارنادری <span aria-hidden="true">←</span></a></div>');
 diner.content=diner.content.replace('</head>','<style>.diner-back-home{padding-top:.75rem;padding-bottom:.1rem}.diner-back-home a{display:inline-flex;align-items:center;gap:.45rem;color:inherit;font-weight:650;font-size:.86rem;text-decoration:underline;text-underline-offset:.2em}.diner-back-home a:focus-visible{outline:2px solid currentColor;outline-offset:4px}</style></head>');
 // Keep the music link on the Diner landing footer only, not the personal homepage.
 const footerMatch=diner.content.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
 if(!footerMatch)throw Error('Diner footer missing');
 const footerAnchor='<a href="/nimasdiner/about/">';
 if(!footerMatch[0].includes(footerAnchor))throw Error('Diner footer navigation missing');
 const musicFooter=footerMatch[0].replace(footerAnchor,'<a href="/nimasdiner/diner/music/">آزمایشگاه صدا و پلی‌لیست‌های داینر</a>'+footerAnchor);
 diner.content=diner.content.replace(footerMatch[0],()=>musicFooter);
 diner.lastmod=date;
 // New root preserves the established root URL and legacy anchors; old Diner pages remain intact.
 // Repoint only navigation anchors, never the canonical, sitemap or deep-link targets.
 for (const page of pages) {
   if (page === root || page.path.startsWith('mermaid/') || page.path.startsWith('kerman/') || page.path.startsWith('kerman-csr/') || page.path.startsWith('payamavaran/')) continue;
   if (page.content.includes('class="person-body"')) {
     page.content=page.content.replaceAll('href="/media/">نیما افشارنادری','href="/">نیما افشارنادری')
       .replaceAll('href="/">داینر','href="/diner/">داینر')
       .replaceAll('href="/" class="person-cta">ورود به داینر نیما','href="/diner/" class="person-cta">ورود به داینر نیما')
       .replace('در صفحه اصلی سایت حفظ می‌شود.','در بخش مستقل داینر حفظ می‌شود.');
   } else if (page.content.includes('class="brand"')) {
     page.content=page.content.replaceAll('href="/nimasdiner/"','href="/nimasdiner/diner/"');
   }
 }
 pages.splice(pages.indexOf(root),1,...personalPages(date),diner);
 addSeries(pages,date);
 addAtlases(pages);
 addBell(pages);
 addStructured(pages);
}

// Keep the personal site shell in sync with future imports, including asset versions.
export function addAtlases(pages){
 const projects=pages.find(p=>p.path==='projects/index.html');
 const template=projects.content;
 const source=fs.readFileSync(new URL('../content/iran-atlas.html',import.meta.url),'utf8');
 const name='اطلس اعتراضات ایران از مشروطه تا امروز';
 const child='/atlas/protests/';
 // Owner request (31 Dec 2026): no other page links to the protest atlas for now. Set to true to list it again.
 const listProtests=false;
 const intro='جریان‌های سیاسی، گروه‌های اجتماعی و مطالبات را در اعتراض‌های ایران از سال ۱۲۸۴ تا ۱۴۰۵ مقایسه کنید و منابع هر رویداد را بخوانید.';
 const link='<a href="'+child+'">'+name+'</a>';
 const shahRoute='/atlas/shahestan/';
 const shahTitle='تهرانی که ساخته نشد؛ اطلس شهستان پهلوی';
 const shahIntro='اطلس تعاملی شهستان پهلوی در عباس‌آباد تهران؛ تاریخ طراحی، نقشهٔ موقعیت، آمار زیربنا، حمل‌ونقل و مدل سه‌بعدی مفهومی بر پایهٔ سند ۱۳۵۵.';
 const shahLink='<a href="'+shahRoute+'">'+shahTitle+'</a>';
 const shahSource=fs.readFileSync(new URL('../content/shahestan-atlas.html',import.meta.url),'utf8');
 const entry='<section id="iran-atlas"><h2><a href="/atlas/">اطلس‌ها</a></h2>'+(listProtests?'<div class="prose"><p>'+link+'</p><p>'+intro+'</p></div>':'')+'</section>';
 projects.content=template.replace('<section id="retro">',entry+'<section id="retro">')
   .replace('<li><a href="#retro">','<li><a href="/atlas/">اطلس‌ها</a></li><li><a href="#retro">');
 if(projects.content.includes(link)!==listProtests) throw Error('Atlas project entry missing');
 projects.content=projects.content.replace('</section><section id="retro">','<div class="prose"><p>'+shahLink+'</p><p>'+shahIntro+'</p></div></section><section id="retro">');
 if(!projects.content.includes(shahLink)) throw Error('Shahestan project entry missing');
 projects.searchText+=' اطلس‌ها '+(listProtests?name+' ':'')+shahTitle;
 function page(route,label,description,body,style='',script=''){
   const path=route.slice(1)+'index.html', title=label+' | نیما افشارنادری';
   if(pages.some(p=>p.path===path))throw Error('Duplicate '+path);
   const content=template
     .replace(/<main[^>]*>[\s\S]*?<\/main>/,()=>'<main id="main"><div class="wrap page">'+body+'</div></main>')
     .replaceAll('https://nimania.net/projects/','https://nimania.net'+route)
     .replaceAll('پروژه‌ها | نیما افشارنادری',title)
     .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+description)
     .replace('aria-current="page"','aria-current="location"')
     .replace('</head>',()=>style+'</head>').replace('</body>',()=>script+'</body>');
   if(!content.includes('<title>'+title+'</title>')||!content.includes('rel="canonical" href="https://nimania.net'+route+'"'))throw Error('Check atlas metadata');
   pages.push({path,content,index:true,lastmod:'2026-12-28',title,description,
     searchText:body.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()});
 }
 // Fragment-only links from the original atlas still point to the same cases.
 const legacy=`<script>
 function openLegacyCase(){
   if(/^#(?:event-[0-9]+|cases|compare|method)$/.test(location.hash))
     location.replace('/atlas/protests/'+location.hash);
 }
 openLegacyCase(); window.addEventListener('hashchange',openLegacyCase);
 </script>`;
 page('/atlas/','اطلس‌ها','مجموعهٔ اطلس‌های تعاملی نیما افشارنادری برای بررسی رویدادها، مقایسهٔ روندها و دسترسی به منابع.',
   atlasHub(source).body+(listProtests?'<section id="protests"><h2>'+link+'</h2><div class="prose"><p>'+intro+'</p></div></section>':''),atlasHub(source).style,legacy);
 page(child,name,intro,pick(source,/<main>([\s\S]*?)<\/main>/),
   pick(source,/(<style>[\s\S]*?<\/style>)/),pick(source,/(<script>[\s\S]*?<\/script>)/));
 pages.find(p=>p.path==='atlas/protests/index.html').lastmod='2026-12-31';
 pages.find(p=>p.path==='atlas/protests/index.html').unlisted=!listProtests;
 // Owner address (31 Dec 2026): /protest/ is the short address of the atlas and the base of its place pages.
 for(const x of [iranHub(),filmBank(),sourcesPage(),...bookPages(),theoriesHub(),...theoryPages(),karnamePage(),ratingPage(),eventsPage(),peoplePage(),relationsPage(),scenariosPage(),signalsPage(),...protestPlaces(source)]){
   page(x.route,x.title,x.description,x.body,x.style,x.script);
   Object.assign(pages.find(p=>p.path===x.route.slice(1)+'index.html'),{lastmod:x.lastmod,unlisted:!listProtests,...(x.noindex?{index:false}:{})});
   if(x.noindex){const p=pages.find(p=>p.path===x.route.slice(1)+'index.html');p.content=p.content.replace('<meta name="robots" content="index,follow">','<meta name="robots" content="noindex,follow">')}
 }
 // «تازه‌های نیمانیا» and its bell (owner's request, 2 Jan 2027): written by the git history of content/, see tools/changes.mjs.
 const news=checkLinks(changeList(),pages),nx=changesPage(news);
 page(nx.route,nx.title,nx.description,nx.body,nx.style,nx.script);
 pages.find(p=>p.path==='tazeha/index.html').lastmod=news[0]?.at.slice(0,10)||'2027-01-02';
 pages.push({path:'tazeha/feed.json',content:changesFeed(news),index:false});
 // Sealed pages: content/sealed/<address>.json holds only encrypted text. It opens with the owner's pass phrase (or his full link),
 // and neither is ever in this repository. Not listed, not indexed, not linked from any page.
 for(const f of fs.readdirSync(new URL('../content/sealed/',import.meta.url)).filter(f=>f.endsWith('.json'))){
   const route='/iran/'+f.slice(0,-5)+'/',box=fs.readFileSync(new URL('../content/sealed/'+f,import.meta.url),'utf8').trim();
   page(route,'صفحهٔ بسته','این صفحه با رمز باز می‌شود.','<div id="sealed" style="min-height:60vh"><form style="display:grid;gap:12px;max-width:420px"><label for="sealed-pass">این صفحه با رمز باز می‌شود.</label><input id="sealed-pass" name="password" type="password" autocomplete="current-password" required style="font:inherit;padding:12px 14px;min-height:48px"><label><input type="checkbox" id="sealed-show"> نمایش رمز</label><button type="submit" style="font:inherit;font-weight:700;min-height:48px;cursor:pointer">باز کن</button><p role="status"></p></form></div>','<meta name="referrer" content="no-referrer">',`<script type="application/json" id="sealed-data">${box}</script><script>(()=>{
const S='sealed:'+location.pathname,m=location.hash.match(/^#k=([\\w-]{43})/),el=document.getElementById('sealed'),form=el.querySelector('form'),inp=form.querySelector('#sealed-pass'),say=t=>form.querySelector('p').textContent=t;
const u=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),D=JSON.parse(document.getElementById('sealed-data').textContent),C=crypto.subtle,dec=(key,iv,x)=>C.decrypt({name:'AES-GCM',iv:u(iv)},key,u(x));
const show=async raw=>{const key=await C.importKey('raw',raw,'AES-GCM',false,['decrypt']),p=JSON.parse(new TextDecoder().decode(await dec(key,D.iv,D.data)));
document.title=p.title;document.head.insertAdjacentHTML('beforeend',p.style);el.outerHTML=p.body;
const t=document.createElement('template');t.innerHTML=p.script;for(const o of t.content.querySelectorAll('script')){const s=document.createElement('script');s.textContent=o.textContent;document.body.append(s)}scrollTo(0,0)};
const keep=k=>{try{sessionStorage.setItem(S,k)}catch(e){}};
let k=m&&m[1];try{k=k||sessionStorage.getItem(S)}catch(e){}
if(k)show(u(k)).then(()=>{keep(k);if(m)history.replaceState(null,'',location.pathname)}).catch(()=>say('این لینک کامل نیست. رمز را بنویسید.'));
form.querySelector('#sealed-show').addEventListener('change',ev=>inp.type=ev.target.checked?'text':'password');
form.addEventListener('submit',async ev=>{ev.preventDefault();say('در حال باز کردن…');const w=inp.value.replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ۀ/g,'ه').replace(/[\\s\\u200c\\u200e\\u200f\\u0654]/g,'');let raw;
try{const pk=await C.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:u(D.pass.salt),iterations:D.pass.n},await C.importKey('raw',new TextEncoder().encode(w),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);raw=new Uint8Array(await dec(pk,D.pass.iv,D.pass.key))}catch(e){say('رمز درست نیست.');return}
keep(btoa(String.fromCharCode(...raw)));await show(raw)});
})()</script>`);
   const p=pages.find(p=>p.path===route.slice(1)+'index.html');
   Object.assign(p,{index:false,unlisted:true,searchText:''});
   p.content=p.content.replace('<meta name="robots" content="index,follow">','<meta name="robots" content="noindex,nofollow,noarchive">');
   if(!p.content.includes('noindex,nofollow'))throw Error('Sealed page must be noindex');
 }
 {const to='/iran/baharestan/',t='بهارستان؛ اطلس ایران'; // moved on 31 Dec 2026, see docs/URL-STABILITY.md
  pages.push({path:'protest/baharestan/index.html',index:false,content:'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+'</title><link rel="canonical" href="https://nimania.net'+to+'"><meta http-equiv="refresh" content="0;url='+to+'"><script>location.replace("'+to+'"+location.hash)</script></head><body><p><a href="'+to+'">'+t+'</a></p></body></html>'});}
 pages.push({path:'protest/index.html',index:false,content:'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'</title><link rel="canonical" href="https://nimania.net'+child+'"><meta http-equiv="refresh" content="0;url='+child+'"><script>location.replace("'+child+'"+location.hash)</script></head><body><p><a href="'+child+'">'+name+'</a></p></body></html>'});
 page(shahRoute,shahTitle,shahIntro,pick(shahSource,/<main>([\s\S]*?)<\/main>/),pick(shahSource,/(<style>[\s\S]*?<\/style>)/),pick(shahSource,/(<script>[\s\S]*?<\/script>)/));
 const shahPage=pages.find(p=>p.path==='atlas/shahestan/index.html');
 shahPage.lastmod='2026-12-30';
 const shahOG='https://nimania.net/assets/atlas/shahestan-og.jpg';
 const shahAlt='تهرانی که ساخته نشد؛ اطلس شهستان پهلوی، بازسازی مفهومی سه‌بعدی طرح جامع ۱۳۵۵ روی تپه‌های عباس‌آباد.';
 const oldOG='<meta property="og:image" content="https://nimania.net/assets/personal/og.jpg">';
 // Album: our own conceptual renders, plus 1970s press and works images republished with their archive credited.
 const albumRoute=shahRoute+'album/', albumTitle='آلبوم شهستان پهلوی';
 const albumSource=fs.readFileSync(new URL('../content/shahestan-album.html',import.meta.url),'utf8');
 page(albumRoute,albumTitle,'عکس‌های مراسم سنگ بنا، نقشه‌های کتاب طرح جامع، ماکت‌ها و بریده‌های روزنامه از شهستان پهلوی، همراه بازسازی سه‌بعدی شهر.',
   pick(albumSource,/<main>([\s\S]*?)<\/main>/),pick(albumSource,/(<style>[\s\S]*?<\/style>)/),pick(albumSource,/(<script>[\s\S]*?<\/script>)/));
 const albumPage=pages.find(p=>p.path==='atlas/shahestan/album/index.html');
 albumPage.lastmod='2026-12-30';
 const albumOG='https://nimania.net/assets/atlas/album/shahestan-05-shahr-kamel.jpg', albumAlt='بازسازی مفهومی شهستان پهلوی، اگر ساخته می‌شد.';
 if(!albumPage.content.includes(oldOG))throw Error('Missing album share image metadata');
 albumPage.content=albumPage.content.replace(oldOG,'<meta property="og:image" content="'+albumOG+'"><meta property="og:image:width" content="2400"><meta property="og:image:height" content="1500"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="'+albumAlt+'"><meta name="twitter:image" content="'+albumOG+'"><meta name="twitter:image:alt" content="'+albumAlt+'">');
 if(!shahPage.content.includes(oldOG))throw Error('Missing Shahestan share image metadata');
 shahPage.content=shahPage.content.replace(oldOG,'<meta property="og:image" content="'+shahOG+'"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="'+shahAlt+'"><meta name="twitter:image" content="'+shahOG+'"><meta name="twitter:image:alt" content="'+shahAlt+'">');

 // Export the exact in-page dataset as a direct, no-script CSV, without a second data source.
 const factMatch=shahSource.match(/const atlasFactLedger=(\[[^\n]+\]);\n/);
 if(!factMatch)throw Error('Missing Shahestan facts');
 const facts=JSON.parse(factMatch[1]);
 if(!Array.isArray(facts)||!facts.length||facts.some(r=>r.length!==8)||new Set(facts.map(r=>r[0])).size!==facts.length)throw Error('Invalid Shahestan fact ledger');
 const csvHeader=['شناسه','بخش','شاخص','مقدار','واحد','نوع شاهد','منبع','ملاحظه'];
 const csvEscape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 const factCSV='\uFEFF'+[csvHeader,...facts].map(row=>row.map(csvEscape).join(',')).join('\r\n');
 pages.push({path:'iran/people.json',content:peopleJSON(),index:false});
 pages.push({path:'atlas/shahestan/shahestan-fact-ledger-1976.csv',content:factCSV,index:false});
 // Create all remaining direct CSVs from the same authoritative runtime literals.
 const atlasLiteral=name=>{
   const match=shahSource.match(new RegExp('const '+name+'=([^\\n]+);'));
   if(!match)throw Error('Missing Shahestan data '+name);
   return JSON.parse(match[1]);
 };
 const directDatasets=[
   ['shahestan-program-1976.csv',[atlasLiteral('atlasProgramHeader'),...atlasLiteral('drows').map(row=>[...row,atlasLiteral('atlasProgramSource')]),...atlasLiteral('atlasProgramTotals')]],
   ['shahestan-reference-points.csv',[atlasLiteral('atlasGeoHeader'),...Object.values(atlasLiteral('gdata')).map(r=>[r[1],r[0],r[3],r[4],r[2]])]],
   ['shahestan-population-employment-1976.csv',atlasLiteral('atlasPopulationRows')]
 ];
 for(const [name,rows] of directDatasets){
   if(rows.length<2||rows.some(row=>row.length!==rows[0].length))throw Error('Invalid Shahestan CSV '+name);
   const content='\uFEFF'+rows.map(row=>row.map(csvEscape).join(',')).join('\r\n');
   pages.push({path:'atlas/shahestan/'+name,content,index:false});
 }
 // Derive the source directory from the actual archive cards (one row per link).
 const sourceCards=[...shahSource.matchAll(/<article class="sa-archive-card" data-archive-kind="([a-z]+)"[^>]*>([\s\S]*?)<\/article>/g)];
 const plainArchive=value=>value.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
 const sourceRows=[['رده','نوع شاهد','عنوان','یادداشت','نام پیوند','نشانی']];
 for(const [,kind,card] of sourceCards){
   const state=card.match(/<span class="sa-archive-state">([\s\S]*?)<\/span>/),title=card.match(/<h4[^>]*>([\s\S]*?)<\/h4>/),note=card.match(/<p[^>]*>([\s\S]*?)<\/p>/);
   const links=[...card.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
   if(!state||!title||!note||!links.length)throw Error('Missing Shahestan archive source fields');
   for(const [,href,label] of links){
     const url=plainArchive(href);if(!url.startsWith('https://'))throw Error('Invalid archive URL');
     sourceRows.push([kind,plainArchive(state[1]),plainArchive(title[1]),plainArchive(note[1]),plainArchive(label),url]);
   }
 }
 if(!sourceCards.length||new Set(sourceRows.slice(1).map(r=>r[5])).size!==sourceRows.length-1)throw Error('Invalid or duplicate archive sources');
 const sourceCSV='\uFEFF'+sourceRows.map(row=>row.map(csvEscape).join(',')).join('\r\n');
 pages.push({path:'atlas/shahestan/shahestan-archive-sources.csv',content:sourceCSV,index:false});



 // Build a fully standalone, noindex edition from the same authoritative atlas source.
 // The embedded font is SIL OFL; include its full license in the downloadable HTML.
 const atlasFont=fs.readFileSync(new URL('../assets/personal/Estedad.woff2',import.meta.url)).toString('base64');
 const fontLicense=fs.readFileSync(new URL('../assets/personal/Estedad-OFL.txt',import.meta.url),'utf8').replaceAll('-->','-- >');
 const offlineCSS=`@font-face{font-family:Estedad;src:url(data:font/woff2;base64,${atlasFont}) format('woff2');font-weight:100 900;font-style:normal;font-display:swap}
 html{color-scheme:light;scroll-behavior:smooth}*{box-sizing:border-box}body{margin:0;background:#f8f6f1;color:#222725;font-family:Estedad,Tahoma,sans-serif;font-size:16px;line-height:1.9;direction:rtl}
 main.page{width:min(1150px,100%);margin:0 auto;padding:24px 18px 48px}a{color:#8f393a;text-decoration:underline;text-underline-offset:3px}button{font-family:inherit}h1,h2,h3,h4{line-height:1.6}p{margin:.65em 0}main.page .sa-mast{margin-top:10px}.shah-atlas .more{font-weight:650}
 .sa-offline-notice{margin:12px 0;padding:12px;border:1px solid #bba97d;border-radius:5px;background:#eee9d9;font-size:.86rem}
 .shah-atlas #sa-osm{display:none!important}.shah-atlas .sa-offline-link,.shah-atlas .sa-static-ledger{display:none}
 @media(max-width:700px){main.page{padding:10px 12px 32px}body{font-size:15px}}
 @media print{body{background:white}main.page{width:100%;padding:0}.shah-atlas button,.shah-atlas .sa-pills{display:none}.sa-offline-notice{border:0}.shah-atlas .sa-card,.shah-atlas .sa-detail{break-inside:avoid}}
 `;
 const offlineSource=shahSource
   .replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://nimania.net/atlas/shahestan/"><title>تهرانی که ساخته نشد | نسخهٔ مستقل آفلاین</title><style>'+offlineCSS+'</style><!-- '+fontLicense+' -->')
   .replace('<body><main>','<body><main class="page">')
   .replace('<a class="more" href="/atlas/">اطلس‌ها ←</a>','<a class="more" href="https://nimania.net/atlas/shahestan/">نسخهٔ آنلاین اطلس ↗</a><p class="sa-offline-notice">نسخهٔ مستقل برای مطالعهٔ بدون اینترنت؛ همهٔ داده‌های تعاملی داخل همین فایل هستند. نقشهٔ زندهٔ OSM و پیوند منابع بیرونی فقط با اینترنت باز می‌شوند. فایل‌های CSV را می‌توانید بدون اینترنت نیز دریافت کنید.</p>')
   .replace(/data-src="https:\/\/www\.openstreetmap\.org\/export\/embed\.html[^"]*"/,'data-src="about:blank"')
   .replace('<div class="sa-mapbox" id="sa-today" hidden>','<div class="sa-mapbox" id="sa-today" hidden><p class="sa-offline-notice">نقشهٔ زنده در نسخهٔ مستقل بارگذاری نمی‌شود؛ لینک نقشه پس از اتصال به اینترنت قابل استفاده است.</p>')
   .replace(/<a id="sa-offline-link"[^>]*>[\s\S]*?<\/a>/,'')
   .replace(/<a id="sa-print-download"[^>]*>[\s\S]*?<\/a>/,'')
   .replace(/<p class="sa-note sa-static-ledger">[\s\S]*?<\/p>/,'')
   .replace(/<p class="sa-note sa-static-datasets">[\s\S]*?<\/p>/,'')
   .replace(/<p class="sa-note sa-static-sources">[\s\S]*?<\/p>/,'')
   .replace(/<noscript>[\s\S]*?<\/noscript>/,'<noscript><style>.shah-atlas [data-atlas-export]{display:none!important}</style><p class="sa-note">بخش‌های اصلی متن قابل خواندن‌اند؛ برای نمودارها، جست‌وجو و خروجی آفلاین CSV جاوااسکریپت را فعال کنید.</p></noscript>');
 if(!offlineSource.includes('data:font/woff2;base64,')||!offlineSource.includes('noindex,follow')||offlineSource.includes('data-src="https://www.openstreetmap.org/export/embed.html'))throw Error('Offline atlas self-containment');
 pages.push({path:'atlas/shahestan/shahestan-atlas-offline.html',content:offlineSource,index:false});

}

// Preserve the established Jan Kalam archive and add program navigation after each feed refresh.
function addSeries(pages,date){
 const series=[
  [
    "jan-kalam",
    "جان کلام",
    "حرف اصلی چه بود؟",
    "PL7LmGD9xOFR4l_4B36Bm8N1fNl7BSvrtU",
    "گاهی از یک گفت‌وگوی دو ساعته فقط سی ثانیه‌اش دست‌به‌دست می‌شود. در جان کلام به اصل گفت‌وگو برمی‌گردم تا ببینم گوینده چطور به آن جمله رسیده است.",
    "از گفت‌وگو تا روایت",
    "ابتدا پرسش اصلی مصاحبه یا مناظره را پیدا می‌کنم. بعد استدلال هر طرف، شاهدی که می‌آورد و شرطی را که برای نتیجه‌گیری‌اش می‌گذارد، به زبان خودم بازگو می‌کنم. در مناظره‌ها به‌ویژه برایم مهم است که جواب هر کس در کنار همان پرسشی شنیده شود که از او پرسیده‌اند.",
    "اگر کسی بگوید «در صورت رفع تحریم‌ها، توافق ممکن است»، حذف چند کلمهٔ اول معنای حرف او را عوض می‌کند. در بازخوانی، این شرط‌ها را نگه می‌دارم و هر جا برداشت خودم را اضافه کنم، آن را از گفتهٔ گوینده جدا می‌کنم.",
    "برای فهمیدن نظر یک تحلیلگر دربارهٔ توافق، از جان کلام شروع کنید. برای مقایسهٔ توضیح‌های مختلف و شنیدن جمع‌بندی من، به برآیند بروید.",
    "abadi-fourth-option-2026-12-26"
  ],
  [
    "barayand",
    "برآیند",
    "کدام توضیح با شواهد بیشتر جور درمی‌آید؟",
    "",
    "دو طرف یک مذاکره ممکن است از «پیشرفت» حرف بزنند، در حالی که یکی از شروع گفت‌وگو راضی است و دیگری از امتیازی که فکر می‌کند گرفته است. در برآیند می‌پرسم چطور می‌شود میان این روایت‌ها داوری کرد.",
    "از یک پرسش تا چند پاسخ",
    "برای هر قسمت، گزارش‌ها، اسناد و دیدگاه‌های متفاوت را حول یک پرسش می‌خوانم. اگر چند رسانه یک خبر را از یک منبع نقل کرده باشند، آن را یک شاهد حساب می‌کنم. بعد می‌گردم ببینم چه شواهدی با توضیحی که به نظرم قانع‌کننده‌تر است سازگار نیست.",
    "از زاویهٔ رفتار و استراتژی، به گزینه‌های هر طرف نگاه می‌کنم. ادامهٔ مذاکره چه سودی برایش دارد؟ شکست آن برای چه کسی گران‌تر تمام می‌شود؟ در پایان می‌گویم کدام برداشت را محتمل‌تر می‌دانم و چه اطلاعاتی می‌تواند نظرم را تغییر دهد.",
    "جان کلام کمک می‌کند استدلال هر گوینده را بفهمیم. در برآیند، مسئولیت سنجش آن استدلال‌ها و نتیجه‌گیری با خود من است.",
    "barayand-02-2026-12-24"
  ],
  [
    "karname",
    "کارنامه",
    "بالاخره چه شد؟",
    "PLCoJwuTMWExc",
    "وقتی کسی می‌گوید «تا سه ماه دیگر توافق می‌شود»، روز اول همه درباره‌اش حرف می‌زنند. سه ماه بعد معمولاً خبر دیگری در صدر توجه است. کارنامه از همان روزِ سه ماه بعد شروع می‌شود.",
    "بازگشت به حرف روز اول",
    "به منبع اصلی برمی‌گردم و عبارت دقیق، تاریخ، مهلت و شرط‌های پیش‌بینی را کنار هم می‌گذارم. بعد شواهدی را که تا پایان آن مهلت در دسترس بوده بررسی می‌کنم. شروع مذاکره، اعلام تفاهم و امضای توافق سه اتفاق متفاوت‌اند. ملاک سنجش همان اتفاقی است که گوینده از آن حرف زده است.",
    "ممکن است بخشی از پیش‌بینی محقق شده باشد، شرط اولیه پیش نیامده باشد یا اطلاعات کافی برای داوری نداشته باشیم. این تفاوت‌ها را توضیح می‌دهم. همین معیار را برای پیش‌بینی‌های خودم هم به کار می‌برم.",
    "رادار نشانه‌های یک اتفاق احتمالی را دنبال می‌کند. کارنامه وقتی به آن برمی‌گردد که کسی ادعای مشخص و قابل سنجشی مطرح کرده باشد و موعد بررسی‌اش برسد."
  ],
  [
    "damasanj",
    "دماسنج",
    "نسبت به هفتهٔ پیش چه عوض شده؟",
    "PLfSijGhI3IqU",
    "ممکن است صبح با یک خبر، جنگ را نزدیک ببینیم و عصر با شنیدن خبر دیگری خیالمان راحت شود. در دماسنج بررسی می‌کنم در این فاصله چه تغییری در رفتار طرف‌ها رخ داده است.",
    "مقایسهٔ امروز با گذشته",
    "خبرهای مهم را کنار هم می‌گذارم و ارتباطشان را بررسی می‌کنم. مثلاً برای سنجش تنش، لحن مقام‌ها، ادامه یا توقف تماس‌های دیپلماتیک و تصمیم‌های عملی طرفین را جداگانه با دورهٔ قبل مقایسه می‌کنم.",
    "ممکن است تهدیدهای علنی بیشتر شده باشند و هم‌زمان مذاکره‌کنندگان برای دور بعدی تاریخ تعیین کرده باشند. در چنین وضعی توضیح می‌دهم هر نشانه از چه تغییری خبر می‌دهد و چرا تصویر کلی هنوز مبهم است.",
    "دماسنج تغییرات قابل مشاهده تا امروز را جمع‌بندی می‌کند. در رادار به سراغ اتفاق‌هایی می‌روم که باید در روزهای بعد مراقبشان باشیم."
  ],
  [
    "radar",
    "رادار",
    "حالا حواسمان به چه باشد؟",
    "",
    "گاهی خبر کوتاهی دربارهٔ ترکیب یک هیئت مذاکره‌کننده، پرسشی مهم‌تر از سخنرانی مفصل همان روز پیش می‌کشد. چرا این بار کارشناسان فنی هم همراه هیئت آمده‌اند؟",
    "از یک سرنخ تا آزمون آن",
    "در رادار، نشانه‌های اولیهٔ تغییر را از میان خبرها، اسناد و تصمیم‌های عمومی پیگیری می‌کنم. برای هر سرنخ چند توضیح ممکن را در نظر می‌گیرم. شاید مذاکره وارد جزئیات اجرایی شده باشد. شاید هم این کارشناسان در دورهای پیشین حضور داشته‌اند و تازه نامشان منتشر شده است.",
    "برای تشخیص این دو حالت، فهرست هیئت‌های قبلی، دستور جلسه و آنچه پس از نشست اعلام می‌شود اهمیت پیدا می‌کند. در پایان می‌گویم کدام اتفاق بعدی ارزش پیگیری دارد و چه چیزی می‌تواند برداشت اولیه را رد کند.",
    "در دماسنج می‌پرسیم سطح تنش چقدر تغییر کرده است. در رادار می‌پرسیم کدام تصمیم بعدی کمک می‌کند مسیر پیش رو را بهتر تشخیص بدهیم."
  ]
];
 const links='<nav class="shows" aria-label="معرفی برنامه‌ها">'+[['jan-kalam','جان کلام'],['janan-kalam','جانان کلام'],...series.slice(1)].map(([slug,name])=>'<a href="/'+slug+'/">'+name+'</a>').join('')+'</nav>';
 const style='<style>.shows{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 28px}.shows a{display:inline-block;font-size:16px;font-weight:650;padding:7px 15px;border:1px solid currentColor;border-radius:24px;text-decoration:none}.shows a:hover,.shows a:focus-visible,.shows a[aria-current]{background:#212226;color:white}.showStory{max-width:760px;margin:0 auto;padding:36px 0 72px;font-size:18px;line-height:2.1}.showStory h1{font-size:clamp(42px,8vw,76px);line-height:1.55;margin:12px 0}.showStory h2{font-size:1.32em;line-height:1.7;margin:30px 0 10px}.showStory p{margin:0 0 16px}.showStory .question{font-weight:750;font-size:1.28em;line-height:1.65}.showStory .watch{background:#ac1721;color:white;text-decoration:none;display:inline-block;padding:10px 20px;border-radius:6px;font-weight:700}.showStory .listen{display:inline-block;margin:8px 14px;text-decoration:underline}.showStory aside{border-top:1px solid #9997;margin-top:32px}.showStory a:focus-visible{outline:3px solid #137cb2;outline-offset:4px}</style>';
 const video=pages.find(p=>p.path==='videos/index.html');
 const template=video.content;
 const jan=pages.find(p=>p.path==='jan-kalam/index.html');
 const archive=jan.content.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1].replace(/^[\s\S]*?<\/section>/,'');
 for(const p of pages.filter(p=>['index.html','nima/index.html','videos/index.html'].includes(p.path))){
   const guideLinks=p.path==='videos/index.html'?'<details class="programme-guide" style="margin:12px 0 16px;border:1px solid var(--line);border-radius:4px;padding:8px 14px"><summary style="cursor:pointer;font-size:15px;font-weight:650;min-height:44px;display:list-item;padding-block:6px">آشنایی با برنامه‌ها</summary>'+links+'</details>':links;
   p.content=p.content.replace('</head>',style+'</head>').replace(/(<h2 id="inside">ویدئوها<\/h2>[\s\S]*?<\/div>|<h1>ویدئوها<\/h1>)/,'$1'+guideLinks);
 }
 // The index slide sits between the portrait and the videos.
 const home=pages.find(p=>p.path==='index.html'),spot='<section class="sec" id="videos">';
 if(!home.content.includes(spot))throw Error('Home page lost its videos section');
 home.content=home.content.replace(spot,()=>homeSlide()+'\n'+spot).replace('</head>',()=>HOMECSS+'</head>');
 // After the template is taken, so programme pages do not inherit the archive.
 video.content=channelPage(video.content);
 pages.push(...hubPages(template,date),jananPage(template,date,links.replace('href="/janan-kalam/"','aria-current="page" href="/janan-kalam/"'),style));
 for(const [slug,name,q,id,intro,how,method,example,diff,audio] of series){
   const path=slug+'/index.html',url='https://nimania.net/'+slug+'/';
   const list=slug==='jan-kalam'?null:programmeList(name);
   const dest=list?list.url.split('youtube.com/')[1]:id?'playlist?list='+id:'playlist?list=PLYZ7IaemQvX4';
   const label=list||id?'پلی‌لیست '+name+' در یوتیوب':'پلی‌لیست مرتبط «سناریوهای ایران» در یوتیوب';
   const story='<div class="wrap"><article class="showStory">'+links.replace('href="/'+slug+'/"','aria-current="page" href="/'+slug+'/"')+'<h1>'+name+'</h1><p class="question">'+q+'</p><p>'+intro+'</p><a class="watch" href="https://www.youtube.com/'+dest+'">▶ '+label+'</a>'+(audio?'<a class="listen" href="https://shows.acast.com/audio-novel/episodes/'+audio+'">شنیدن یک قسمت</a>':'')+(list||slug==='jan-kalam'?'</article></div>'+(list?list.html:janKalamBlock())+'<div class="wrap"><article class="showStory">':'')+'<h2>'+how+'</h2><p>'+method+'</p><p>'+example+'</p><aside><h2>تفاوت با برنامه‌های دیگر</h2><p>'+diff+'</p><a href="/videos/">همهٔ ویدئوها ←</a></aside></article></div>';
   const old=slug==='jan-kalam'?jan:null;
   const title=old?.title||name+' | '+q, description=old?.description||intro;
   let content=template.replace(/<main[^>]*>[\s\S]*?<\/main>/,'<main id="main">'+story+(slug==='jan-kalam'?'<div class="wrap"><p class="intro"><a class="more" href="/references/">ارجاعات و منابع جان کلام ←</a>؛ کتاب‌ها و آثار مورد اشاره در برنامه‌ها.</p></div>':'')+(old?'<div class="person-body">'+archive+'</div>':'')+'</main>')
   .replaceAll('https://nimania.net/videos/',url).replaceAll('ویدئوها | نیما افشارنادری',title+' | نیما افشارنادری')
   .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,'$1'+description)
   .replace('</head>',(old?old.content.match(/<style>[\s\S]*?<\/style>/)[0]:'')+style+'</head>');
   const item={path,title,description,index:true,content,lastmod:date,searchText:[name,q,intro,method,example,diff,old?.searchText].join(' ')};
   if(old)Object.assign(old,item);
   else {if(pages.some(p=>p.path===path))throw Error('Duplicate '+path);pages.push(item);}
 }
}
