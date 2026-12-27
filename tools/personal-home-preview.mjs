// Personal home at / and /nima/; legacy Diner landing at /diner/.
// HTML is imported from nimania/nimaafsharnaderi with tools/import-personal-home.py.
import fs from 'node:fs';
const read=name=>fs.readFileSync(new URL('../content/personal-home/'+name,import.meta.url),'utf8');
const pick=(html,re)=>{const m=html.match(re);if(!m)throw Error('Personal page metadata missing');return m[1];};
function personalPages(date){
 return [['index.html','home.html'],['nima/index.html','nima.html'],['social-responsibility/index.html','social-responsibility.html'],['projects/index.html','projects.html'],['projects/retro/index.html','project-retro.html'],['projects/pendar/index.html','project-pendar.html'],['projects/pishkhan/index.html','project-pishkhan.html'],['projects/graffiti/index.html','project-graffiti.html'],['projects/websites/index.html','project-websites.html'],['projects/badbadak/index.html','project-badbadak.html'],['projects/reading-research/index.html','project-reading-research.html'],['social-responsibility/isar/index.html','isar.html'],['social-responsibility/unesco/index.html','unesco.html'],['videos/index.html','videos.html'],['writing/index.html','writing.html'],['ketab/index.html','ketab.html'],['jostoju/index.html','jostoju.html'],['jadval/index.html','jadval.html'],['nameh/index.html','nameh.html'],['social-responsibility/report-2010/index.html','report-2010.html']].map(([path,file])=>{
  const content=read(file);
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
 diner.lastmod=date;
 // New root preserves the established root URL and legacy anchors; old Diner pages remain intact.
 // Repoint only navigation anchors, never the canonical, sitemap or deep-link targets.
 for (const page of pages) {
   if (page === root || page.path.startsWith('mermaid/') || page.path.startsWith('kerman/') || page.path.startsWith('kerman-csr/')) continue;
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
}
