// Place pages of the protest atlas: /protest/<slug>/ from content/protest-places/<slug>.json.
// Events are plain HTML (readable without scripts); the script only traces one person or group.
import fs from 'node:fs';
const dir=new URL('../content/protest-places/',import.meta.url);
const part=f=>fs.readFileSync(new URL(f,dir),'utf8');
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const host=u=>new URL(u).hostname.replace(/^www\./,'');
const KIND={build:'ساخت و تغییر بنا',law:'قانون و سیاست',life:'فرهنگ و زندگی',street:'تجمع و اعتراض',armed:'جنگ و خشونت'};
const TOP={build:4,law:24,life:44,street:64,armed:84};
export function protestPlaces(atlas){
 const cases=Object.fromEntries([...atlas.matchAll(/<details id="event-(\d+)"[^>]*><summary><time>([^<]+)<\/time><strong>([^<]+)/g)].map(m=>[m[1],{date:m[2],title:m[3]}]));
 return fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort().map(f=>render(JSON.parse(fs.readFileSync(new URL(f,dir),'utf8')),cases));
}
function render(p,cases){
 const E=p.events,N=p.entities,caseLink=n=>{if(!cases[n])throw Error('No case '+n);return '/atlas/protests/#event-'+n};
 for(const e of E){
  if(!KIND[e.kind]||!e.sources.length||e.sources.some(u=>!u.startsWith('https://')))throw Error('Check event '+e.title);
  for(const [k] of e.roles)if(!N[k])throw Error('Unknown entity '+k);
 }
 if(new Set(E.map(e=>e.id)).size!==E.length||E.some(e=>!e.id))throw Error('Event ids');
 const last=1407,first=E[0].year-2,X=y=>(last-y)/(last-first)*100,count=k=>E.filter(e=>e.kind===k).length;
 const lastOf={},at=E.map(e=>lastOf[e.kind]=Math.max(e.year,(lastOf[e.kind]||0)+.9));
 const btn=(k,small)=>`<button type="button" class="pn" data-pe="${k}" aria-pressed="false"><b>${esc(N[k].name)}</b>${small?` <small>${esc(small)}</small>`:''}</button>`;
 const strip=`<div class="pls" aria-hidden="true"><div class="aw" style="right:${100-X(p.away[0])}%;width:${X(p.away[0])-X(p.away[1])}%">${p.away[2]}</div>`+
  E.map((e,i)=>`<i class="k-${e.kind}" data-k="${e.kind}" data-i="${i}" style="right:${(100-X(at[i])).toFixed(2)}%;top:${TOP[e.kind]}px"></i>`).join('')+
  [1270,1290,1310,1330,1350,1370,1390].filter(y=>y>first+4).map(y=>`<span class="yr" style="right:${(100-X(y)).toFixed(2)}%">${fa(y)}</span>`).join('')+'</div>';
 let gap=false;
 const list=E.map((e,i)=>{
  const g=!gap&&e.year>=p.gap.before?(gap=true,`<p class="gapy" data-k="street">${esc(p.gap.text)}</p>`):'';
  return g+`<details class="pv k-${e.kind}" id="e${e.id}" data-i="${i}" data-k="${e.kind}" data-who="${e.roles.map(r=>r[0]).join(' ')}"${e.id===p.open?' open':''}><summary><time>${esc(e.date)}</time><strong>${esc(e.title)}</strong></summary><div class="pb"><p>${esc(e.text)}</p>`+
   e.figures.map(v=>`<p><b>${esc(v[0])}</b> <span class="mute">${esc(v[1])}</span></p>`).join('')+
   (e.roles.length?`<div class="rl">${e.roles.map(r=>btn(r[0],r[1])).join('')}</div>`:'')+
   (e.case?`<p><a href="${caseLink(e.case)}">پروندهٔ این رویداد در اطلس ←</a></p>`:'')+
   `<p class="mute">منابع: ${[...new Set(e.sources)].map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(host(u))}</a>`).join('، ')}</p></div></details>`;
 }).join('\n');
 const times=k=>E.filter(e=>e.roles.some(r=>r[0]===k)).length;
 const names=t=>Object.keys(N).filter(k=>N[k].type===t).map(k=>[k,times(k)]).sort((a,b)=>b[1]-a[1]).map(([k,c])=>btn(k,c>1?fa(c)+' بار':'')).join('');
 const cards=Object.keys(N).map(k=>`<div class="pec" data-card="${k}" hidden><h2>${esc(N[k].name)}</h2><p class="mute">${esc(N[k].note)}</p>`+
  E.map((e,i)=>[e,i,e.roles.find(r=>r[0]===k)]).filter(x=>x[2]).map(([e,i,r])=>`<a class="rel" href="#e${e.id}"><strong>${esc(r[1])}</strong><small>${esc(e.title)}، ${esc(e.date)}</small></a>`).join('')+
  (N[k].elsewhere.length?`<p class="mute" style="margin-top:10px">در پرونده‌های دیگر اطلس</p>`+N[k].elsewhere.map(x=>`<a class="rel" href="${caseLink(x.case)}"><strong>${esc(x.role)}</strong><small>${esc(cases[x.case].title)}، ${esc(cases[x.case].date)}</small></a>`).join(''):'')+
  `<button type="button" class="pn" data-clear>پاک‌کردن</button></div>`).join('');
 const body=`<div class="place"><a class="more" href="/atlas/">اطلس‌ها ←</a><p class="kick">${esc(p.kicker)}</p><h1>${esc(p.title).replace(/؛ (.+)$/,'؛ <span style="display:inline-block">$1</span>')}</h1>
<p class="intro">${fa(E.length)} ${esc(p.intro)}</p>
<div class="pf" role="group" aria-label="چه رویدادهایی دیده شود"><button type="button" class="pn" data-f="" aria-pressed="true"><b>همه</b> <small>${fa(E.length)}</small></button>${Object.keys(KIND).map(k=>`<button type="button" class="pn k-${k}" data-f="${k}" aria-pressed="false"><b>${KIND[k]}</b> <small>${fa(count(k))}</small></button>`).join('')}</div>
${p.live?part('live.html'):''}${strip}
<div class="pw"><div>${list}</div><aside class="pside" aria-label="آدم‌ها و گروه‌ها"><div aria-live="polite">${cards}</div><p class="mute">روی هر نام بزنید تا رد او در میدان و در پرونده‌های دیگر بیاید.</p><h2>آدم‌ها</h2><div class="rl">${names('person')}</div><h2>گروه‌ها و نیروها</h2><div class="rl">${names('group')}</div></aside></div>
<p class="mute note">آمدن نام هر کس فقط یعنی منبع، نقش نوشته‌شده را برایش ثبت کرده است؛ نه داوری دربارهٔ او. فهرست کامل نیست و رویدادی که منبع نداشته نیامده است. روش و محدودیت‌ها در <a href="/atlas/protests/#method">اطلس اعتراضات</a> آمده است.</p></div>`;
 return {route:`/protest/${p.slug}/`,title:p.title,description:p.description,lastmod:p.lastmod,body,style:p.live?STYLE.replace('</style>',()=>part('live.css')+part('dark.css')+'</style>'):STYLE.replace('</style>',()=>part('dark.css')+'</style>'),script:p.live?SCRIPT+liveScript(p):SCRIPT};
}
// The living square: same events, crowd sizes as dots. See content/protest-places/live.js.
function liveScript(p){
 const data={...p.live,events:p.events.map(({year,title,kind,say,crowd,fx,long})=>({year,title,kind,say,crowd,fx,long}))};
 for(const e of p.events)if(e.crowd&&(e.crowd.length!==3||e.crowd[0]>e.crowd[1]))throw Error('Check crowd '+e.title);
 return '<script>\n'+part('live.js')+"window.LIVE=livePlace(document.querySelector('[data-live]'),"+JSON.stringify(data).replace(/</g,'\\u003c')+",i=>{const e=document.querySelectorAll('.pv')[i];e.open=true;e.scrollIntoView({block:'start'})});LIVE.only(document.querySelector('.place').dataset.f||'');\n</script>";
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
const SCRIPT=`<script>
(()=>{const R=document.querySelector('.place');if(!R)return;let on=null;const all=s=>R.querySelectorAll(s);
function trace(k){on=k;const hit=new Set;all('.pv').forEach(d=>{const h=!k||d.dataset.who.split(' ').includes(k);d.classList.toggle('off',!h);if(h)hit.add(d.dataset.i)});all('.pls i').forEach(i=>i.classList.toggle('off',!hit.has(i.dataset.i)));all('[data-pe]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pe===k));all('[data-card]').forEach(c=>c.hidden=c.dataset.card!==k)}
function filter(k){R.dataset.f=k;all('[data-k]').forEach(x=>x.hidden=!!k&&x.dataset.k!==k);all('[data-f]').forEach(b=>{if(b!==R)b.setAttribute('aria-pressed',b.dataset.f===k)});if(window.LIVE)LIVE.only(k)}
function open(){const f=location.hash.slice(1);if(R.querySelector('button[data-f="'+f+'"]')&&f)filter(f);const d=/^#e\\d+$/.test(location.hash)&&document.getElementById(location.hash.slice(1));if(d){if(d.hidden)filter('');d.open=true}}
R.addEventListener('click',ev=>{const b=ev.target.closest('button,a[href^="#e"]');if(!b)return;if('f'in b.dataset)filter(b.dataset.f);else if(b.dataset.pe){trace(on===b.dataset.pe?null:b.dataset.pe);if(on&&innerWidth<=900)R.querySelector('[data-card="'+on+'"]').scrollIntoView({block:'nearest'})}else if('clear'in b.dataset)trace(null);else if(b.hash){const d=R.querySelector(b.hash);if(d.hidden)filter('');d.open=true}});
addEventListener('hashchange',open);open()})();
</script>`;
