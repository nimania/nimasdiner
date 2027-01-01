// Pages of «اطلس ایران»: /iran/<slug>/ from content/protest-places/<slug>.json.
// Events are plain HTML (readable without scripts); the script only traces one person or group.
import fs from 'node:fs';
import {pick,personVideos,ownVideo} from './my-videos.mjs';
const dir=new URL('../content/protest-places/',import.meta.url);
const part=f=>fs.readFileSync(new URL(f,dir),'utf8');
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Videos are named, because «youtube.com» says nothing about who is speaking.
const VIDEO={'https://www.youtube.com/watch?v=EUJPZhIGR0w':'مستند منوتو','https://www.youtube.com/watch?v=i8-BoWnuCgY':'مستند «سردار سپه»'};
const host=u=>VIDEO[u]||(/youtube\.com\/watch\?v=/.test(u)?(ownVideo(u.split('v=')[1])?'جان کلام نیما، یوتیوب':'گفت‌وگوی اصلی، یوتیوب'):'')||new URL(u).hostname.replace(/^www\./,'');
// Books and sources. An event names its book as "book":[["<id in content/books.json>","<pages>"]].
const BOOKS=JSON.parse(fs.readFileSync(new URL('../content/books.json',import.meta.url),'utf8'));
const book=id=>{const b=BOOKS.find(x=>x.id===id);if(!b)throw Error('No book '+id);return b};
const cite=b=>`<a href="/iran/sources/${b[0]}/">${esc(book(b[0]).author)}، ${esc(book(b[0]).title)}</a>، ص ${esc(b[1])}`;
const SITE={'en.wikipedia.org':'ویکی‌پدیای انگلیسی','fa.wikipedia.org':'ویکی‌پدیای فارسی','fa.wikisource.org':'ویکی‌نبشته','iranicaonline.org':'دانشنامهٔ ایرانیکا','cambridge.org':'انتشارات دانشگاه کمبریج','hamshahrionline.ir':'همشهری آنلاین','qdl.qa':'کتابخانهٔ دیجیتال قطر؛ اسناد بریتانیا','history.state.gov':'اسناد تاریخی وزارت خارجهٔ آمریکا','whc.unesco.org':'میراث جهانی یونسکو','youtube.com':'یوتیوب','bbc.com':'بی‌بی‌سی','bbc.co.uk':'بی‌بی‌سی','irannamag.com':'ایران‌نامه','kojaro.com':'کجارو','afsa.org':'انجمن خدمات خارجی آمریکا','encyclopedia.com':'Encyclopedia.com','ensani.ir':'پرتال علوم انسانی','psri.ir':'مؤسسهٔ مطالعات و پژوهش‌های سیاسی','historydocuments.ir':'مرکز بررسی اسناد تاریخی','isna.ir':'ایسنا','irna.ir':'ایرنا','en.wikishia.net':'ویکی‌شیعه','fa.wikishia.net':'ویکی‌شیعه','rezashahbook.com':'سایت کتاب در جستجوی رضاشاه','time.com':'تایم','content.time.com':'تایم','nytimes.com':'نیویورک تایمز','commons.wikimedia.org':'ویکی‌مدیا'};
// Every source of the given pages, by site; each link carries the events that use it.
function sites(P,where){
 const S=new Map();
 for(const p of P)for(const e of p.events)for(const u of new Set(e.sources)){const h=new URL(u).hostname.replace(/^www\./,''),n=SITE[h]||h;if(!S.has(n))S.set(n,new Map());const m=S.get(n);if(!m.has(u))m.set(u,[]);m.get(u).push(where?`${p.name}: ${e.title}`:e.title)}
 const L=[...S].map(([n,m])=>[n,[...m]]).sort((a,b)=>b[1].length-a[1].length);
 return {n:L.reduce((a,x)=>a+x[1].length,0),html:L.map(([n,m])=>`<details class="sr" data-q="${esc([n,...m.flatMap(x=>x[1])].join(' '))}"><summary><strong>${/^[\w.-]+$/.test(n)?`<bdi dir="ltr">${n}</bdi>`:esc(n)}</strong> <span class="mute">${fa(m.length)} منبع</span></summary><ul>${m.map(([u,t])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(VIDEO[u]||t.slice(0,3).join('، ')+(t.length>3?` و ${fa(t.length-3)} رویداد دیگر`:''))}</a></li>`).join('')}</ul></details>`).join('\n')};
}
const SRC='.place .clm{display:grid;gap:4px;margin:14px 0;padding:12px 16px;border-inline-start:3px solid #f0b64a;background:#f0b64a14;border-radius:4px}.place .clm span{color:var(--mute);font-size:15px}.place .st::before{content:none!important;display:none}.place .st{background:none;border:1px solid #f0b64a;color:#f0b64a}.place .vl{border-top:1px solid var(--line)}.place .vl summary{cursor:pointer;min-height:46px;padding:10px 0;font-weight:650}.place .vl small{color:var(--mute);font-weight:400}.place .vl ul{list-style:none;margin:0 0 14px;padding:0}.place .vl li{padding:7px 0;border-top:1px solid var(--line)}.place.hub .grp{margin:48px 0 4px;font-size:28px}.place .srcs{display:block;margin-top:44px;max-width:860px}.place .srcs .bk a:not(.rd),.place .srcs li a{text-underline-offset:4px}.place .srcs h2{font-size:24px;margin:30px 0 8px}.place .bk{padding:16px 0;border-top:1px solid var(--line);scroll-margin-top:16px}.place .bk:target{background:var(--soft);padding-inline:14px}.place .bk h3{font-size:20px;line-height:1.6;margin:0}.place .bk p{margin:4px 0;max-width:70ch}.place .rd{display:inline-block;margin:8px 0 2px;padding:9px 18px;border-radius:6px;background:#f0b64a;color:#131416;font-weight:700;text-decoration:none}.place .sr{border-top:1px solid var(--line)}.place .sr summary{padding:10px 0;cursor:pointer}.place .sr ul{margin:0 0 14px;padding-inline-start:22px}.place .sr li{margin:5px 0;line-height:1.8;overflow-wrap:anywhere}.place .sr[hidden],.place .bk[hidden]{display:none}';
// The list at the foot of a page.
function pageSources(p){
 const B=new Map();for(const e of p.events)for(const [id,pg] of e.book||[]){book(id);B.set(id,(B.get(id)||0)+1)}
 const s=sites([p]);
 return `<section class="srcs" id="sources"><h2>منابع این صفحه</h2>${[...B].map(([id,n])=>{const b=book(id);return `<div class="bk"><h3>${esc(b.title)}</h3><p>${esc(b.author)}، ${esc(b.year)}. در ${fa(n)} رویداد این صفحه با شمارهٔ صفحه آمده است.</p><p><a href="/iran/sources/${id}/">صفحهٔ این منبع و راه خواندن آن ←</a></p></div>`}).join('')}<p class="mute">${fa(s.n)} سند، مقاله و ویدئو. روی هر نام بزنید تا لینک‌ها باز شود.</p>${s.html}<p><a href="/iran/sources/">همهٔ منابع و کتاب‌های اطلس ایران ←</a></p></section>`;
}
// The shelf at /iran/sources/ and one page per registered source at /iran/sources/<id>/.
const KIND={book:'کتاب‌ها',paper:'دفترها و مقاله‌ها',video:'مستندها'};
const READ={full:k=>k==='video'?'متن کامل بررسی شد':'کامل خوانده شد',part:()=>'بخشی خوانده شد',queue:()=>'در صف خواندن'};
const places=()=>fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(new URL(f,dir),'utf8')));
const uses=(p,b)=>p.events.filter(e=>(e.book||[]).some(x=>x[0]===b.id)||(b.kind==='video'&&e.sources.includes(b.link)));
const bookTitle=b=>b.fa?`${esc(b.fa)} <span class="mute"><bdi dir="ltr">${esc(b.title)}</bdi></span>`:esc(b.title);
const SHELF='.place .tag{display:inline-block;padding:1px 10px;border:1px solid var(--line);border-radius:99px;font-size:14px;color:var(--ink);opacity:.85}.place .use{list-style:none;margin:0;padding:0}.place .use li{border-top:1px solid var(--line);padding:11px 0;line-height:1.9}.place .use a{font-weight:700}.place .pts{margin:0;padding-inline-start:20px;max-width:70ch}.place .pts li{margin:9px 0;line-height:2}';
export function sourcesPage(){
 const P=places(),s=sites(P,true);
 const shelf=k=>BOOKS.filter(b=>b.kind===k).map(b=>{const n=P.reduce((a,p)=>a+uses(p,b).length,0);return `<div class="bk" id="${b.id}" data-q="${esc([b.title,b.fa||'',b.author,b.note,b.rights].join(' '))}"><h3><a href="/iran/sources/${b.id}/">${bookTitle(b)}</a></h3><p>${esc(b.author)}، ${esc(b.year)}</p><p><span class="tag">${READ[b.read](b.kind)}</span> <span class="mute">${n?`منبع ${fa(n)} رویداد`:'هنوز به آن ارجاع نداده‌ایم'}</span></p></div>`}).join('');
 const body=`<div class="place"><a class="more" href="/iran/">اطلس ایران ←</a><h1>منابع و کتاب‌ها</h1><p class="intro">همهٔ منبع‌هایی که برای اطلس ایران در دسترس داریم: ${fa(BOOKS.length)} کتاب، دفتر و مستند با صفحهٔ جدا، و ${fa(s.n)} لینک سند، مقاله و ویدئو.</p><input class="fq" type="search" placeholder="جست‌وجو: میلانی، کسروی، راه‌آهن…" aria-label="جست‌وجوی منبع"><p class="mute" aria-live="polite" data-n></p>
${Object.entries(KIND).map(([k,t])=>`<section class="srcs" id="${k==='book'?'books':k}"><h2>${t}</h2>${shelf(k)}</section>`).join('')}<section class="srcs" id="links"><h2>سندها، مقاله‌ها و ویدئوها</h2><p class="mute">روی هر نام بزنید تا لینک‌ها و رویدادهایی که از آن‌ها استفاده کرده‌اند باز شود.</p>${s.html}</section>
<p class="mute note">فیلم‌های تاریخی فهرست جداگانه‌ای دارند: <a href="/iran/films/">بانک فیلم</a>. آمدن یک منبع در این فهرست به معنی پذیرفتن داوری‌های آن نیست.</p></div>`;
 return {route:'/iran/sources/',title:'منابع و کتاب‌های اطلس ایران',description:`فهرست ${fa(BOOKS.length)} کتاب، دفتر و مستند و ${fa(s.n)} لینک منبع اطلس ایران، با رویدادهایی که به آن‌ها تکیه دارند.`,lastmod:'2027-01-01',body,style:STYLE.replace('</style>',()=>part('dark.css')+SRC+SHELF+'.place .fq{width:100%;max-width:460px;margin:18px 0 6px;padding:12px 14px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink);font:inherit}</style>'),script:`<script>(()=>{const q=document.querySelector('.fq'),L=[...document.querySelectorAll('[data-q]')],n=document.querySelector('[data-n]'),c=s=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u0654]/g,'').toLowerCase();q.addEventListener('input',()=>{const w=c(q.value).split(/\\s+/).filter(Boolean);let k=0;L.forEach(d=>{const h=!w.every(x=>c(d.dataset.q).includes(x));d.hidden=h;k+=!h});n.textContent=w.length?k.toLocaleString('fa-IR')+' مورد':''})})()</script>`};
}
export function bookPages(){
 const P=places();
 return BOOKS.map(b=>{
  const U=P.map(p=>[p,uses(p,b)]).filter(x=>x[1].length),n=U.reduce((a,x)=>a+x[1].length,0),name=b.fa||b.title;
  const list=U.map(([p,E])=>`<h3><a href="/iran/${p.slug}/">${esc(p.name)}</a> <span class="mute">${fa(E.length)} رویداد</span></h3><ul class="use">${E.map(e=>{const c=(e.book||[]).find(x=>x[0]===b.id);return `<li><a href="/iran/${p.slug}/#e${e.id}">${esc(e.title)}</a> <span class="mute">${esc(e.date)}${c?`، ص ${esc(c[1])}`:''}</span></li>`}).join('')}</ul>`).join('');
  const body=`<div class="place"><a class="more" href="/iran/sources/">منابع و کتاب‌ها ←</a><h1>${esc(name)}</h1>${b.fa?`<p class="mute"><bdi dir="ltr">${esc(b.title)}</bdi></p>`:''}<p class="intro">${esc(b.author)}، ${esc(b.year)}${b.isbn?`. شابک <bdi dir="ltr">${b.isbn}</bdi>`:''}</p><p><span class="tag">${READ[b.read](b.kind)}</span></p><section class="srcs"><p>${esc(b.note)}</p><a class="rd" href="${b.link}" target="_blank" rel="noopener noreferrer">${esc(b.button)}</a><p class="mute">${esc(b.rights)}</p>${b.points?.length?`<h2>در این منبع چه هست</h2><ul class="pts">${b.points.map(([t,g])=>`<li>${esc(t)} <span class="mute">ص ${esc(g)}</span></li>`).join('')}</ul>`:''}<h2>در اطلس کجا آمده</h2>${list||'<p>هنوز در هیچ رویدادی به آن ارجاع نداده‌ایم.</p>'}</section></div>`;
  return {route:`/iran/sources/${b.id}/`,title:`${name}؛ ${b.author}`,description:`${b.note}${n?` منبع ${fa(n)} رویداد اطلس ایران.`:''}`.slice(0,300),lastmod:'2027-01-01',body,noindex:!n,style:STYLE.replace('</style>',()=>part('dark.css')+SRC+SHELF+'</style>'),script:''};
 });
}
const KINDS={build:'ساخت و تغییر بنا',law:'قانون و سیاست',life:'فرهنگ و زندگی',street:'تجمع و اعتراض',armed:'جنگ و خشونت'};
const TOP={build:4,law:24,life:44,street:64,armed:84};
export function protestPlaces(atlas){
 const cases=Object.fromEntries([...atlas.matchAll(/<details id="event-(\d+)"[^>]*><summary><time>([^<]+)<\/time><strong>([^<]+)/g)].map(m=>[m[1],{date:m[2],title:m[3]}]));
 const prov=JSON.parse(atlas.match(/MAP=\{"prov":(\[\[.*?\]\]),"city"/s)[1]).map(v=>v[1]);
 const all=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(new URL(f,dir),'utf8')));
 return all.map(p=>render(p,cases,prov,links(p,all)));
}
// Front pages: one calm list. Every subject is one row: picture, name, sentence, one link.
const CARDS=`.place.hub{max-width:980px}.place.hub h1{font-size:clamp(34px,4.4vw,54px);margin:14px 0 6px}.place.hub .intro{font-size:18px;line-height:1.9;color:var(--mute)}.cards{margin-top:34px;border-bottom:1px solid var(--line)}.place .card{display:grid;grid-template-columns:320px minmax(0,1fr);gap:0 32px;align-items:center;padding:24px 0;border-top:1px solid var(--line);color:var(--ink);text-decoration:none}.card .pic{display:block;aspect-ratio:16/9;background:#1b1e22;border-radius:4px;overflow:hidden}.card .pic>*{display:block;width:100%;height:100%;object-fit:cover}.card .pic img{filter:grayscale(1);transition:filter .2s}.card:hover .pic img,.card:focus-visible .pic img{filter:none}.place .card h2{color:#fff;font-size:26px;line-height:1.5;margin:0 0 4px;transition:color .15s}.place .card p{color:#c9c8c2;font-size:16px;line-height:1.85;max-width:48ch}.place .card:hover h2,.place .card:focus-visible h2{color:var(--gold)}@media(max-width:700px){.place .card{grid-template-columns:minmax(0,1fr);gap:14px;padding:20px 0 22px}.place .card h2{font-size:24px}}</style>`;
const card=(href,name,text,pic,id='')=>`<a class="card" href="${href}"${id?` id="${id}"`:''}><span class="pic">${pic}</span><span><h2>${esc(name)}</h2><p>${esc(text)}</p></span></a>`;
const theories=()=>{const d=new URL('../content/iran-theories/',import.meta.url);return fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(new URL(f,d),'utf8')))};
// One question, every view with its date, evidence on both sides. The page never says who is right.
export function theoryPages(){
 const P=places();
 return theories().map(t=>{
  const view=v=>{const p=P.find(x=>x.slug===v.who),e=p&&p.events.find(x=>x.id===v.event);if(!e||!e.claim)throw Error('Theory view '+v.who);return `<section class="tv">${p.portrait?`<img class="tvp" src="${p.portrait.src}" alt="" width="96" height="96">`:''}<h2><a href="/iran/${p.slug}/#e${e.id}">${esc(p.name)}</a></h2><p class="big">${esc(v.short)}</p><p>${esc(v.why)}</p><p class="mute">${esc(e.date)}؛ وضعیت: ${esc(e.claim.status)}</p>${clip({yt:e.own.yt,t:0,name:e.own.name}).replace('class="clip im"','class="clip im out"')}</section>`};
  const ev=x=>{if(!/^https:/.test(x.src))throw Error('Evidence source');return `<li>${esc(x.text)} <span class="mute">${esc(x.date)}، <a href="${esc(x.src)}" target="_blank" rel="noopener noreferrer">${esc(host(x.src))}</a></span></li>`};
  const body=`<div class="place theory"><a class="more" href="/iran/">اطلس ایران ←</a><p class="kick">رصد نظریه‌ها</p><h1>${esc(t.name)}</h1><p class="intro">${esc(t.intro)}</p><div class="tvs">${t.views.map(view).join('')}</div>
<section class="srcs"><h2>کجا هم‌نظرند؟</h2><p>${esc(t.agree)}</p><h2>کجا اختلاف دارند؟</h2><p>${esc(t.differ)}</p></section>
<div class="tvs"><section class="tv"><h2>شواهدی که احتمال را بالا می‌برد</h2><ul>${t.pro.map(ev).join('')}</ul></section><section class="tv"><h2>شواهدی که احتمال را پایین می‌آورد</h2><ul>${t.con.map(ev).join('')}</ul></section></div>
<section class="srcs"><h2>نشانه‌هایی که باید دید</h2><ul>${t.signals.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>چگونه می‌سنجیم؟</h2><p>${esc(t.test)} موعد مقایسه: ${esc(t.due)}.</p><p class="mute">خلاصهٔ نظرها از ماست. نقل آن‌ها به معنی تأیید نیست و این صفحه به کسی توصیه‌ای نمی‌کند.</p></section></div>`;
  return {route:`/iran/theories/${t.slug}/`,title:t.name,description:t.description,lastmod:t.lastmod,body,style:STYLE.replace('</style>',()=>part('dark.css')+CLIP+SRC+'.theory h1{max-width:900px}.tvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:22px;margin:28px 0}.place .tv{display:block;border:1px solid var(--line);border-radius:10px;padding:20px 22px;margin:0}.place .tvp{float:left;width:96px;height:96px;margin:0 16px 8px 0}.place .tv .clip,.place .tv .cl{clear:both}.place .tv h2{margin:0 0 8px;font-size:21px}.place .tv .big{font-size:20px;font-weight:650;line-height:1.8}.place.theory ul{padding-inline-start:20px;margin:0}.place.theory li{margin:0 0 12px}.place.theory .srcs h2{font-size:23px;margin:26px 0 8px}</style>'),script:PLAYER};
 });
}
// The owner's programme «کارنامه»: claims with a date, a due day and a test fixed beforehand. Ids follow the Pendar ledger.
// A mark appears here only after an episode has announced it. No totals, percentages or ranking of people.
const KAR=()=>JSON.parse(fs.readFileSync(new URL('../content/karname.json',import.meta.url),'utf8'));
export function karnamePage(today=new Date().toISOString().slice(0,10)){
 const D=KAR(),C=D.claims,MARK={'درست':'ok','نیمه‌درست':'half','نادرست':'no','بدون نمره':'none'};
 if(new Set(C.map(c=>c.id)).size!==C.length)throw Error('Karname ids');
 for(const c of C){if(c.who.some(w=>!D.speakers[w])||(c.due&&!D.dates[c.due])||(c.result&&(!(c.result.mark in MARK)||!c.result.why||!D.episodes.some(e=>e.n===c.result.episode))))throw Error('Karname '+c.id)}
 const ep=n=>D.episodes.find(e=>e.n===n),who=c=>c.who.map(w=>D.pages[w]?`<a href="/iran/${D.pages[w]}/">${esc(D.speakers[w])}</a>`:esc(D.speakers[w])).join('، ');
 const status=c=>c.result?`<em class="mk ${MARK[c.result.mark]}">${c.result.mark}</em>`:c.due&&c.due<=today?'<em class="mk due">موعد رسید؛ نمره در قسمت بعد</em>':!c.due?'<em class="mk">شرطی</em>':'<em class="mk">باز</em>';
 const row=c=>`<li class="kc" id="${c.id.toLowerCase()}" data-w="${esc(c.who.join(' '))}"><p class="kw">${who(c)} <small>${esc(c.said)}، ${esc(c.type)}</small></p><p class="kt">${esc(c.text)}</p>${c.cond?`<p class="mute">شرط: ${esc(c.cond)}</p>`:''}${c.test?`<p class="mute">چگونه می‌سنجیم: ${esc(c.test)}</p>`:''}<p class="ks">${status(c)}${c.result?` ${esc(c.result.why)}${c.result.source?` <a href="${esc(c.result.source)}" target="_blank" rel="noopener noreferrer">${esc(host(c.result.source))}</a>`:''}`:''}</p></li>`;
 const list=(id,h,note,L)=>L.length?`<section class="kl" id="${id}"><h2>${h} <small>${fa(L.length)} ادعا</small></h2>${note?`<p class="mute">${note}</p>`:''}<ul>${L.map(row).join('')}</ul></section>`:'';
 const open=C.filter(c=>!c.result),n=D.next,nx=n?open.filter(c=>c.due===n.due):[],wait=open.filter(c=>c.due&&c.due<=today&&!(n&&c.due===n.due)),later=open.filter(c=>c.due&&c.due>today&&!(n&&c.due===n.due)),dues=[...new Set(later.map(c=>c.due))].sort();
 const body=`<div class="place kar"><a class="more" href="/iran/">اطلس ایران ←</a><p class="kick">برنامهٔ کارنامه</p><h1>${esc(D.title)}</h1><p class="intro">${esc(D.intro)}</p>
<p class="kn"><b>${fa(C.length)}</b> ادعا <b>${fa(Object.keys(D.speakers).length)}</b> گوینده <b>${fa(C.filter(c=>c.result).length)}</b> بررسی‌شده <b>${fa(wait.length+nx.length)}</b> در قسمت بعد</p>
${n?`<section class="nx"><p class="kick">آزمون بعدی</p><h2>${esc(n.question)}</h2><p>${esc(n.test)}</p><p class="mute">پایان مهلت: ${esc(n.deadline)}. این معیار ${esc(n.locked)} نوشته شد و بعد از دیدن نتیجه عوض نمی‌شود.</p></section>`:''}
<div class="kf"><button type="button" data-f="" aria-pressed="true">همه</button>${Object.entries(D.speakers).sort((a,b)=>a[1].localeCompare(b[1],'fa')).map(([k,v])=>`<button type="button" data-f="${esc(k)}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>
${n?list('next',esc(n.title),'',nx):''}${list('waiting','موعدشان رسیده','نمرهٔ این‌ها در قسمت بعدی کارنامه اعلام می‌شود و همان روز اینجا می‌آید.',wait)}
${[...D.episodes].reverse().map(e=>list('episode-'+e.n,esc(e.name),esc(e.date)+'. نمره‌ها همان است که در برنامه اعلام شد.',C.filter(c=>c.result&&c.result.episode===e.n))+(ownVideo(e.yt)?clip({yt:e.yt,t:0,name:e.name}).replace('class="clip im"','class="clip im out"'):'')).join('')}
${dues.map(d=>list('due-'+d,'موعد: '+esc(D.dates[d]),'',later.filter(c=>c.due===d))).join('')}${list('conditional','شرطی‌ها','فقط اگر شرطشان رخ دهد سنجیده می‌شوند.',open.filter(c=>!c.due))}
<section class="srcs"><h2>قاعدهٔ نمره</h2><ul><li>گفته، تاریخ، موعد و معیار پیش از رسیدن موعد نوشته می‌شود و برای همه یکسان است.</li><li>نتیجه یکی از این‌هاست: درست، نیمه‌درست یا نادرست. نیمه‌درست همیشه توضیح دارد.</li><li>کسی که گفته «احتمالاً» با کسی که گفته «حتماً» یکی نیست؛ قیدش کنار نمره می‌آید.</li><li>ادعای شرطی فقط وقتی سنجیده می‌شود که شرطش رخ داده باشد.</li><li>نقل خبر و توصیه نمرهٔ شخصی نمی‌گیرد.</li><li>به آدم‌ها معدل، درصد یا رتبه نمی‌دهیم. چند ادعا برای قضاوت دربارهٔ یک نفر کم است.</li></ul><p class="mute">متن ادعاها خلاصهٔ گفته‌هاست، نه نقل کلمه‌به‌کلمه، و نقل آن‌ها به معنی تأیید نیست. اگر گفته‌ای دقیق ثبت نشده، <a href="https://t.me/nimaafsharnaderi" target="_blank" rel="noopener noreferrer">با لینک اصل برنامه بفرستید</a>.</p></section></div>`;
 return {route:'/iran/karname/',title:D.title,description:D.description,lastmod:D.lastmod,body,style:STYLE.replace('</style>',()=>part('dark.css')+CLIP+SRC+'.kar h1{max-width:860px}.kar .kn{display:flex;flex-wrap:wrap;gap:4px 22px;color:var(--mute);margin:18px 0}.kar .kn b{color:var(--ink);font-size:24px}.kar .nx{display:block;border:1px solid #f0b64a;border-radius:10px;padding:20px 24px;margin:26px 0}.kar .nx h2{margin:2px 0 10px;font-size:clamp(22px,2.6vw,30px);line-height:1.6}.kar .kf{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 8px}.kar .kf button{font:inherit;font-size:15px;min-height:42px;padding:6px 14px;border:1px solid var(--line);border-radius:6px;background:none;color:var(--ink);cursor:pointer}.kar .kf button[aria-pressed=true]{background:#f0b64a;color:#16181b;border-color:#f0b64a}.kar .kl{display:block;max-width:860px;margin:44px 0 0;padding:0;border:0}.kar .kl h2{font-size:26px;margin:0 0 6px}.kar .kl h2 small{font-size:15px;font-weight:400;color:var(--mute)}.kar .kl ul{list-style:none;margin:12px 0 0;padding:0}.kar .kc{border-top:1px solid var(--line);padding:16px 0;scroll-margin-top:90px}.kar .kc p{margin:0 0 4px}.kar .kw{font-weight:650}.kar .kw small{font-weight:400;color:var(--mute)}.kar .kt{font-size:18px;line-height:1.9}.kar .mk{font-style:normal;font-size:14px;border:1px solid currentColor;border-radius:4px;padding:2px 8px;color:var(--mute);margin-inline-end:6px;white-space:nowrap}.kar .mk.ok{color:#7fd1a5}.kar .mk.half{color:#f0b64a}.kar .mk.no{color:#ff8f7a}.kar .mk.due{color:#8fb8ff}.kar .ks{font-size:15px;line-height:2}.kar [hidden]{display:none!important}.place.kar .srcs ul{padding-inline-start:20px}.place.kar .srcs li{margin:0 0 8px}.kar .cl{max-width:420px}</style>'),
 script:`<script>(()=>{const b=[...document.querySelectorAll('.kf button')];b.forEach(x=>x.onclick=()=>{const f=x.dataset.f;b.forEach(y=>y.setAttribute('aria-pressed',y===x));document.querySelectorAll('.kl').forEach(s=>{let n=0;s.querySelectorAll('.kc').forEach(c=>{c.hidden=!!f&&!c.dataset.w.split(' ').includes(f);n+=!c.hidden});s.hidden=!n})})})()</script>`};
}
const frontStyle=()=>STYLE.replace('</style>',()=>part('dark.css')+CARDS);
const shahestan=()=>card('/atlas/shahestan/','شهستان پهلوی','شهری که قرار بود روی تپه‌های عباس‌آباد ساخته شود و نشد.','<img src="/assets/atlas/shahestan-card.webp" alt="" width="1200" height="675">','shahestan');
const img=src=>`<img src="${esc(src)}" alt="" width="1024" height="576">`;
// Films and clips. Nothing is asked from another site until the reader presses play.
const FILMS=()=>JSON.parse(fs.readFileSync(new URL('../content/films.json',import.meta.url),'utf8'));
const clock=t=>fa([Math.floor(t/3600),Math.floor(t/60)%60,t%60].slice(t<3600?1:0).map((x,i)=>i?String(x).padStart(2,'0'):x).join(':'));
const frame=(title,sub)=>`<span class="go" aria-hidden="true"></span><span class="tx"><b>پخش ویدئو</b>${esc(title)}<small>${esc(sub)}</small></span>`;
// Local copy for the owner's videos (tools/fetch-video-thumbs.py); YouTube's own thumbnail otherwise.
const still=id=>{const f='/assets/my-videos/'+id+'.webp';return `<img src="${fs.existsSync(new URL('..'+f,import.meta.url))?f:'https://i.ytimg.com/vi/'+esc(id)+'/hqdefault.jpg'}" alt="" width="640" height="360" loading="lazy" onerror="this.remove()">`};
const clip=c=>`<p class="cl"><a class="clip im" data-yt="${esc(c.yt)}" data-t="${c.t}" href="https://www.youtube.com/watch?v=${esc(c.yt)}${c.t?`&amp;t=${c.t}s`:''}" target="_blank" rel="noopener noreferrer"><span class="pi">${still(c.yt)}</span>${frame(c.name,`${c.t?`${c.about?'حدود ':'از '}دقیقهٔ ${clock(c.t)}، `:''}یوتیوب`)}</a></p>`;
const BASIS={us:'ساختهٔ دولت آمریکا؛ مالکیت عمومی',iran:'مالکیت عمومی در ایران؛ در کشورهای دیگر جداگانه بررسی شود',old:'مالکیت عمومی در کشور سازنده'};
const filmLink=f=>`<p class="cl"><a class="clip" data-src="${esc(JSON.stringify(f.src))}" data-page="${esc(f.page)}" href="${esc(f.page)}" target="_blank" rel="noopener noreferrer">${frame(f.title,[f.year,f.seconds?clock(f.seconds)+' دقیقه':'','فیلم تاریخی'].filter(Boolean).join('، '))}</a></p>`;
// The owner's own programmes on this subject. They relay speakers' opinions and are never a source for the events.
const talk=p=>{const v=pick(p.slug);return v.length?`<section class="srcs" id="videos"><h2>ویدئوهای نیما در این باره</h2><p class="mute">نقل و مرور نظر گویندگان، موافق و منتقد. این ویدئوها منبع رویدادهای صفحه نیستند.</p><div class="vt">${v.map(x=>clip({yt:x.id,t:0,name:x.title}).replace('class="clip im"','class="clip im out"')).join('')}</div></section>`:''};
const film=id=>{const f=FILMS().find(x=>x.id===id);if(!f)throw Error('No film '+id);return filmLink(f)+`<p class="mute">${esc(f.by)}. ${BASIS[f.basis]}. <a href="/iran/films/#${f.id}">بانک فیلم</a></p>`};
// The film bank at /iran/films/, from content/films.json.
export function filmBank(){
 const F=FILMS(),play=F.filter(f=>f.src.length);
 const row=f=>`<details class="pv k-build" id="${f.id}" data-q="${esc([f.title,f.year,...f.topics,f.by].join(' '))}"><summary><time>${f.year||'بی‌تاریخ'}</time><strong>${esc(f.title)}${f.src.length?' <em class="vb">پخش</em>':''}${f.topics.length&&/^اخبار ایران/.test(f.title)?`<small>${esc(f.topics.join('، '))}</small>`:''}</strong></summary><div class="pb">${f.topics.length?`<p>${esc(f.topics.join('، '))}</p>`:'<p>موضوع این شماره در آرشیو نوشته نشده است.</p>'}${f.note?`<p>${esc(f.note)}</p>`:''}${f.src.length?filmLink(f):''}<p class="mute">سازنده: ${esc(f.by)}. ${BASIS[f.basis]}. <a href="${esc(f.page)}" target="_blank" rel="noopener noreferrer">صفحهٔ منبع</a></p></div></details>`;
 const body=`<div class="place"><a class="more" href="/iran/">اطلس ایران ←</a><h1>فیلم‌های تاریخی ایران</h1><p class="intro">${fa(F.length)} فیلم با مالکیت عمومی، از ${F[0].year} تا ۱۳۵۰. ${fa(play.length)} فیلم همین‌جا پخش می‌شود.</p>
<p class="mute">«اخبار ایران» را آژانس اطلاعات آمریکا برای سینماهای ایران می‌ساخت و فیلم‌های رسمی را حکومت وقت. هر دو روایت سازنده‌اند، نه گزارش بی‌طرف.</p>
<input class="fq" type="search" placeholder="جست‌وجو: سد، آبادان، راه‌آهن…" aria-label="جست‌وجوی فیلم"><p class="mute" aria-live="polite" data-n></p>
<p class="hint">روی هر فیلم بزنید تا باز شود و بعد دکمهٔ زرد پخش را بزنید.</p><div class="films">${F.map(row).join('\n')}</div>
<p class="mute note">فیلم‌ها از ویکی‌مدیا پخش می‌شوند و نسخه‌ای روی این سایت نیست. سال بعضی شماره‌ها تقریبی است.</p></div>`;
 return {route:'/iran/films/',title:'فیلم‌های تاریخی ایران',description:`بانک ${fa(F.length)} فیلم تاریخی ایران با مالکیت عمومی: افتتاح راه‌آهن ۱۳۱۷، فیلم‌های خبری «اخبار ایران» و موسیقی ایرانی، با سال، سازنده و منبع.`,lastmod:'2027-01-01',body,style:STYLE.replace('</style>',()=>part('dark.css')+CLIP+'.place .fq{width:100%;max-width:460px;margin:18px 0 6px;padding:12px 14px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink);font:inherit}.place .films strong small{display:block;font-weight:400;font-size:14px;color:var(--mute);margin-top:4px}</style>'),script:PLAYER+`<script>(()=>{const q=document.querySelector('.fq'),L=[...document.querySelectorAll('.films .pv')],n=document.querySelector('[data-n]'),c=s=>s.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u0654]/g,'').toLowerCase();q.addEventListener('input',()=>{const w=c(q.value).split(/\\s+/).filter(Boolean);let k=0;L.forEach(d=>{const h=!w.every(x=>c(d.dataset.q).includes(x));d.hidden=h;k+=!h});n.textContent=w.length?k.toLocaleString('fa-IR')+' فیلم':''});const o=()=>{const d=location.hash&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}};addEventListener('hashchange',o);o()})()</script>`};
}
export function iranHub(){
 const P=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(new URL(f,dir),'utf8')));
 const body=`<div class="place hub"><a class="more" href="/atlas/">اطلس‌ها ←</a><h1>اطلس ایران</h1><p class="intro">سرگذشت مکان‌ها، آدم‌ها و نام‌های ایران، با تاریخ و منبع.</p>
<div class="cards">${P.filter(p=>!p.living).map(p=>card(`/iran/${p.slug}/`,p.name,p.hub,img(p.card))).join('\n')}
${shahestan()}
${card('/iran/films/','فیلم‌های تاریخی','فیلم‌های خبری و مستند قدیمی با مالکیت عمومی، آمادهٔ پخش.',img('/assets/atlas/reza-shah/ghatar-1943.webp'),'films')}
${card('/iran/sources/','منابع و کتاب‌ها','کتاب‌ها، سندها و مقاله‌هایی که این اطلس بر آن‌ها تکیه دارد، با لینک.','<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#1b1e22"/>'+[[70,60,22],[96,76,18],[118,50,26],[148,68,16],[168,56,24],[196,80,18],[218,62,28]].map(([x,y,w],i)=>`<rect x="${x}" y="${y}" width="${w}" height="${150-y}" fill="${i===2?'#f0b64a':i%2?'#4a4f57':'#6b717a'}"/>`).join('')+'<path d="M56 151H262" stroke="#8a8f97" stroke-width="2"/></svg>','sources')}</div>
<h2 class="grp">چهره‌های امروز</h2><p class="mute">چه گفتند، کِی گفتند و پیش‌بینی‌هایشان به کجا رسید.</p><div class="cards">${P.filter(p=>p.living).map(p=>card(`/iran/${p.slug}/`,p.name,p.hub,img(p.card))).join('\n')}</div>
<h2 class="grp">رصد نظریه‌ها</h2><p class="mute">یک پرسش، چند نظر، شواهد دو طرف.</p><div class="cards">${card('/iran/karname/','کارنامه','پیش‌بینی‌های تحلیلگران، با موعد، معیار و نتیجه.',img('/assets/atlas/karname-card.webp'))}
${theories().map(t=>card(`/iran/theories/${t.slug}/`,t.name,t.intro,img('/assets/atlas/theories-card.webp'))).join('\n')}</div></div>`;
 return {route:'/iran/',title:'اطلس ایران',description:'اطلس ایران: سرگذشت مکان‌ها، آدم‌ها و نام‌ها با تاریخ و منبع. از بهارستان و شهستان پهلوی شروع کنید.',lastmod:'2026-12-31',body,style:frontStyle(),script:''};
}
// The list of atlases at /atlas/.
export function atlasHub(atlas){
 const prov=JSON.parse(atlas.match(/MAP=\{"prov":(\[\[.*?\]\]),"city"/s)[1]),[x,y]=JSON.parse(atlas.match(/"تهران":(\[[\d.,]+\])/)[1]);
 const map=`<svg viewBox="-222 -22 1154 649" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${prov.map(v=>`<path d="${v[1]}" fill="#2c3036" stroke="#4a4f57" stroke-width="1"/>`).join('')}<circle cx="${x}" cy="${y}" r="26" fill="#ffc95c" opacity=".22"/><circle cx="${x}" cy="${y}" r="9" fill="#ffc95c"/></svg>`;
 return {style:frontStyle(),body:`<div class="place hub"><h1>اطلس‌ها</h1><p class="intro">تاریخ ایران روی نقشه و خط زمان، با منبع هر روایت.</p>
<div class="cards">${card('/iran/','اطلس ایران','سرگذشت مکان‌ها، آدم‌ها و نام‌ها. از میدان بهارستان شروع شده است.',map)}
${shahestan()}</div></div>`};
}
// Links between pages, both ways. One side is written: `see` on an event, or `page` on a person; the other side is made here.
function links(p,all){
 const url=o=>`/iran/${o.slug}/`,ev={},rel=new Map(),put=(o,why)=>{if(!rel.has(o))rel.set(o,[]);if(why&&!rel.get(o).includes(why))rel.get(o).push(why)};
 const hit=u=>{const m=u.match(/^\/iran\/([a-z-]+)\/#e(\d+)$/),o=m&&all.find(x=>x.slug===m[1]),e=o&&o.events.find(x=>x.id===+m[2]);if(!e)throw Error('Bad link '+u);return [o,e]};
 const add=(id,o,e)=>{(ev[id]=ev[id]||[]).push([url(o)+'#e'+e.id,o.name+': '+e.title])};
 for(const e of p.events)for(const u of e.see||[]){const [o,t]=hit(u);add(e.id,o,t);put(o,t.title)}
 for(const o of all)if(o!==p)for(const e of o.events)for(const u of e.see||[]){const [t,x]=hit(u);if(t===p){add(x.id,o,e);put(o,e.title)}}
 for(const o of all)if(o!==p&&(Object.values(p.entities).some(n=>n.page===url(o))||Object.values(o.entities).some(n=>n.page===url(p))))put(o);
 const cards=[...rel].map(([o,why])=>`<a class="kin" href="${url(o)}"><img src="${(o.portrait||{src:o.card}).src}" alt="" width="84" height="84" loading="lazy"><span><strong>${esc(o.name)}</strong><small>${esc(why.slice(0,3).join('، '))}</small></span></a>`).join('');
 return {ev,box:cards?`<nav class="kins" aria-label="صفحه‌های مرتبط"><h2>صفحه‌های مرتبط</h2>${cards}</nav>`:'',others:[...rel.keys()]};
}
// For search engines: what the page is about and which other pages of the atlas it speaks of.
function schema(p,others){
 const id=o=>({'@type':o.about,'@id':`https://nimania.net/iran/${o.slug}/#about`,name:o.name,url:`https://nimania.net/iran/${o.slug}/`,...(o.sameAs?{sameAs:o.sameAs}:{})}),img=(p.portrait||{src:p.card}).src;
 return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'Article',headline:p.title,description:p.description,inLanguage:'fa',dateModified:p.lastmod,mainEntityOfPage:`https://nimania.net/iran/${p.slug}/`,image:'https://nimania.net'+img,author:{'@type':'Person',name:'نیما افشارنادری',url:'https://nimania.net/nima/'},about:{...id(p),description:p.hub},mentions:others.map(id)},{'@type':'BreadcrumbList',itemListElement:[['اطلس‌ها','/atlas/'],['اطلس ایران','/iran/'],[p.name,`/iran/${p.slug}/`]].map((x,i)=>({'@type':'ListItem',position:i+1,name:x[0],item:'https://nimania.net'+x[1]}))}]}).replace(/</g,'\\u003c')+'</script>';
}
// Photos: only public domain or free licences; author, licence and the source page stay under each one.
function figure(f){
 for(const k of ['src','w','h','when','alt','caption','credit','license','page'])if(!f[k])throw Error('Photo needs '+k);
 if(!fs.existsSync(new URL('..'+f.src,import.meta.url)))throw Error('No photo '+f.src);
 return `<figure><img src="${f.src}" alt="${esc(f.alt)}" width="${f.w}" height="${f.h}" loading="lazy"><figcaption>${esc(f.caption)} <span class="mute">عکس: ${esc(f.credit)}، ${f.licenseUrl?`<a href="${f.licenseUrl}" target="_blank" rel="noopener noreferrer">${esc(f.license)}</a>، بریده‌شده`:esc(f.license)}، <a href="${f.page}" target="_blank" rel="noopener noreferrer">ویکی‌مدیا</a></span></figcaption></figure>`;
}
// No thumbnail beside a title when the photo is not from that day; its caption says so.
const thumb=e=>e.photo&&!e.photo.notThatDay;
// Private message to the owner instead of open comments (owner, 1 Jan 2027). Nothing is published by itself.
const tip=(p,e)=>'https://t.me/nimaafsharnaderi?text='+encodeURIComponent(`دربارهٔ «${e.title}» (${e.date})، ${p.name}\nhttps://nimania.net/iran/${p.slug}/#e${e.id}\n\nسند، عکس یا اصلاح من: `);
// The portrait beside a person's name. The owner supplies the file; never fetch one.
function face(f){
 if(!fs.existsSync(new URL('..'+f.src,import.meta.url)))throw Error('No portrait '+f.src);
 return `<figure><img src="${f.src}" alt="${esc(f.alt)}" width="${f.w}" height="${f.h}"><figcaption>${esc(f.caption)}${f.credit?` ${esc(f.label||'عکس')}: ${esc(f.credit)}، ${f.licenseUrl?`<a href="${f.licenseUrl}" target="_blank" rel="noopener noreferrer">${esc(f.license)}</a>`:esc(f.license)}، <a href="${f.page}" target="_blank" rel="noopener noreferrer">ویکی‌مدیا</a>`:''}</figcaption></figure>`;
}
function render(p,cases,prov,kin){
 const KIND=p.kinds||KINDS;
 const E=p.events,N=p.entities,caseLink=n=>{if(!cases[n])throw Error('No case '+n);return '/atlas/protests/#event-'+n};
 for(const e of E){
  if(!KIND[e.kind]||!e.sources.length||e.sources.some(u=>!u.startsWith('https://')))throw Error('Check event '+e.title);
  for(const [k] of e.roles)if(!N[k])throw Error('Unknown entity '+k);
 }
 if(new Set(E.map(e=>e.id)).size!==E.length||E.some(e=>!e.id))throw Error('Event ids');
 const last=p.until||1407,first=E[0].year-2,X=y=>(last-y)/(last-first)*100,count=k=>E.filter(e=>e.kind===k).length;
 const lastOf={},at=E.map(e=>lastOf[e.kind]=Math.max(e.year,(lastOf[e.kind]||0)+.9));
 const btn=(k,small)=>`<button type="button" class="pn" data-pe="${k}" aria-pressed="false"><b>${esc(N[k].name)}</b>${small?` <small>${esc(small)}</small>`:''}</button>`;
 const strip=`<div class="pls" aria-hidden="true">${p.away?`<div class="aw" style="right:${100-X(p.away[0])}%;width:${X(p.away[0])-X(p.away[1])}%">${p.away[2]}</div>`:''}`+
  E.map((e,i)=>`<i class="k-${e.kind}" data-k="${e.kind}" data-i="${i}" style="right:${(100-X(at[i])).toFixed(2)}%;top:${TOP[e.kind]}px"></i>`).join('')+
  (p.ticks||[1270,1290,1310,1330,1350,1370,1390]).filter(y=>y>first+4).map(y=>`<span class="yr" style="right:${(100-X(y)).toFixed(2)}%">${fa(y)}</span>`).join('')+'</div>';
 let gap=false;
 const list=E.map((e,i)=>{
  const g=p.gap&&!gap&&e.year>=p.gap.before?(gap=true,`<p class="gapy" data-k="street">${esc(p.gap.text)}</p>`):'';
  return g+`<details class="pv k-${e.kind}${thumb(e)?' ph':''}" id="e${e.id}" data-i="${i}" data-k="${e.kind}" data-who="${e.roles.map(r=>r[0]).join(' ')}"${e.id===p.open?' open':''}><summary><time>${esc(e.date)}</time><strong>${esc(e.title)}${e.claim?` <em class="vb st">${esc(e.claim.status.split('،')[0])}</em>`:''}${e.film||e.clips?' <em class="vb">ویدئو</em>':''}</strong>${thumb(e)?`<img class="th" src="${e.photo.src}" alt="" width="96" height="60" loading="lazy">`:''}</summary><div class="pb"><p>${esc(e.text)}</p>`+(e.photo?figure(e.photo):'')+(e.film?film(e.film):'')+(e.clips||[]).map(clip).join('')+(e.claim?`<p class="clm"><b>وضعیت: ${esc(e.claim.status)}</b><span>موعد: ${esc(e.claim.due)}</span><span>چگونه می‌سنجیم: ${esc(e.claim.test)}</span></p>`:'')+(e.own?clip({yt:e.own.yt,t:0,name:e.own.name}).replace('class="clip im"','class="clip im out"'):'')+
   e.figures.map(v=>`<p><b>${esc(v[0])}</b> <span class="mute">${esc(v[1])}</span></p>`).join('')+
   (e.roles.length?`<div class="rl">${e.roles.map(r=>btn(r[0],r[1])).join('')}</div>`:'')+
   (kin.ev[e.id]||[]).map(v=>`<p><a href="${esc(v[0])}">${esc(v[1])} ←</a></p>`).join('')+
   (e.case?`<p><a href="${caseLink(e.case)}">پروندهٔ این رویداد در اطلس ←</a></p>`:'')+
   `<p class="mute">منابع: ${(e.book||[]).map(b=>cite(b)+'؛ ').join('')}${[...new Set(e.sources)].filter(u=>!(e.book&&u==='https://www.rezashahbook.com/')).map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(host(u))}</a>`).join('، ')}</p><p><a class="tip" href="${tip(p,e)}" target="_blank" rel="noopener noreferrer">سند، عکس یا اصلاحی دارید؟</a></p></div></details>`;
 }).join('\n');
 const times=k=>E.filter(e=>e.roles.some(r=>r[0]===k)).length;
 const names=t=>Object.keys(N).filter(k=>N[k].type===t).map(k=>[k,times(k)]).sort((a,b)=>b[1]-a[1]).map(([k,c])=>btn(k,c>1?fa(c)+' بار':'')).join('');
 const cards=Object.keys(N).map(k=>`<div class="pec" data-card="${k}" hidden><h2>${esc(N[k].name)}</h2><p class="mute">${esc(N[k].note)}</p>${N[k].page?`<p><a href="${N[k].page}">صفحهٔ ${esc(N[k].name)} ←</a></p>`:''}`+
  E.map((e,i)=>[e,i,e.roles.find(r=>r[0]===k)]).filter(x=>x[2]).map(([e,i,r])=>`<a class="rel" href="#e${e.id}"><strong>${esc(r[1])}</strong><small>${esc(e.title)}، ${esc(e.date)}</small></a>`).join('')+
  (N[k].elsewhere.length?`<p class="mute" style="margin-top:10px">در پرونده‌های دیگر اطلس</p>`+N[k].elsewhere.map(x=>`<a class="rel" href="${caseLink(x.case)}"><strong>${esc(x.role)}</strong><small>${esc(cases[x.case].title)}، ${esc(cases[x.case].date)}</small></a>`).join(''):'')+
  `<button type="button" class="pn" data-clear>پاک‌کردن</button></div>`).join('');
 const gallery=p.photoOrder?`<div class="galw"><button type="button" class="ga" data-g="-1" aria-label="عکس‌های قبلی">›</button><div class="gal" role="group" aria-label="عکس‌ها به ترتیب سال">${p.photoOrder.map(id=>E.find(e=>e.id===id)).map(e=>`<a href="#e${e.id}"><img src="${e.photo.src}" alt="${esc(e.photo.alt)}" width="${e.photo.w}" height="${e.photo.h}" loading="lazy"><span>${esc(e.photo.when)}</span></a>`).join('')}</div><button type="button" class="ga" data-g="1" aria-label="عکس‌های بعدی">‹</button></div>`:'';
 const views=p.living?theories().filter(t=>t.views.some(v=>v.who===p.slug)):[],own=p.living&&personVideos(p.slug);
 const body0=`<div class="place"><a class="more" href="/iran/">اطلس ایران ←</a>${p.portrait?'<div class="who"><div>':''}<p class="kick">${esc(p.kicker)}</p><h1>${esc(p.title).replace(/؛ (.+)$/,'؛ <span style="display:inline-block">$1</span>')}</h1>
<p class="intro">${fa(E.length)} ${esc(p.intro)}</p>${p.portrait?`</div>${face(p.portrait)}</div>`:''}
<div class="pf" role="group" aria-label="چه رویدادهایی دیده شود"><button type="button" class="pn" data-f="" aria-pressed="true"><b>همه</b> <small>${fa(E.length)}</small></button>${Object.keys(KIND).filter(count).map(k=>`<button type="button" class="pn k-${k}" data-f="${k}" aria-pressed="false"><b>${KIND[k]}</b> <small>${fa(count(k))}</small></button>`).join('')}</div>
${p.live?part('live.html'):p.life?part('life.html'):''}${gallery}${p.living?'':strip}
<div class="pw"><div><p class="hint">روی هر رویداد بزنید تا متن و منبع آن باز شود.${E.some(e=>e.film||e.clips)?' رویدادهایی که نشان <em class="vb">ویدئو</em> دارند، ویدئو هم دارند.':''}</p>${list}</div><aside class="pside" aria-label="آدم‌ها و گروه‌ها">${kin.box}${p.videos?`<h2>ویدئو</h2>${p.videos.map(clip).join('')}`:''}<div aria-live="polite">${cards}</div><p class="mute">روی هر نام بزنید تا رویدادهای او روشن شود و صفحه به اولین آن‌ها برود.</p><h2>آدم‌ها</h2><div class="rl">${names('person')}</div><h2>گروه‌ها و نیروها</h2><div class="rl">${names('group')}</div></aside></div>${talk(p)}
<p class="mute note">سند، عکس یا اصلاحی دارید؟ دکمهٔ زیر هر رویداد، تلگرام نیما افشارنادری را باز می‌کند. پیام خصوصی است و خودکار در این صفحه منتشر نمی‌شود. لطفاً منبع را هم بنویسید.</p>
${p.sourceNote?`<p class="mute note">${esc(p.sourceNote)}</p>`:''}
${pageSources(p)}
<p class="mute note">آمدن نام هر کس فقط یعنی منبع، نقش نوشته‌شده را برایش ثبت کرده است؛ نه داوری دربارهٔ او. فهرست کامل نیست و رویدادی که منبع نداشته نیامده است. روش و محدودیت‌ها در <a href="/atlas/protests/#method">اطلس اعتراضات</a> آمده است.</p></div>`;
 // Living people: no cast list, no protest-atlas method note; their videos and the questions they are compared on instead.
 const body=p.living?body0.replace(/<p class="mute">روی هر نام بزنید[\s\S]*?<\/aside>/,()=>(views.length?`<h2>در رصد نظریه‌ها</h2>${views.map(t=>`<a class="rel" href="/iran/theories/${t.slug}/"><strong>${esc(t.name)}</strong></a>`).join('')}`:'')+(Object.values(KAR().pages).includes(p.slug)?`<h2>در کارنامه</h2><a class="rel" href="/iran/karname/"><strong>ادعاهای ${esc(p.name)} با موعد و نمره</strong></a>`:'')+'</aside>').replace(/فهرست کامل نیست[\s\S]*?آمده است\./,'').replace('<section class="srcs" id="sources">',()=>own?`<section class="srcs" id="videos"><h2>${fa(own.count)} ویدئوی نیما دربارهٔ ${esc(p.name)}</h2><p class="mute">دسته‌بندی از روی عنوان ویدئوهاست. ویدئوها در یوتیوب باز می‌شوند.</p><div class="vt">${own.latest.map(x=>clip({yt:x.id,t:0,name:x.title}).replace('class="clip im"','class="clip im out"')).join('')}</div>${own.lists}</section><section class="srcs" id="sources">`:'<section class="srcs" id="sources">'):body0;
 return {route:`/iran/${p.slug}/`,title:p.title,description:p.description,lastmod:p.lastmod,body,style:schema(p,kin.others)+(p.live||p.life?STYLE.replace('</style>',()=>part('live.css')+part('dark.css')+CLIP+SRC+'</style>'):STYLE.replace('</style>',()=>part('dark.css')+CLIP+SRC+'</style>')),script:PLAYER+(p.live||p.life?SCRIPT+liveScript(p,prov):SCRIPT)};
}
// The living square: same events, crowd sizes as dots. See content/protest-places/live.js.
function liveScript(p,prov){
 for(const e of p.events)if(e.crowd&&(e.crowd.length!==3||e.crowd[0]>e.crowd[1]))throw Error('Check crowd '+e.title);
 const src=part('live.js');let code=src,data;
 if(p.life){ // a person: own drawing, the same clock and buttons
  for(const e of p.events)if(!p.life.places[e.at]||!p.life.cams[e.cam])throw Error('No place '+e.title);
  const cut=src.indexOf(" let last='';");if(cut<0)throw Error('live.js tail');
  code=part('life.js')+src.slice(cut);
  data={...p.life,prov,deathAt:p.events.findIndex(e=>e.id===p.life.death),events:p.events.map(({year,title,kind,say,at,cam})=>({year,title,kind,say,at,cam}))};
 }else data={...p.live,events:p.events.map(({year,title,kind,say,crowd,fx,long})=>({year,title,kind,say,crowd,fx,long}))};
 return '<script>\n'+code+"window.LIVE=livePlace(document.querySelector('[data-live]'),"+JSON.stringify(data).replace(/</g,'\\u003c')+",i=>{const e=document.querySelectorAll('.pv')[i];e.open=true;e.scrollIntoView({block:'start'})});LIVE.only(document.querySelector('.place').dataset.f||'');\n</script>";
}
const STYLE=`<style>
.place{--ink:#191a1b;--mute:#5c5f63;--line:#d5d5cf;--soft:#edebe4;--gold:#e3bd4d;--red:#8f2430;--bg:#f8f7f2;font-size:16px;line-height:1.75}.place *{box-sizing:border-box;min-width:0}.place p{margin:0}.place .intro{max-width:62ch}.place .mute{color:var(--mute);font-size:14px}.place .note{max-width:76ch;margin-top:20px}.place a{color:var(--red)}
.k-street{--pc:#c8471f}.k-armed{--pc:#191a1b}.k-place{--pc:#2f5fd0}
.pls{position:relative;height:118px;margin:26px 0 6px}.pls i{position:absolute;width:4px;height:22px;margin-right:-2px;border-radius:2px;background:var(--pc)}.pls i.off{opacity:.15}.pls .aw{position:absolute;top:0;height:92px;background:var(--soft);display:grid;place-items:center;text-align:center;font-size:13px;line-height:1.5;color:var(--mute);border-radius:4px}.pls .yr{position:absolute;bottom:0;transform:translateX(50%);font-size:13px;color:var(--mute)}
.lg{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:14px}.lg span::before{content:"";display:inline-block;width:4px;height:14px;border-radius:2px;background:var(--pc);margin-inline-end:7px;vertical-align:-2px}
.pw{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:20px 44px;align-items:start;margin-top:22px}.pside{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}.pside h2{font-size:18px;line-height:1.5;margin:16px 0 8px}
.pv{border-top:1px solid var(--line);scroll-margin-top:16px}.pv summary{display:grid;grid-template-columns:4px 128px minmax(0,1fr);gap:0 14px;padding:11px 0;cursor:pointer;list-style:none}.pv summary::-webkit-details-marker{display:none}.pv summary::before{content:"";background:var(--pc);border-radius:2px}.pv summary:hover strong{color:var(--red)}.pv strong{font-size:17px;line-height:1.55}.pv time{color:var(--mute);font-size:14px;line-height:1.9}.pv.off{opacity:.4}
.pb{padding:0 0 18px;padding-inline-start:160px;max-width:80ch}.place .pb p{margin-bottom:8px}.place .rl{display:flex;flex-wrap:wrap;gap:6px}.pb .rl{margin:10px 0}
.pn{font:inherit;color:var(--ink);border:1px solid var(--line);border-radius:6px;background:var(--bg);padding:5px 11px;min-height:40px;font-size:14px;line-height:1.5;text-align:start;cursor:pointer}.pn b{font-weight:600}.pn small{color:var(--mute);font-size:13px}.pn[aria-pressed=true]{background:var(--gold);border-color:var(--gold)}.pn[aria-pressed=true] small{color:var(--ink)}.place :focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.place .gapy{border-top:1px solid var(--line);padding:16px 0;padding-inline-start:160px;color:var(--mute);font-size:15px;background:repeating-linear-gradient(var(--line) 0 4px,transparent 4px 9px) right 0 top 8px/4px calc(100% - 16px) no-repeat}
.pec{background:var(--soft);border-radius:8px;padding:14px 16px;margin-bottom:16px}.pec h2{font-size:19px;margin:0}.pec .rel{display:block;border-top:1px solid var(--line);padding:9px 0;font-size:15px;line-height:1.6;color:var(--ink);text-decoration:none}.pec .rel:hover strong{color:var(--red)}.pec .rel small{display:block;color:var(--mute);font-size:14px}.pec .pn{margin-top:8px}
@media(max-width:900px){.pw{grid-template-columns:minmax(0,1fr)}.pside{position:static;max-height:none;order:-1}.pside .rl{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px}.pside .pn{flex:none}}
@media(max-width:600px){.pv summary{grid-template-columns:4px minmax(0,1fr)}.pv summary::before{grid-row:1/3}.pv strong{grid-column:2}.pb,.place .gapy{padding-inline-start:18px}}
</style>`;
const CLIP='.place .vt{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:14px}.place .vt .cl{margin:0}.place .vt .clip{height:100%;box-sizing:border-box}.place .vt iframe{min-height:220px}.place #videos{max-width:none}.place .cl{margin:14px 0}.place .clip{position:relative;display:flex;align-items:center;justify-content:center;gap:18px;width:100%;box-sizing:border-box;aspect-ratio:16/9;max-height:340px;padding:18px;border:1px solid var(--line);border-radius:8px;background:radial-gradient(circle at 50% 40%,#2b3038,#0c0d0f);color:#fff;text-decoration:none;flex-direction:column;text-align:center}.place .clip:hover,.place .clip:focus-visible{border-color:#f0b64a}.place .clip .go{display:grid;place-items:center;width:72px;height:72px;border-radius:50%;background:#f0b64a;transition:transform .15s}.place .clip:hover .go{transform:scale(1.08)}.place .clip .go::before{content:"";margin-left:6px;border:solid transparent;border-width:14px 0 14px 22px;border-left-color:#131416}.place .clip .tx{font-size:16px;line-height:1.7}.place .clip .tx b{display:block;font-size:19px}.place .clip .tx small{display:block;font-size:14px;color:#b9bec6}.place .vid video,.place .vid iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:8px;background:#000}.place .vid p{font-size:14px;margin:8px 0 0}.place .pside .clip{gap:10px;padding:12px}.place .clip.im{display:block;aspect-ratio:auto;max-height:none;max-width:520px;padding:0;overflow:hidden;text-align:start;background:#16181b}.place .clip .pi{display:block;aspect-ratio:16/9;background:radial-gradient(circle at 50% 40%,#2b3038,#0c0d0f)}.place .clip .pi img{display:block;width:100%;height:100%;object-fit:cover}.place .clip.im .tx{display:block;padding:12px 14px 14px}.place .clip.im .tx b{display:none}.place .clip.im .go{position:absolute;top:10px;left:10px;width:44px;height:44px;box-shadow:0 2px 12px #000a}.place .clip.im .go::before{margin-left:4px;border-width:8px 0 8px 13px}.place .pside .clip .go{width:48px;height:48px}.place .pside .clip .go::before{margin-left:4px;border-width:9px 0 9px 15px}.place .pside .clip .tx{font-size:14px;line-height:1.6}.place .pside .clip .tx b,.place .pside .clip .tx small{display:none}.place .vb{display:inline-flex;align-items:center;gap:6px;margin-right:6px;padding:1px 9px;border-radius:99px;background:#f0b64a;color:#131416;font-size:13px;font-style:normal;font-weight:700;line-height:1.7;vertical-align:middle;white-space:nowrap}.place .vb::before{content:"";border:solid transparent;border-width:4px 0 4px 7px;border-left-color:currentColor}.place .hint{margin:0 0 14px;color:var(--mute)}@media(prefers-reduced-motion:reduce){.place .clip .go{transition:none}}';
const PLAYER=`<script>document.addEventListener('click',ev=>{const a=ev.target.closest('.place a.clip');if(!a||a.classList.contains('out')||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;ev.preventDefault();const b=document.createElement('div'),yt=a.dataset.yt;b.className='vid';let m;
if(yt){m=document.createElement('iframe');m.src='https://www.youtube-nocookie.com/embed/'+yt+'?autoplay=1&rel=0&start='+a.dataset.t;m.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';m.allowFullscreen=true;m.referrerPolicy='strict-origin-when-cross-origin';m.title=a.textContent}
else{m=document.createElement('video');m.controls=true;m.autoplay=true;m.playsInline=true;for(const [u,t] of JSON.parse(a.dataset.src)){const s=document.createElement('source');s.src=u;s.type=t;m.append(s)}}
const p=document.createElement('p'),l=document.createElement('a');l.href=a.href;l.target='_blank';l.rel='noopener noreferrer';l.textContent=yt?'اگر پخش نشد، در یوتیوب ببینید':'اگر پخش نشد، در ویکی‌مدیا ببینید';p.append(l);b.append(m,p);a.closest('.cl').replaceWith(b);m.focus()})</script>`;
const SCRIPT=`<script>
(()=>{const R=document.querySelector('.place');if(!R)return;let on=null;const all=s=>R.querySelectorAll(s);
const G=R.querySelector('.gal'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,how=calm?'auto':'smooth';
const go=d=>d.scrollIntoView({block:'start',behavior:how});
const photo=d=>G&&G.querySelector('a[href="#'+d.id+'"]');
// Light up one event everywhere: its row, its mark on the timeline and its photo in the strip.
function light(d){all('.on').forEach(x=>x.classList.remove('on'));if(!d)return;d.classList.add('on');R.querySelector('.pls i[data-i="'+d.dataset.i+'"]').classList.add('on');const a=photo(d);if(a){a.classList.add('on');const x=a.getBoundingClientRect(),y=G.getBoundingClientRect();G.scrollBy({left:x.left+x.width/2-y.left-y.width/2,behavior:how})}}
function trace(k){on=k;const hit=new Set;all('.pv').forEach(d=>{const h=!!k&&d.dataset.who.split(' ').includes(k),a=photo(d);d.classList.toggle('off',!!k&&!h);d.classList.toggle('hit',h);if(a)a.classList.toggle('hit',h);if(h)hit.add(d.dataset.i)});all('.pls i').forEach(i=>i.classList.toggle('off',!!k&&!hit.has(i.dataset.i)));all('[data-pe]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pe===k));all('[data-card]').forEach(c=>c.hidden=c.dataset.card!==k)}
function show(d){if(d.hidden)filter('');d.open=true;light(d);go(d)}
function filter(k){R.dataset.f=k;all('[data-k]').forEach(x=>x.hidden=!!k&&x.dataset.k!==k);all('[data-f]').forEach(b=>{if(b!==R)b.setAttribute('aria-pressed',b.dataset.f===k)});if(window.LIVE)LIVE.only(k)}
function open(){const f=location.hash.slice(1);if(R.querySelector('button[data-f="'+f+'"]')&&f)filter(f);const d=/^#e\\d+$/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(d){if(d.hidden)filter('');d.open=true;light(d)}}
R.addEventListener('click',ev=>{const m=ev.target.closest('.pv>summary');if(m){const d=m.parentNode;light(d.open?null:d);return}
const t=ev.target.closest('.pls');if(t){let n=null,w=16;t.querySelectorAll('i').forEach(i=>{if(i.hidden)return;const q=i.getBoundingClientRect(),v=Math.hypot(q.left+q.width/2-ev.clientX,q.top+q.height/2-ev.clientY);if(v<w){w=v;n=i}});if(n)show(all('.pv')[n.dataset.i]);return}
const b=ev.target.closest('button,a[href^="#e"]');if(!b)return;if('f'in b.dataset)filter(b.dataset.f);else if('g'in b.dataset)G.scrollBy({left:-b.dataset.g*G.clientWidth*.8,behavior:how});else if(b.dataset.pe){const k=on===b.dataset.pe?null:b.dataset.pe;trace(k);const here=b.closest('.pv');if(k){const d=here||R.querySelector('.pv.hit');if(here)light(d);else show(d)}else light(null)}else if('clear'in b.dataset){trace(null);light(null)}else if(b.hash){ev.preventDefault();history.replaceState(null,'',b.hash);show(R.querySelector(b.hash))}});
if(G){const A=all('.ga'),ends=()=>{const x=Math.abs(G.scrollLeft),z=G.scrollWidth-G.clientWidth;A[0].disabled=x<4;A[1].disabled=x>z-4};G.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);addEventListener('load',ends);ends()}
addEventListener('hashchange',open);open()})();
</script>`;
