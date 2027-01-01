// The owner's own YouTube channel, indexed daily by tools/index-my-videos.py.
// Any page can show chosen videos: pick(topic) reads content/video-topics.json.
import fs from 'node:fs';
const load=f=>JSON.parse(fs.readFileSync(new URL('../content/'+f,import.meta.url),'utf8'));
const index=load('my-videos.json'),topics=load('video-topics.json'),hubs=load('video-playlists.json');
const byId=new Map(index.videos.map(v=>[v.id,v]));
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// A video removed from the channel silently leaves the pages that used it.
export const pick=topic=>(topics[topic]||[]).map(id=>byId.get(id)).filter(Boolean);
export const clock=s=>s?fa(Math.floor(s/60)+':'+String(s%60).padStart(2,'0')):'';
// Every upload sits in the general list, so it says nothing about a topic.
const GENERAL=/^نیما افشارنادری \|/;
function lists(){
 const m=new Map();
 for(const l of index.lists){if(GENERAL.test(l.title))continue;const t=l.title.replace(/\s+/g,' ').trim();if(!m.has(t))m.set(t,new Set());l.videos.forEach(v=>m.get(t).add(v))}
 return [...m].sort((a,b)=>b[1].size-a[1].size);
}
export function videoData(){
 const L=lists(),at=new Map();
 L.forEach(([,s],i)=>s.forEach(v=>{if(!at.has(v))at.set(v,[]);at.get(v).push(i)}));
 return JSON.stringify({lists:L.map(l=>l[0]),videos:index.videos.map(v=>[v.id,v.title,v.seconds||0,v.kind==='short'?1:0,at.get(v.id)||[]])});
}
export function archiveBlock(){
 const L=lists();
 return `<section class="wrap va" id="archive"><h2>همهٔ ویدئوهای کانال</h2><p class="intro">${fa(index.videos.length)} ویدئو. نام آدم، موضوع یا بخشی از عنوان را بنویسید، یا یک پلی‌لیست را انتخاب کنید.</p>
<div class="vq"><input type="search" placeholder="جست‌وجو: میلانی، تورم، یوتیوب…" aria-label="جست‌وجو در همهٔ ویدئوها"><select aria-label="پلی‌لیست"><option value="">همهٔ پلی‌لیست‌ها</option>${L.map(([t,s],i)=>`<option value="${i}">${esc(t)} (${fa(s.size)})</option>`).join('')}</select><select aria-label="نوع ویدئو"><option value="">کوتاه و بلند</option><option value="0">فقط بلند</option><option value="1">فقط کوتاه</option></select></div>
<p class="meta" role="status"></p><ol class="vr"></ol><button type="button" class="btn line" hidden>نمایش بیشتر</button><noscript><p><a href="https://www.youtube.com/@nimaafsharnaderi/videos">همهٔ ویدئوها در یوتیوب</a></p></noscript></section>
<style>.va [hidden]{display:none!important}.va{padding-block:12px 72px}.va h2{font-size:clamp(24px,3vw,34px)}.vq{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 10px}.vq input{flex:2 1 260px}.vq select{flex:1 1 170px}.vq :is(input,select){min-width:0;max-width:100%;min-height:48px;padding:8px 14px;font:inherit;font-size:16px;color:var(--ink);background:#fff;border:1px solid #8b877c;border-radius:4px}.vq :focus-visible{outline:3px solid var(--gold);outline-offset:2px}.vr{list-style:none;margin:0 0 20px;padding:0}.vr .vi{flex:none;width:160px}.vr .vi img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:3px;background:var(--line)}@media(max-width:480px){.vr .vi{width:118px}}.vr li{display:flex;gap:16px;align-items:flex-start;border-top:1px solid var(--line);padding:12px 0}.vr a{display:inline-block;font-weight:650;font-size:17px;line-height:1.8}.vr .meta{margin:2px 0 0}</style>
<script>(()=>{const R=document.getElementById('archive'),q=R.querySelector('input'),[pl,kd]=R.querySelectorAll('select'),O=R.querySelector('ol'),M=R.querySelector('button'),S=R.querySelector('[role=status]');
const fa=v=>String(v).replace(/\\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),nm=t=>t.toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآٱ]/g,'ا').replace(/ة|ۀ/g,'ه').replace(/[\\u064b-\\u065f\\u0670]/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\\u200c\\s]+/g,'');
let D,hit=[],n=0;
function more(){hit.slice(n,n+30).forEach(v=>{const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p');a.href='https://www.youtube.com/watch?v='+v[0];a.target='_blank';a.rel='noopener';a.textContent=v[1];p.className='meta';p.textContent=[v[2]?fa(Math.floor(v[2]/60)+':'+String(v[2]%60).padStart(2,'0')):v[3]?'کوتاه':'',...v[4].slice(-2).map(i=>D.lists[i])].filter(Boolean).join('، ');const im=new Image(160,90);im.loading='lazy';im.alt='';im.src='https://i.ytimg.com/vi/'+v[0]+'/mqdefault.jpg';const t=document.createElement('a');t.className='vi';t.href=a.href;t.target='_blank';t.rel='noopener';t.tabIndex=-1;t.setAttribute('aria-hidden','true');im.onerror=()=>t.remove();t.append(im);const d=document.createElement('div');d.append(a,p);li.append(t,d);O.append(li)});n+=30;M.hidden=n>=hit.length}
function run(){if(!D)return;const w=q.value.trim().split(/\\s+/).map(nm).filter(Boolean);hit=D.videos.filter(v=>(pl.value===''||v[4].includes(+pl.value))&&(kd.value===''||v[3]===+kd.value)&&w.every(x=>v[5].includes(x)));O.textContent='';n=0;more();S.textContent=hit.length?fa(hit.length)+' ویدئو':'ویدئویی با این نام پیدا نشد.'}
function load(){if(load.on)return;load.on=1;S.textContent='در حال آوردن فهرست…';fetch('/videos/index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{d.videos.forEach(v=>v[5]=nm(v[1]+' '+v[4].map(i=>d.lists[i]).join(' ')));D=d;const u=new URLSearchParams(location.search).get('q');if(u)q.value=u;run()}).catch(()=>{load.on=0;S.textContent='فهرست نیامد. صفحه را دوباره باز کنید.'})}
q.addEventListener('input',run);pl.addEventListener('change',run);kd.addEventListener('change',run);M.addEventListener('click',more);
if('IntersectionObserver'in window&&!location.search&&location.hash!=='#archive')new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'600px'}).observe(R);else load();
q.addEventListener('focus',load)})();</script>`;
}

// The channel page sends viewers to YouTube itself: autoplayed embeds neither count as views nor carry ads,
// and the channel's income comes from watching there. (Owner request 2027-01-01.)
const CHANNEL='https://www.youtube.com/channel/UCYDOVO7EpX3QNEf9Ddk1-AQ';
const watch=id=>'https://www.youtube.com/watch?v='+id;
const local=id=>{for(const d of ['my-videos','personal/videos']){const f=`/assets/${d}/${id}.webp`;if(fs.existsSync(new URL('..'+f,import.meta.url)))return f}return 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
const pic=id=>`<img src="${local(id)}" alt="" width="640" height="360" loading="lazy" onerror="this.removeAttribute('src')">`;
// Titles that attack someone stay off the person's page (they remain on the channel list).
const HARSH=/شارلاتان|رقصی|افشاگری|خجالت|مرموز|بی همه|مردم.?ستیز|نیمه پنهان|دشمن شاهزاده|فاسد|جاسوس/;
const hubVideos=h=>{const ids=new Set(index.lists.filter(l=>h.lists.includes(l.title.replace(/\s+/g,' ').trim())).flatMap(l=>l.videos));const re=h.match&&new RegExp(h.match);return index.videos.filter(v=>h.match?(ids.has(v.id)||re.test(v.title))&&!HARSH.test(v.title):ids.has(v.id))};
const HUBS=hubs.map(h=>({...h,videos:hubVideos(h)})).filter(h=>h.videos.length>=(h.quiet?1:8));
const taken=new Set(),SHOWN=HUBS.filter(h=>!h.quiet);
for(const h of SHOWN){const long=h.videos.filter(v=>v.kind!=='short'),free=long.filter(v=>!taken.has(v.id)).slice(0,12);h.cover=(free.find(v=>!local(v.id).startsWith('http'))||free[0]||h.videos[0]).id;taken.add(h.cover)}
const cover=h=>h.cover;
// A living person's videos sit on the person's own atlas page; the old /videos/ address forwards there.
const HOME=h=>h.person?`/iran/${h.slug}/`:`/videos/${h.slug}/`;
// The owner's programmes, read from the titles.
const PROGRAMMES=[['جان کلام','جانِ? ?.?کلام'],['جانان کلام','جانان کلام'],['برآیند','برآیند'],['کارنامه و پیش‌بینی‌ها','کارنامه|پیش.?بینی|ادعای متفاوت'],['مناظره‌ها','مناظره']];
export const personCount=slug=>{const h=HUBS.find(x=>x.slug===slug);return h?h.videos.length:0};
export const ownVideo=id=>byId.has(id);
export function personVideos(slug){
 const h=HUBS.find(x=>x.slug===slug);if(!h||!h.person)return null;
 const item=v=>`<li><a href="${watch(v.id)}" target="_blank" rel="noopener">${esc(v.title)}</a>${v.seconds?` <small>${clock(v.seconds)}</small>`:''}</li>`;
 const box=(t,v)=>`<details class="vl"><summary>${esc(t)} <small>${fa(v.length)} ویدئو</small></summary><ul>${v.map(item).join('')}</ul></details>`;
 return {latest:h.videos.slice(0,8),count:h.videos.length,lists:[...PROGRAMMES,...h.person.topics].map(([t,re])=>[t,h.videos.filter(v=>new RegExp(re).test(v.title))]).filter(x=>x[1].length).map(x=>box(...x)).join('')+box('همه، از تازه به قدیمی',h.videos)};
}
const subscribe=`<a class="btn" href="${CHANNEL}?sub_confirmation=1" target="_blank" rel="noopener">عضویت در کانال</a>`;
const CSS=`<style>.ch{display:flex;gap:22px;align-items:center;padding:28px 0 10px}.ch img{width:112px;height:112px;border-radius:50%;object-fit:cover;object-position:50% 12%;flex:none}.ch h1{margin:0;font-size:clamp(28px,4.2vw,46px);line-height:1.5}.ch p{margin:2px 0 12px}.ch .actions{display:flex;flex-wrap:wrap;gap:10px;margin:0}.tabs{position:sticky;top:0;z-index:4;background:var(--paper);border-bottom:1px solid var(--line);margin:14px 0 8px;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}.tabs::-webkit-scrollbar{display:none}.tabs a{flex:none;padding:10px 14px;min-height:44px;font-weight:650;font-size:16px;color:var(--ink);text-decoration:none;border-bottom:3px solid transparent}.tabs a:hover,.tabs a:focus-visible{border-color:var(--red)}.sec{scroll-margin-top:60px;margin-top:44px}.sec>h2{font-size:clamp(23px,2.8vw,32px);margin:0 0 6px}.cut .vgrid li:nth-child(n+13){display:none}.more-v{margin:22px 0 0}.pls{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:26px 22px}.pls img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:3px;background:var(--line)}.pls a{display:block;color:inherit;text-decoration:none}.pls a:hover h3{text-decoration:underline;text-underline-offset:5px}.pls h3{font-size:17px;margin:10px 0 0;line-height:1.7}.pls .meta{margin:0}.shelf{max-width:none;list-style:none;margin:18px 0 0;padding:0 0 10px;display:flex;gap:16px;overflow-x:auto}.shelf li{flex:0 0 150px}.shelf img{display:block;width:150px;height:266px;object-fit:cover;border-radius:6px;background:var(--line)}.shelf a{color:inherit;text-decoration:none;font-size:15px;font-weight:600;line-height:1.7;display:block}.shelf span{display:block;margin-top:8px}@media(max-width:900px){.pls{grid-template-columns:repeat(2,1fr);gap:22px 14px}}@media(max-width:600px){.ch{gap:14px;align-items:flex-start;padding-top:6px}.ch img{width:72px;height:72px}.ch h1{font-size:25px}.ch .intro{font-size:16px;line-height:1.8}.ch .btn{padding:6px 14px;font-size:15px}[data-list] .filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}[data-list] .filters button{flex:none}}</style>`;
export function channelPage(content){
 const shorts=index.videos.filter(v=>v.kind==='short').slice(0,14);
 const head=`<div class="ch"><img src="/assets/personal/portrait.webp" alt="نیما افشارنادری" width="112" height="112"><div><h1>ویدئوهای نیما افشارنادری</h1><p class="intro">جان کلام گفت‌وگوها و کتاب‌ها، تحلیل و مرور خبر. ${fa(index.videos.length)} ویدئو در یوتیوب.</p><p class="actions">${subscribe}<a class="btn line" href="${CHANNEL}" target="_blank" rel="noopener">کانال در یوتیوب</a></p></div></div><nav class="tabs" aria-label="بخش‌های کانال"><a href="#latest">تازه‌ها</a><a href="#playlists">پلی‌لیست‌ها</a>${shorts.length?'<a href="#shorts">کوتاه‌ها</a>':''}<a href="#archive">همه و جست‌وجو</a><a href="#refs">کتاب‌های برنامه‌ها</a></nav>`;
 const take=(re,what)=>{const m=content.match(re);if(!m)throw Error('Videos page lost its '+what);content=content.replace(re,'');return m[0]};
 const aside=take(/<aside class="program-reference"[\s\S]*?<\/aside>/,'references'),guide=take(/<details class="programme-guide"[\s\S]*?<\/details>/,'guide'),refs=take(/<p class="intro"><a href="\/references\/">[\s\S]*?<\/p>/,'references link');
 take(/<p class="intro">ویدئوهای تازهٔ کانال[\s\S]*?<\/p>/,'old intro');
 content=content.replace(/<h1>ویدئوها<\/h1>/,()=>head+'<h2 id="latest" class="lt">تازه‌ترین ویدئوها</h2>'+guide).replace(/data-video=/g,'target="_blank" rel="noopener" data-yt=');
 const lists=`<section class="sec" id="playlists"><h2>پلی‌لیست‌ها</h2><ul class="pls">${SHOWN.map(h=>`<li><a href="${HOME(h)}">${pic(cover(h))}<h3>${esc(h.name)}</h3><p class="meta">${fa(h.videos.length)} ویدئو</p></a></li>`).join('')}</ul></section>`;
 const short=shorts.length?`<section class="sec" id="shorts"><h2>کوتاه‌ها</h2><ul class="shelf">${shorts.map(v=>`<li><a href="https://www.youtube.com/shorts/${v.id}" target="_blank" rel="noopener">${pic(v.id)}<span>${esc(v.title)}</span></a></li>`).join('')}</ul></section>`:'';
 const cut=`<script>(()=>{const B=document.querySelector('[data-list]'),f=B.querySelector('.filters'),g=B.querySelector('.vgrid'),b=document.createElement('button');b.type='button';b.className='btn line more-v';b.textContent='ویدئوهای تازهٔ بیشتر';const set=on=>{B.classList.toggle('cut',on);b.hidden=!on;b.style.display=on?'':'none'};if(!location.hash||[...document.querySelectorAll('.tabs a')].some(a=>a.hash===location.hash))set(true);else set(false);b.onclick=()=>set(false);f.addEventListener('click',e=>{const k=e.target.closest('button');if(k)set(!k.dataset.filter)});g.after(b)})()</script>`;
 content=content.replace('</main>',()=>'<div class="wrap">'+lists+short+'</div>'+archiveBlock()+'<div class="wrap sec" id="refs">'+refs+aside+'</div>'+cut+'</main>')
  .replace('</head>',()=>CSS+`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:'ویدئوهای نیما افشارنادری',url:'https://nimania.net/videos/',inLanguage:'fa',about:{'@type':'Person',name:'نیما افشارنادری',url:'https://nimania.net/nima/',sameAs:[CHANNEL,'https://www.youtube.com/@nimaafsharnaderi']},hasPart:SHOWN.map(h=>({'@type':'CollectionPage',name:h.name,url:'https://nimania.net'+HOME(h)}))})}</script></head>`);
 return content;
}
// One page per chosen subject, each with its own written introduction. Playlists without one get no page.
export function hubPages(template,date){
 return SHOWN.map(h=>{
  if(h.person){const to=HOME(h),t=esc(h.name)+'؛ اطلس ایران';return {path:`videos/${h.slug}/index.html`,index:false,content:`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><link rel="canonical" href="https://nimania.net${to}"><meta http-equiv="refresh" content="0;url=${to}"></head><body><p><a href="${to}">${t}</a></p></body></html>`}}
  const url=`https://nimania.net/videos/${h.slug}/`,title=`${h.name}: ${fa(h.videos.length)} ویدئو`;
  const row=(v,i)=>`<li><a href="${watch(v.id)}" target="_blank" rel="noopener">${i<60?pic(v.id):''}<h2>${esc(v.title)}</h2></a>${v.seconds?`<p class="meta">${clock(v.seconds)}</p>`:''}</li>`;
  const body=`<main id="main"><div class="wrap page"><p class="meta"><a href="/videos/">ویدئوها ←</a></p><h1>${esc(h.name)}</h1><p class="intro">${esc(h.intro)}</p>${(h.links||[]).map(([u,t])=>`<p><a href="${u}">${esc(t)} ←</a></p>`).join('')}<p class="actions" style="display:flex;flex-wrap:wrap;gap:10px">${subscribe}</p><ul class="vgrid">${h.videos.slice(0,60).map(row).join('')}</ul>${h.videos.length>60?`<h2 style="margin-top:48px">ویدئوهای دیگر</h2><ul class="olds">${h.videos.slice(60).map(row).join('')}</ul>`:''}<p class="meta" style="margin-top:40px">پلی‌لیست‌های دیگر: ${SHOWN.filter(x=>x!==h).map(x=>`<a href="${HOME(x)}">${esc(x.name)}</a>`).join('، ')}</p></div></main>`;
  const content=template.replace(/<main[^>]*>[\s\S]*?<\/main>/,()=>body).replaceAll('https://nimania.net/videos/"',url+'"').replaceAll('ویدئوها | نیما افشارنادری',title+' | نیما افشارنادری')
   .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,a)=>a+esc(h.intro))
   .replace('</head>',()=>`<style>.olds{list-style:none;margin:10px 0 0;padding:0}.olds li{border-top:1px solid var(--line);padding:10px 0}.olds h2{margin:0;font-size:16px;line-height:1.8;font-weight:600}.olds .meta{margin:0}</style><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'ویدئوها',item:'https://nimania.net/videos/'},{'@type':'ListItem',position:2,name:h.name,item:url}]})}</script></head>`);
  return {path:`videos/${h.slug}/index.html`,title,description:h.intro,index:true,content,lastmod:date,searchText:h.name+' '+h.intro+' '+h.videos.slice(0,40).map(v=>v.title).join(' ')};
 });
}
// Images the page shelves need locally: first videos of each subject and the newest Shorts.
export const shelfIds=()=>[...HUBS.flatMap(h=>h.videos.slice(0,12).map(v=>v.id)),...index.videos.filter(v=>v.kind==='short').slice(0,14).map(v=>v.id)];

// A face beside every name: the bank's portrait where its rights are clear, otherwise the first letter. assets/atlas/cards.js adds the card.
export const avatar=(slug,name)=>{const f=`/assets/atlas/${slug}/portrait.webp`;return slug&&fs.existsSync(new URL('..'+f,import.meta.url))?`<img class="av" src="${f}" alt="" width="32" height="32" loading="lazy">`:`<span class="av" aria-hidden="true">${esc(name[0])}</span>`};
export const nameLink=(slug,name,extra='')=>slug?`<a class="nm" href="/iran/${slug}/" data-p="${slug}">${avatar(slug,name)}<span>${esc(name)}${extra}</span></a>`:`<span class="nm">${avatar('',name)}<span>${esc(name)}${extra}</span></span>`;
export const NAMECSS='.nm{display:inline-flex;align-items:center;gap:9px;vertical-align:middle;text-decoration:none;-webkit-touch-callout:none}.av{flex:none;display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;object-fit:cover;background:#2c3036;color:#f0b64a;font-size:15px;font-weight:700;line-height:1;vertical-align:middle}';
export const CARDJS='<script src="/assets/atlas/cards.js?v=2" defer></script>';
// «جان کلام» and «جانان کلام», read from the titles. New uploads appear by themselves.
const JAN=/جانِ?[ ‌]?کلام/,JANAN=/جانان[ ‌]?کلام/;
const janan=()=>index.videos.filter(v=>JANAN.test(v.title)),jan=()=>index.videos.filter(v=>JAN.test(v.title)&&!JANAN.test(v.title));
const vcard=(v,extra='')=>`<li><a href="${watch(v.id)}" target="_blank" rel="noopener">${pic(v.id)}<h2>${esc(v.title)}</h2></a>${v.seconds?`<p class="meta">${clock(v.seconds)}</p>`:''}${extra}</li>`;
const PEOPLE=HUBS.filter(h=>h.person);
const chip=(h,n)=>nameLink(h.slug,h.name,n?` <small>${fa(n)}</small>`:'');
const PCSS='<style>'+NAMECSS+'.pc{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}.pc a{padding:5px 14px 5px 6px;padding-inline:6px 14px;border:1px solid #8b877c;border-radius:99px;text-decoration:none;font-size:16px;font-weight:650;color:var(--ink)}.pc a:hover,.pc a:focus-visible{background:#212226;color:#fff}.pc small{font-weight:400}.vgrid .pc{gap:6px;margin-top:8px}.pc .av{width:44px;height:44px;font-size:19px}.vgrid .pc a{font-size:14px;padding-block:3px;padding-inline:4px 11px;gap:7px;font-weight:400}.vgrid .pc .av{width:30px;height:30px;font-size:14px}.jk{padding-block:8px 40px}.jk>h2{font-size:clamp(24px,3vw,34px);margin:44px 0 12px}</style>';
export function janKalamBlock(){
 const V=jan(),J=janan(),who=PEOPLE.map(h=>[h,V.filter(v=>new RegExp(h.match||h.name).test(v.title)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 return PCSS+`<section class="wrap jk"><h2 id="latest">تازه‌ترین جان کلام‌ها</h2><ul class="vgrid">${V.slice(0,9).map(v=>vcard(v)).join('')}</ul><p><a class="more" href="/videos/?q=${encodeURIComponent('جان کلام')}#archive">جست‌وجو در همهٔ جان کلام‌ها ←</a></p><h2 id="people">جان کلامِ چه کسی؟</h2><p class="meta">عدد، شمار ویدئوهایی است که نام او در عنوانشان آمده است. در صفحهٔ هر نفر، ویدئوها، پیش‌بینی‌ها و امتیازش را می‌بینید. نام را نگه دارید یا نشانگر را رویش ببرید تا معرفی کوتاهش بیاید.</p><p class="pc">${who.map(([h,n])=>chip(h,n)).join('')}</p><h2 id="janan">جانان کلام</h2><p>وقتی چند نفر در همان روزها حرف مهمی زده‌اند، جان کلامشان را در یک ویدئو کنار هم می‌گذارم.</p><ul class="vgrid">${J.slice(0,3).map(v=>vcard(v)).join('')}</ul><p><a class="more" href="/janan-kalam/">هر ${fa(J.length)} جانان کلام ←</a></p></section>`+CARDJS;
}
export function jananPage(template,date,nav,style){
 const J=janan(),url='https://nimania.net/janan-kalam/',title='جانان کلام؛ چند گوینده در یک ویدئو',text='چند گفت‌وگوی تازه، یک ویدئو. در جانان کلام حرف اصلی چند تحلیلگر را کنار هم می‌گذارم تا اشتراک و اختلافشان دیده شود.';
 const chips=v=>{const L=PEOPLE.filter(h=>new RegExp(h.match||h.name).test(v.title)||v.title.includes(h.name));return L.length?`<p class="pc">${L.map(h=>chip(h)).join('')}</p>`:''};
 const body=`<main id="main"><div class="wrap"><article class="showStory" style="padding-bottom:8px">${nav}<h1>جانان کلام</h1><p class="question">چند نفر دربارهٔ امروز چه می‌گویند؟</p><p>${text} نقل حرف هر کس به معنی تأیید آن نیست.</p><p>برای شنیدن کامل‌تر یک گفت‌وگو سراغ <a href="/jan-kalam/">جان کلام</a> بروید. اگر می‌خواهید بدانید پیش‌بینی‌ها به کجا رسید، <a href="/iran/karname/rating/">امتیازهای کارنامه</a> را ببینید.</p></article></div><section class="wrap jk"><h2>${fa(J.length)} ویدئو، از تازه به قدیمی</h2><ul class="vgrid">${J.map(v=>vcard(v,chips(v))).join('')}</ul></section></main>${CARDJS}`;
 const content=template.replace(/<main[^>]*>[\s\S]*?<\/main>/,()=>body).replaceAll('https://nimania.net/videos/"',url+'"').replaceAll('ویدئوها | نیما افشارنادری',title+' | نیما افشارنادری').replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,(_,a)=>a+text).replace('</head>',()=>PCSS+style+'</head>');
 return {path:'janan-kalam/index.html',title,description:text,index:true,content,lastmod:date,searchText:title+' '+text+' '+J.map(v=>v.title).join(' ')};
}

// Programme texts live in content/jan-kalam.json; `programme` names the programme when it is not «جان کلام».
const textsOf=slug=>JSON.parse(fs.readFileSync(new URL('../content/jan-kalam.json',import.meta.url),'utf8')).episodes.filter(e=>e.status==='published'&&e.programme===slug).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
// Videos of a programme that has its own playlist on the channel (برآیند, دماسنج, ...). Empty when there is none.
export function programmeList(name){
 const l=index.lists.find(x=>x.title.trim()===name);if(!l)return null;
 const V=l.videos.map(id=>byId.get(id)).filter(Boolean);if(!V.length)return null;
 return {url:`https://www.youtube.com/playlist?list=${l.id}`,html:PCSS+`<section class="wrap jk"><h2 id="latest">${V.length>1?`${fa(V.length)} ویدئوی ${esc(name)}`:'ویدئوی '+esc(name)}</h2><ul class="vgrid">${V.map(v=>vcard(v)).join('')}</ul><p><a class="more" href="https://www.youtube.com/playlist?list=${l.id}" target="_blank" rel="noopener">پلی‌لیست ${esc(name)} در یوتیوب ←</a></p>${name==='برآیند'&&textsOf('barayand').length?`<h2>متن برنامه‌ها</h2><ul>${textsOf('barayand').map(x=>`<li><a class="more" href="/barayand/${x.slug}/">${esc(x.title)}</a></li>`).join('')}</ul>`:''}</section>`};
}
