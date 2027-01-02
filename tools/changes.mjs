// «تازه‌های نیمانیا» (/tazeha/) and the bell in the header (owner's request, 2 Jan 2027): every data change on the site, by itself.
// Source: the git history of content/. For each Tehran day the last state is compared with the last state of the day before,
// so nobody has to write a log and something added and removed on the same day does not show.
// Never listed: the protest atlas, sealed pages, the recording desk and topics (unlisted). What was taken down is counted, never named.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const DAYS=30;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const day=iso=>new Date(iso).toLocaleDateString('en-CA',{timeZone:'Asia/Tehran'});
const arr=(d,k)=>Array.isArray(d)?d:d?.[k]||[];
const by=(l,k)=>new Map(l.map(x=>[String(x[k]),x]));
// Every entry is one thing that was put on the site (owner's request, 2 Jan 2027: say exactly what, show a part of it, link to it):
// k = what was done, t = its title, x = a part of its own text, url = the exact place, img = picture, g = [key, name] to fold many of one kind on one day.
const cut=(s,n=210)=>{s=String(s??'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();return s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'').replace(/[،؛:.\s]+$/,'')+'…'};
// An edit is explained: which part changed, and the new sentences. The old wording is not shown, because it may have been taken out for a reason.
const sent=s=>String(s||'').replace(/\s+/g,' ').split(/(?<=[.؟!…])\s+/).map(x=>x.trim()).filter(Boolean),fresh=(o,n)=>{const S=new Set(sent(o));return sent(n).filter(x=>!S.has(x)).join(' ')};
const explain=(o,n)=>{const L=[],F=fresh(o.text,n.text),so=new Set((o.sources||[]).map(s=>s.url||s[0]||JSON.stringify(s))),ns=(n.sources||[]).filter(s=>!so.has(s.url||s[0]||JSON.stringify(s))).length;
 if(o.date!==n.date)L.push(`تاریخ از «${o.date}» به «${n.date}» تغییر کرد.`);
 if(o.title!==n.title)L.push('تیتر عوض شد.');
 if(o.text!==n.text)L.push(F?`متن اصلاح شد: «${cut(F,170)}»`:'متن کوتاه‌تر شد.');
 if(ns)L.push(ns===1?'یک منبع تازه اضافه شد.':`${ns} منبع تازه اضافه شد.`);
 if(!o.photo&&n.photo)L.push('عکس اضافه شد.');
 return L.join(' ')};
const local=id=>{const f=`/assets/my-videos/${id}.webp`;return fs.existsSync(new URL('..'+f,import.meta.url))?f:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`};
const video=v=>({op:'add',cat:'video',k:'این ویدئو را منتشر کردم',t:v.title,x:'',url:'https://www.youtube.com/watch?v='+v.id,img:local(v.id),g:['video','ویدئو']});
const pub=x=>!x.status||x.status==='published';
const PROG={barayand:'برآیند','janan-kalam':'جانان کلام'};
// file, list, key, category, what was done, name in the plural line, title, text, address, hub
const LISTS=[
 ['jan-kalam','episodes','slug','video',x=>`متن این ${PROG[x.programme]||'جان کلام'} را گذاشتم`,'متن برنامه','title','summary',x=>`/${x.programme||'jan-kalam'}/${x.slug}/`,'/jan-kalam/'],
 ['films','','id','iran',()=>'این فیلم را به فیلم‌های تاریخی اضافه کردم','فیلم تاریخی','title','note',x=>'/iran/films/#'+x.id,'/iran/films/'],
 ['books','','id','iran',x=>`این کتاب را به منابع اضافه کردم${x.author?'؛ نوشتهٔ '+x.author:''}`,'کتاب در منابع','title','note',x=>`/iran/sources/${x.id}/`,'/iran/sources/'],
 ['reviews','reviews','slug','diner',()=>'این نقد رستوران را گذاشتم','نقد رستوران','title','summary',x=>`/reviews/${x.slug}/`,'/reviews/'],
 ['editorial','articles','slug','diner',()=>'این مطلب را گذاشتم','مطلب','title','excerpt',x=>`/reading/${x.slug}/`,'/reading/'],
 ['prompts','prompts','slug','diner',()=>'این پرامپت را گذاشتم','پرامپت','title','summary',x=>`/prompts/${x.slug}/`,'/prompts/'],
 ['world-books','books','slug','diner',()=>'این کتاب را معرفی کردم','معرفی کتاب','title','description',x=>`/books/${x.group}/${x.slug}/`,'/library/'],
 ['courses','courses','slug','diner',()=>'این دوره را گذاشتم','دوره','title','description',x=>`/academy/${x.slug}/`,'/academy/'],
 ['photography','entries','slug','site',()=>'این مطلب عکاسی را گذاشتم','مطلب عکاسی','title','summary',x=>`/photography/${x.section}/${x.slug}/`,'/photography/'],
];
const quote=l=>l.slice(0,3).map(t=>'«'+t+'»').join('، ');
export function compare(file,a,b){ // a: state before (null when the file is new), b: state after (null when it was taken down)
 const out=[],put=(op,cat,k,t,x,url,g,img='')=>out.push({op,cat,k,t,x:cut(x),url,img,g}),gone=(cat,n,what,url)=>n>0&&put('cut',cat,'برداشته شد',`${n} ${what}`,'',url);
 let m=file.match(/^content\/protest-places\/([a-z0-9-]+)\.json$/);
 if(m){
  const url=`/iran/${m[1]}/`;
  if(!b){gone('iran',1,'صفحه از اطلس ایران','/iran/');return out}
  if(!a){
   const last=b.living&&[...b.events].filter(e=>e.kind!=='life').at(0);
   put('add','iran',b.living?'صفحهٔ این چهره را ساختم':'این صفحه را به اطلس ایران اضافه کردم',b.name,(b.hub||b.description||'')+(last?` از گفته‌ها: «${last.title}».`:''),url,b.living?['person','چهره در اطلس ایران']:['page','صفحه در اطلس ایران'],b.portrait?.src||'');return out}
  const A=by(a.events,'id'),what=e=>!b.living?`این رویداد را به صفحهٔ ${b.name} اضافه کردم`:e.kind==='life'?`این بخش از کار و زندگی ${b.name} را گذاشتم`:`این گفتهٔ ${b.name} را گذاشتم`;
  for(const e of b.events){const o=A.get(String(e.id)),at=`${url}#e${e.id}`,d=e.date?e.date+'. ':'';
   if(!o)put('add','iran',what(e),e.title,d+e.text,at,['say'+m[1],`مورد در صفحهٔ ${b.name}`]);
   else if(explain(o,e))put('edit','iran',`این مورد را در صفحهٔ ${b.name} تغییر دادم`,e.title,explain(o,e),at,['fix'+m[1],`اصلاح در صفحهٔ ${b.name}`]);}
  if(a.intro!==b.intro&&fresh(a.intro,b.intro))put('edit','iran',`معرفی صفحهٔ ${b.name} را تغییر دادم`,b.name,`متن تازه: «${cut(fresh(a.intro,b.intro),170)}»`,url);
  gone('iran',a.events.filter(e=>!b.events.some(x=>x.id===e.id)).length,`مورد از صفحهٔ ${b.name}`,url);
  return out;
 }
 m=file.match(/^content\/iran-theories\/([a-z0-9-]+)\.json$/);
 if(m){
  const url=`/iran/theories/${m[1]}/`;
  if(!b)gone('iran',1,'پرسش از نظریه‌ها','/iran/theories/');
  else if(!a)put('add','iran','این پرسش را باز کردم',b.name,b.intro,url);
  else{
   if(b.now&&a.now?.text!==b.now.text)put('edit','iran','وضع تازه را بالای این پرسش نوشتم',b.name,b.now.date+'. '+b.now.text,url);
   for(const [k,w] of [['intro','معرفی'],['agree','بخش «سر چه چیزی هم‌نظرند»'],['differ','بخش «اختلاف کجاست»']]){const F=fresh(a[k],b[k]);if(F)put('edit','iran',`${w} را در این پرسش تغییر دادم`,b.name,`متن تازه: «${cut(F,170)}»`,url)}
   {const id=v=>v.claim||v.who+v.event,A=new Map((a.views||[]).map(v=>[id(v),v]));for(const v of b.views||[]){const o=A.get(id(v));if(!o)put('add','iran',`این نظر را به «${b.name}» اضافه کردم`,v.short||v.claim,v.why,url,['vw'+m[1],`نظر در «${b.name}»`]);else if(o.short!==v.short||o.why!==v.why)put('edit','iran',`این نظر را در «${b.name}» تغییر دادم`,v.short||v.claim,`متن تازه: «${cut(fresh(o.why,v.why)||v.short,170)}»`,url,['ve'+m[1],`نظر تغییرکرده در «${b.name}»`])}
    gone('iran',(a.views||[]).filter(v=>!(b.views||[]).some(x=>id(x)===id(v))).length,`نظر از «${b.name}»`,url)}
   for(const [k,w] of [['pro',b.proTitle||'شواهد یک طرف'],['con',b.conTitle||'شواهد طرف دیگر']]){
   const old=new Set((a[k]||[]).map(x=>x.text));for(const x of b[k]||[])if(!old.has(x.text))put('add','iran',`این شاهد را به «${b.name}» اضافه کردم`,w,(x.date?x.date+'. ':'')+x.text,url,['ev'+m[1],`شاهد برای «${b.name}»`]);
   gone('iran',(a[k]||[]).length-(b[k]||[]).length,`شاهد از «${b.name}»`,url);}}
  return out;
 }
 const f=file.slice(8,-5);
 if(!b)return out;
 if(f==='my-videos'&&a){
  const A=by(a.videos,'id'),B=by(b.videos,'id');
  for(const v of b.videos)if(!A.has(v.id))out.push(video(v));
  gone('video',a.videos.filter(v=>!B.has(v.id)).length,'ویدئو از فهرست','/videos/');
 }
 if(f==='person-relations'&&a){
  const A=by(a.threads,'id'),who=t=>JSON.stringify((t.camps||[]).map(c=>[c.a,c.who])),say=t=>'پاسخ‌ها: '+t.camps.map(c=>`«${c.a}» (${c.who.length} نفر)`).join('، ');
  for(const t of b.threads){const o=A.get(t.id),at='/iran/relations/#'+t.id;
   if(!o)put('add','iran','این پرسش را در «مناسبات چهره‌ها» گذاشتم',t.q,say(t),at,['ask','پرسش در «مناسبات چهره‌ها»']);
   else if(who(o)!==who(t))put('edit','iran','پاسخ‌های این پرسش را در «مناسبات چهره‌ها» به‌روز کردم',t.q,say(t),at,['ans','پرسش به‌روزشده در «مناسبات چهره‌ها»']);}
  gone('iran',a.threads.filter(t=>!b.threads.some(x=>x.id===t.id)).length,'پرسش از «مناسبات چهره‌ها»','/iran/relations/');
 }
 if(f==='scenarios'){
  const url='/iran/scenarios/';
  if(!a){put('add','iran','این صفحه را ساختم','نقشهٔ سناریوها',`${b.futures.length} آینده برای ایران: `+b.futures.map(x=>x.name).join('، '),url);return out}
  const A=by(a.futures,'id'),W={likely:'محتمل',possible:'ممکن',doubt:'بعید'},names=(()=>{const c={};return s=>c[s]??=(()=>{try{return JSON.parse(fs.readFileSync(new URL(`../content/protest-places/${s}.json`,import.meta.url),'utf8')).name}catch{return s}})()})();
  for(const x of b.futures){const o=A.get(x.id);
   if(!o){put('add','iran','این سناریو را به نقشه اضافه کردم',x.name,x.text,url+'#'+x.id);continue}
   for(const [s,c] of Object.entries(x.cells)){const q=o.cells[s];if(c[0]==='term'||q&&q[0]===c[0])continue;
    put(q?'edit':'add','iran',q?`جای ${names(s)} را در نقشهٔ سناریوها عوض کردم`:`نظر ${names(s)} را در نقشهٔ سناریوها گذاشتم`,x.name,`${q&&W[q[0]]?`از «${W[q[0]]}» به «${W[c[0]]}». `:`${W[c[0]]}. `}${c[1]}`,url+'#'+x.id,[q?'mv':'cell',q?'جابه‌جایی در نقشهٔ سناریوها':'نظر در نقشهٔ سناریوها']);}}
 }
 if(f==='signals'){
  const url='/iran/signals/';
  if(!a){put('add','iran','این صفحه را ساختم','نشانه‌های میدان',`${b.signs.length} نشانهٔ اصلی: ${b.signs.map(s=>s.name).join('، ')}؛ و ${(b.micro||[]).length} نشانهٔ ریز.`,url);return out}
  const name=(s,id)=>s.states.find(x=>x.id===id)?.name||'',C=new Set;
  for(const s of b.signs){const o=a.current.reads[s.id],r=b.current.reads[s.id];if(o&&r&&o.state!==r.state){C.add(s.id);put('edit','iran','وضع این نشانهٔ میدان عوض شد',`${s.name}: از «${name(s,o.state)}» به «${name(s,r.state)}»`,`${r.now}. ${r.text}`,url+'#'+s.id)}}
  if(a.current.at!==b.current.at&&!C.size)put('edit','iran','نشانه‌های میدان را دوباره سنجیدم','وضع هیچ نشانهٔ اصلی عوض نشد',b.signs.filter(s=>b.current.reads[s.id]).map(s=>`${s.name}: ${b.current.reads[s.id].now}`).join('؛ '),url);
  const A=by(a.micro||[],'id');if(a.micro)for(const x of b.micro||[])if(!A.has(x.id))put('add','iran','این نشانهٔ ریز را اضافه کردم',x.name,x.note,url,['micro','نشانهٔ ریز']);
 }
 if(f==='karname'){
  const url='/iran/karname/',full=n=>b.speakers?.[n]||n,due=c=>c.due?'موعد: '+new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(c.due+'T09:00:00Z'))+'. ':'';
  if(!a){put('add','iran','این صفحه را ساختم','کارنامهٔ پیش‌بینی‌ها',`${b.claims.length} پیش‌بینی. ${b.intro||''}`,url);return out}
  const A=by(a.claims,'id');
  for(const c of b.claims){const o=A.get(c.id),at=url+'#'+c.id.toLowerCase(),w=(c.who||[]).map(full).join('، ');
   if(!o)put('add','iran',`این پیش‌بینی ${w} را در کارنامه ثبت کردم`,c.text,due(c)+(c.test||''),at,['claim','پیش‌بینی در کارنامه']);
   else if(c.result?.mark&&o.result?.mark!==c.result.mark)put('edit','iran',`نتیجهٔ این پیش‌بینی ${w} را ثبت کردم: ${c.result.mark}`,c.text,c.result.why,at,['mark','نتیجه در کارنامه']);}
  gone('iran',a.claims.filter(x=>!b.claims.some(y=>y.id===x.id)).length,'پیش‌بینی از کارنامه',url);
 }
 if(a&&b.now&&a.now?.text!==b.now.text&&(f==='scenarios'||f==='karname'))put('edit','iran','وضع تازه را بالای این صفحه نوشتم',f==='karname'?'کارنامهٔ پیش‌بینی‌ها':'نقشهٔ سناریوها',b.now.date+'. '+b.now.text,`/iran/${f}/`);
 const L=LISTS.find(x=>x[0]===f);
 if(L&&a){
  const [,k,key,cat,what,many,title,text,url,hub]=L,X=arr(a,k).filter(pub),Y=arr(b,k).filter(pub),A=by(X,key),B=by(Y,key);
  for(const x of Y)if(!A.has(String(x[key])))put('add',cat,what(x),x[title],x[text],url(x),[f,many]);
  gone(cat,X.filter(x=>!B.has(String(x[key]))).length,many,hub);
  if(f==='jan-kalam')for(const x of Y)if(x.youtubeId&&A.has(x.slug)&&!A.get(x.slug).youtubeId)put('add','video','ویدئوی این متن را اضافه کردم',x.title,x.summary,url(x),null,local(x.youtubeId));
 }
 return out;
}
export function changeList(now=new Date()){
 const git=(a,input)=>execFileSync('git',a,{cwd:new URL('..',import.meta.url),input,maxBuffer:1<<30});
 let log;try{log=git(['log','--first-parent','--format=%H %cI','--','content']).toString().trim().split('\n').filter(Boolean).map(l=>{const [sha,at]=l.split(' ');return {sha,at,day:day(at)}})}catch{return []}
 const from=day(new Date(now-DAYS*864e5)),days=[...new Set(log.map(c=>c.day))].filter(d=>d>=from).sort(),jobs=[];
 for(const d of days){
  const last=log.find(c=>c.day<=d),prev=log.find(c=>c.day<d);if(!prev||!last||last.day!==d)continue; // the oldest known state is only a baseline
  for(const l of git(['diff','--name-only','--no-renames',prev.sha,last.sha,'--','content']).toString().split('\n')){
   if(!/^content\/(?:protest-places\/|iran-theories\/)?[a-z0-9-]+\.json$/.test(l))continue;
   jobs.push({file:l,a:prev.sha,b:last.sha,day:d});
  }
 }
 const buf=jobs.length?git(['cat-file','--batch'],jobs.flatMap(j=>[j.a+':'+j.file,j.b+':'+j.file]).join('\n')+'\n'):Buffer.alloc(0);let p=0;
 const next=()=>{const e=buf.indexOf(10,p),h=buf.subarray(p,e).toString();p=e+1;if(/ missing$/.test(h))return null;const n=+h.split(' ')[2],t=buf.subarray(p,p+n).toString();p+=n+1;try{return JSON.parse(t)}catch{return null}};
 const items=[];
 for(const j of jobs){const a=next(),b=next(),L=compare(j.file,a,b);if(!L.length)continue;const at=new Date(git(['log','-1','--first-parent','--format=%cI',j.b,'--',j.file]).toString().trim()).toISOString();items.push(...L.map(x=>({...x,at})))}
 // Days before the video index was kept in this repository: counted by the videos' own dates.
 const first=(()=>{try{return day(git(['log','--first-parent','--format=%cI','--diff-filter=A','--','content/my-videos.json']).toString().trim().split('\n').at(-1))}catch{return ''}})(),today=day(now);
 if(/^\d/.test(first))for(const v of JSON.parse(fs.readFileSync(new URL('../content/my-videos.json',import.meta.url),'utf8')).videos)if(v.date>=from&&v.date<first)items.push({...video(v),at:v.date+'T16:30:00.000Z'});
 // Glossary entries appear on their publishOn day, not on the day they are written.
 for(const g of JSON.parse(fs.readFileSync(new URL('../content/glossary-entries.json',import.meta.url),'utf8')).entries)if(g.publishOn<=today&&g.publishOn>=from)items.push({op:'add',cat:'diner',k:'این واژه را به واژه‌نامهٔ رستوران اضافه کردم',t:g.fa,x:cut(g.summary),url:`/glossary/${g.slug}/`,img:'',g:['word','واژه'],at:g.publishOn+'T02:30:00.000Z'});
 return items.map(x=>({...x,k:fa(x.k),t:fa(x.t.replace(/^1 /,'یک ')),x:fa(x.x),id:crypto.createHash('sha1').update(day(x.at)+x.op+x.k+x.t+(x.op==='edit'?x.x:'')+x.url).digest('hex').slice(0,10)})).sort((a,b)=>b.at.localeCompare(a.at));
}
const CATS={iran:'اطلس ایران',video:'ویدئو و متن برنامه',diner:'نیما داینر',site:'بقیهٔ سایت'},OPS={add:['+','اضافه شد'],cut:['−','کم شد'],edit:['↻','تغییر کرد']};
const out=u=>/^https:/.test(u)?' target="_blank" rel="noopener"':'';
const row=x=>`<li data-id="${x.fid}" data-cat="${x.cat}" data-op="${x.op}"><a href="${esc(x.url)}"${out(x.url)}><i class="${x.op}" aria-hidden="true">${OPS[x.op][0]}</i><span class="tx"><small class="k">${esc(x.k)}</small><b>${esc(x.t)}</b>${x.x?`<span class="ex">${esc(x.x)}</span>`:''}${x.op==='cut'?'':`<em>${/youtube/.test(x.url)?'تماشا در یوتیوب':'خواندن در سایت'} ←</em>`}</span>${x.img?`<img src="${esc(x.img)}" alt="" width="${/portrait|atlas/.test(x.img)?'72" height="72" class="face':'144" height="81'}" loading="lazy">`:''}<time datetime="${x.at}">${fa(new Date(x.at).toLocaleTimeString('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit'}))}</time></a></li>`;
// One day's entries; more than FOLD of one kind become a group: a few are open, the rest open with a click, and the bell counts them as one.
const FOLD=4;
export function groups(items){
 const D=new Map();for(const x of items){const d=day(x.at),K=x.g?x.g[0]+x.op:x.id,M=D.get(d)||D.set(d,new Map()).get(d);M.set(K,[...(M.get(K)||[]),x])}
 return [...D].map(([d,M])=>[d,[...M.values()].flatMap(l=>l.length>FOLD?[{many:`${fa(l.length)} ${l[0].g[1]}`,op:l[0].op,at:l[0].at,l,id:crypto.createHash('sha1').update(d+l.map(x=>x.id)).digest('hex').slice(0,10)}]:l.map(x=>({l:[x],id:x.id,at:x.at})))]);
}
// Every line must lead to a page that exists; otherwise it leads to the nearest page above it.
export function checkLinks(items,pages){const P=new Map(pages.map(p=>['/'+p.path.replace(/index\.html$/,''),p.content]));return items.map(x=>{if(/^https:/.test(x.url))return x;let [u,h]=x.url.split('#');while(!P.has(u)&&u!=='/')u=u.replace(/[^/]+\/$/,'');return {...x,url:u+(h&&u===x.url.split('#')[0]&&P.get(u).includes(`id="${h}"`)?'#'+h:'')}})}
export function changesPage(items){
 const title=d=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T09:00:00Z'));
 const cats=Object.keys(CATS).filter(c=>items.some(x=>x.cat===c)),show=g=>{const l=g.l.map(x=>row({...x,fid:g.id}));return g.many?l.slice(0,3).join('')+`<li class="rest" data-rest><details><summary>${fa(l.length-3)} ${esc(g.l[0].g[1])} دیگر</summary><ul>${l.slice(3).join('')}</ul></details></li>`:l.join('')};
 const body=`<div class="tz"><h1>تازه‌های نیمانیا</h1><p class="intro">هر چیزی که در سی روز گذشته روی سایت گذاشته‌ام، اصلاح کرده‌ام یا برداشته‌ام؛ با بخشی از متن و لینک خودش.</p>${items.length?`<div class="fl" role="group" aria-label="صافی" hidden><button type="button" data-f="" aria-pressed="true">همه</button>${cats.map(c=>`<button type="button" data-f="${c}" aria-pressed="false">${CATS[c]}</button>`).join('')}<button type="button" data-f="cut" aria-pressed="false">برداشته‌شده‌ها</button></div>${groups(items).map(([d,G])=>`<section data-day="${d}"><h2>${title(d)}</h2><ul>${G.map(show).join('')}</ul></section>`).join('')}<p class="none" hidden>در این دسته خبری نیست.</p>`:'<p>فهرست تغییرها الان در دسترس نیست.</p>'}</div>`;
 const style=`<style>.tz{max-width:860px}.tz .fl{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.tz .fl[hidden]{display:none}.tz .fl button{font:inherit;font-size:15px;min-height:44px;padding:6px 16px;border:1px solid #b9bdc2;border-radius:999px;background:#fff;color:#1b1c1e;cursor:pointer}.tz .fl button[aria-pressed=true]{background:#1b1c1e;color:#fff;border-color:#1b1c1e}.tz section{display:block;border:0;padding:0;margin:36px 0 0}.tz section[hidden],.tz li[hidden]{display:none}.tz h2{font-size:21px;margin:0 0 10px}.tz ul{list-style:none;margin:0;padding:0}.tz section>ul{border-top:1px solid #d5d9dc}.tz li{border-bottom:1px solid #d5d9dc;margin:0}.tz details li:last-child{border:0}.tz li a{display:grid;grid-template-columns:30px minmax(0,1fr) auto 46px;gap:14px;align-items:start;padding:16px 10px;color:inherit;text-decoration:none}.tz li time{grid-column:4;grid-row:1}.tz li a:hover b,.tz li a:focus-visible b{text-decoration:underline}.tz .tx>*{display:block}.tz .k{font-size:14px;color:#5b6067;line-height:1.7}.tz b{font-size:17px;font-weight:700;line-height:1.75}.tz .ex{font-size:15.5px;line-height:1.95;color:#3c4046}.tz em{font-style:normal;font-size:14.5px;font-weight:650;color:#1f4787;margin-top:4px}.tz time{font-size:14px;color:#5b6067}.tz img{border-radius:8px;object-fit:cover;background:#dfe2e5}.tz img.face{border-radius:50%}.tz i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font-style:normal;font-weight:800;background:#e3f3e8;color:#14602f}.tz i.cut{background:#fbe6e4;color:#9b1c12}.tz i.edit{background:#e5ecf8;color:#1f4787}.tz li.new{background:#fff8dc}.tz summary{min-height:44px;padding:12px 54px 12px 10px;font-weight:650;cursor:pointer;color:#1f4787}@media (max-width:640px){.tz li a{grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;padding:16px 6px}.tz li i{display:none}.tz li time{grid-column:2;grid-row:1}.tz .tx{grid-column:1;grid-row:1/span 2}.tz li img{grid-column:2;grid-row:2;width:96px;height:54px}.tz li img.face{width:60px;height:60px}.tz summary{padding-right:6px}}</style>`;
 const script=`<script>(()=>{const f=document.querySelector('.tz .fl');if(!f)return;f.hidden=false;f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.f;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));let n=0;document.querySelectorAll('.tz section').forEach(s=>{let k=0;s.querySelectorAll('li[data-id]').forEach(l=>{const on=!v||l.dataset.cat===v||l.dataset.op===v;l.hidden=!on;k+=on});s.querySelectorAll('[data-rest]').forEach(r=>{r.hidden=!r.querySelector('li:not([hidden])')});s.hidden=!k;n+=k});document.querySelector('.tz .none').hidden=!!n})})()</script>`;
 return {route:'/tazeha/',title:'تازه‌های نیمانیا',description:'هر چیزی که تازه روی سایت نیمانیا گذاشته شده، با بخشی از متن و لینک: گفته‌ها، رویدادها، ویدئوها، پیش‌بینی‌ها و واژه‌ها.',body,style,script};
}
export const changesFeed=items=>JSON.stringify({items:groups(items).flatMap(([d,G])=>G.map(g=>{const x=g.l[0];return g.many?{id:g.id,op:g.op,k:x.op==='edit'?'اصلاح و به‌روز شد':'تازه روی سایت',t:g.many,x:fa(quote(g.l.map(y=>y.t)))+' و…',url:'/tazeha/',at:g.at}:{id:x.id,op:x.op,k:x.k,t:x.t,x:cut(x.x,100),url:x.url,at:x.at}})).slice(0,120)});
const BELL='<div class="bell"><a href="/tazeha/" aria-label="تازه‌های نیمانیا"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 8h-17C3.500 16 6 15 6 9z"/><path d="M10 20.500a2.200 2.200 0 0 0 4 0"/></svg><span class="bn" hidden></span></a></div>';
export function addBell(pages){
 let n=0;for(const p of pages){if(!/\.html$/.test(p.path)||p.content.includes('id="sealed"'))continue;const at='</nav>\n</div></header>';if(!p.content.includes('<header class="top">')||p.content.split(at).length!==2)continue;
  p.content=p.content.replace(at,()=>'</nav>\n'+BELL+'\n</div></header>').replace('</head>','<link rel="stylesheet" href="/assets/bell/bell.css"></head>').replace('</body>','<script src="/assets/bell/bell.js" defer></script></body>');n++}
 if(!n)throw Error('Bell not placed');return n;
}

// Pages of the personal shell that had no structured data get a plain WebPage and breadcrumb (additive; titles and addresses stay as they are).
export function addStructured(pages){
 const H='https://nimania.net',T=new Map(pages.map(p=>['/'+p.path.replace(/index\.html$/,''),p]));
 for(const p of pages){if(!p.index||!/index\.html$/.test(p.path)||p.path==='index.html'||p.content.includes('application/ld+json')||!p.content.includes('<header class="top">'))continue;
  const u='/'+p.path.replace(/index\.html$/,''),name=x=>(x.title||'').split(' | ')[0],trail=[{name:'خانه',item:H+'/'}];let at='/';
  for(const s of u.split('/').filter(Boolean)){at+=s+'/';const q=T.get(at);if(q?.index)trail.push({name:name(q),item:H+at})}
  const ld=[{'@context':'https://schema.org','@type':'WebPage',name:name(p),description:p.description,url:H+u,inLanguage:'fa',isPartOf:{'@type':'WebSite',name:'نیمانیا',url:H+'/'},author:{'@type':'Person',name:'نیما افشارنادری',url:H+'/nima/'}},{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:trail.map((x,i)=>({'@type':'ListItem',position:i+1,...x}))}];
  p.content=p.content.replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script></head>');}
}
