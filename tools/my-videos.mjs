// The owner's own YouTube channel, indexed daily by tools/index-my-videos.py.
// Any page can show chosen videos: pick(topic) reads content/video-topics.json.
import fs from 'node:fs';
const load=f=>JSON.parse(fs.readFileSync(new URL('../content/'+f,import.meta.url),'utf8'));
const index=load('my-videos.json'),topics=load('video-topics.json');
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
<p class="meta" role="status"></p><ol class="vr"></ol><button type="button" class="btn line" hidden>نمایش بیشتر</button><a data-video="" data-title="" href="https://www.youtube.com/" hidden></a><noscript><p><a href="https://www.youtube.com/@nimaafsharnaderi/videos">همهٔ ویدئوها در یوتیوب</a></p></noscript></section>
<style>.va [hidden]{display:none!important}.va{padding-block:12px 72px}.va h2{font-size:clamp(24px,3vw,34px)}.vq{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 10px}.vq input{flex:2 1 260px}.vq select{flex:1 1 170px}.vq :is(input,select){min-width:0;max-width:100%;min-height:48px;padding:8px 14px;font:inherit;font-size:16px;color:var(--ink);background:#fff;border:1px solid #8b877c;border-radius:4px}.vq :focus-visible{outline:3px solid var(--gold);outline-offset:2px}.vr{list-style:none;margin:0 0 20px;padding:0}.vr .vi{flex:none;width:160px}.vr .vi img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:3px;background:var(--line)}@media(max-width:480px){.vr .vi{width:118px}}.vr li{display:flex;gap:16px;align-items:flex-start;border-top:1px solid var(--line);padding:12px 0}.vr a{display:inline-block;font-weight:650;font-size:17px;line-height:1.8}.vr .meta{margin:2px 0 0}</style>
<script>(()=>{const R=document.getElementById('archive'),q=R.querySelector('input'),[pl,kd]=R.querySelectorAll('select'),O=R.querySelector('ol'),M=R.querySelector('button'),S=R.querySelector('[role=status]');
const fa=v=>String(v).replace(/\\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),nm=t=>t.toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآٱ]/g,'ا').replace(/ة|ۀ/g,'ه').replace(/[\\u064b-\\u065f\\u0670]/g,'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\\u200c\\s]+/g,'');
let D,hit=[],n=0;
function more(){hit.slice(n,n+30).forEach(v=>{const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p');a.href='https://www.youtube.com/watch?v='+v[0];a.dataset.v=v[0];a.textContent=v[1];p.className='meta';p.textContent=[v[2]?fa(Math.floor(v[2]/60)+':'+String(v[2]%60).padStart(2,'0')):v[3]?'کوتاه':'',...v[4].slice(-2).map(i=>D.lists[i])].filter(Boolean).join('، ');const im=new Image(160,90);im.loading='lazy';im.alt='';im.src='https://i.ytimg.com/vi/'+v[0]+'/mqdefault.jpg';const t=document.createElement('a');t.className='vi';t.href=a.href;t.dataset.v=v[0];t.dataset.title=v[1];t.tabIndex=-1;t.setAttribute('aria-hidden','true');im.onerror=()=>t.remove();t.append(im);const d=document.createElement('div');d.append(a,p);li.append(t,d);O.append(li)});n+=30;M.hidden=n>=hit.length}
function run(){if(!D)return;const w=q.value.trim().split(/\\s+/).map(nm).filter(Boolean);hit=D.videos.filter(v=>(pl.value===''||v[4].includes(+pl.value))&&(kd.value===''||v[3]===+kd.value)&&w.every(x=>v[5].includes(x)));O.textContent='';n=0;more();S.textContent=hit.length?fa(hit.length)+' ویدئو':'ویدئویی با این نام پیدا نشد.'}
function load(){if(load.on)return;load.on=1;S.textContent='در حال آوردن فهرست…';fetch('/videos/index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{d.videos.forEach(v=>v[5]=nm(v[1]+' '+v[4].map(i=>d.lists[i]).join(' ')));D=d;const u=new URLSearchParams(location.search).get('q');if(u)q.value=u;run()}).catch(()=>{load.on=0;S.textContent='فهرست نیامد. صفحه را دوباره باز کنید.'})}
// site.js binds its player to links present at load; this hidden link lends it to the rows added later.
const P=R.querySelector('a[data-video]');
O.addEventListener('click',e=>{const a=e.target.closest('a[data-v]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button||!window.HTMLDialogElement)return;e.preventDefault();P.href=a.href;P.dataset.video=a.dataset.v;P.dataset.title=a.dataset.title||a.textContent;P.click()});
q.addEventListener('input',run);pl.addEventListener('change',run);kd.addEventListener('change',run);M.addEventListener('click',more);
if('IntersectionObserver'in window&&!location.search&&location.hash!=='#archive')new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'600px'}).observe(R);else load();
q.addEventListener('focus',load)})();</script>`;
}
