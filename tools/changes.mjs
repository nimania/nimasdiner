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
// Lists with one page (or anchor) per entry: file, list, key, category, name of one entry, title, address, which entries are public.
const pub=x=>!x.status||x.status==='published';
const LISTS=[
 ['jan-kalam','episodes','slug','video','متن','title',x=>`/${x.programme||'jan-kalam'}/${x.slug}/`,'/jan-kalam/'],
 ['films','','id','iran','فیلم مستند','title',()=>'/iran/films/','/iran/films/'],
 ['books','','id','iran','کتاب در منابع','title',x=>`/iran/sources/${x.id}/`,'/iran/sources/'],
 ['reviews','reviews','slug','diner','نقد رستوران','title',x=>`/reviews/${x.slug}/`],
 ['editorial','articles','slug','diner','مطلب','title',x=>`/reading/${x.slug}/`],
 ['prompts','prompts','slug','diner','پرامپت','title',x=>`/prompts/${x.slug}/`,'/prompts/'],
 ['world-books','books','slug','diner','معرفی کتاب','title',x=>`/books/${x.slug}/`,'/library/'],
 ['courses','courses','slug','diner','دوره','title',x=>`/academy/${x.slug}/`,'/academy/'],
 ['photography','entries','slug','site','مطلب عکاسی','title',x=>`/photography/${x.slug}/`,'/photography/'],
];
const quote=l=>l.slice(0,3).map(t=>'«'+t+'»').join('، ')+(l.length>3?` و ${l.length-3} مورد دیگر`:'');
export function compare(file,a,b){ // a: state before (null when the file is new), b: state after (null when it was taken down)
 const out=[],add=(op,cat,text,more,url,n=1)=>out.push({op,cat,text,more,url,n});
 let m=file.match(/^content\/protest-places\/([a-z0-9-]+)\.json$/);
 if(m){
  const url=`/iran/${m[1]}/`;
  if(!b){add('cut','iran','یک صفحه از اطلس ایران برداشته شد','','/iran/');return out}
  const said=b.living?'مورد':'رویداد';
  if(!a){add('add','iran',`صفحهٔ تازه: ${b.name}`,b.events.length?`${b.events.length} ${said} با منبع`:'',url);if(b.living)out[0].person=b.name;return out}
  const A=by(a.events,'id'),B=by(b.events,'id'),news=b.events.filter(e=>!A.has(String(e.id))),gone=a.events.filter(e=>!B.has(String(e.id))),
   ed=b.events.filter(e=>{const o=A.get(String(e.id));return o&&(o.text!==e.text||o.title!==e.title||o.date!==e.date)});
  if(news.length)add('add','iran',`${news.length} ${said} تازه در صفحهٔ ${b.name}`,quote(news.map(e=>e.title)),url+(news.length===1?'#e'+news[0].id:''),news.length);
  if(gone.length)add('cut','iran',`${gone.length} مورد از صفحهٔ ${b.name} برداشته شد`,'',url,gone.length);
  if(ed.length)add('edit','iran',`${ed.length} مورد در صفحهٔ ${b.name} اصلاح شد`,quote(ed.map(e=>e.title)),url,ed.length);
  return out;
 }
 m=file.match(/^content\/iran-theories\/([a-z0-9-]+)\.json$/);
 if(m){
  const url=`/iran/theories/${m[1]}/`;
  if(!b)add('cut','iran','یک پرسش از «نظریه‌ها» برداشته شد','','/iran/theories/');
  else if(!a)add('add','iran',`پرسش تازه: ${b.name}`,'',url);
  else for(const [k,t] of [['views','نظر'],['pro','شاهد'],['con','شاهد']]){const d=(b[k]||[]).length-(a[k]||[]).length;if(d)add(d>0?'add':'cut','iran',`${Math.abs(d)} ${t} ${d>0?'تازه دربارهٔ':'کم شد از'} «${b.name}»`,'',url,Math.abs(d))}
  return out;
 }
 const f=file.slice(8,-5);
 if(!b)return out;
 if(f==='my-videos'&&a){
  const A=by(a.videos,'id'),B=by(b.videos,'id'),N=b.videos.filter(v=>!A.has(v.id)),g=a.videos.filter(v=>!B.has(v.id)).length;
  if(N.length)add('add','video',`${N.length} ویدئوی تازه در کانال`,quote(N.map(v=>v.title)),'/videos/',N.length);
  if(g)add('cut','video',`${g} ویدئو از فهرست برداشته شد`,'','/videos/',g);
 }
 if(f==='person-relations'&&a){
  const A=by(a.threads,'id'),N=b.threads.filter(t=>!A.has(t.id)),size=t=>JSON.stringify(t.camps).length,who=t=>JSON.stringify((t.camps||[]).map(c=>Object.values(c).filter(Array.isArray)));
  if(N.length)add('add','iran',`${N.length} پرسش تازه در «مناسبات چهره‌ها»`,quote(N.map(t=>t.q)),'/iran/relations/'+(N.length===1?'#'+N[0].id:''),N.length);
  const E=b.threads.filter(t=>A.has(t.id)&&who(A.get(t.id))!==who(t));
  if(E.length)add('edit','iran',`پاسخ‌های ${E.length} پرسش در «مناسبات چهره‌ها» به‌روز شد`,quote(E.map(t=>t.q)),'/iran/relations/'+(E.length===1?'#'+E[0].id:''),E.length);
  const g=a.threads.filter(t=>!b.threads.some(x=>x.id===t.id)).length;if(g)add('cut','iran',`${g} پرسش از «مناسبات چهره‌ها» برداشته شد`,'','/iran/relations/',g);
 }
 if(f==='scenarios'){
  const url='/iran/scenarios/';
  if(!a){add('add','iran','صفحهٔ تازه: نقشهٔ سناریوها',`${b.futures.length} آینده برای ایران`,url);return out}
  const A=by(a.futures,'id'),N=b.futures.filter(x=>!A.has(x.id)),P=d=>new Set(d.futures.flatMap(x=>Object.keys(x.cells))),pa=P(a),pb=P(b),n=[...pb].filter(x=>!pa.has(x)).length;
  if(N.length)add('add','iran',`${N.length} سناریوی تازه در نقشهٔ سناریوها`,quote(N.map(x=>x.name)),url+(N.length===1?'#'+N[0].id:''),N.length);
  if(n)add('add','iran',`${n} تحلیلگر تازه در نقشهٔ سناریوها`,'',url,n);
  const M=b.futures.filter(x=>A.has(x.id)&&Object.entries(x.cells).some(([s,c])=>{const o=A.get(x.id).cells[s];return o&&o[0]!==c[0]}));
  if(M.length)add('edit','iran',`جای تحلیلگران در ${M.length} سناریو عوض شد`,quote(M.map(x=>x.name)),url+(M.length===1?'#'+M[0].id:''),M.length);
 }
 if(f==='signals'){
  const url='/iran/signals/';
  if(!a){add('add','iran','صفحهٔ تازه: نشانه‌های میدان',`${b.signs.length} نشانهٔ اصلی و ${(b.micro||[]).length} نشانهٔ ریز`,url);return out}
  const name=(s,id)=>s.states.find(x=>x.id===id)?.name||'',C=b.signs.filter(s=>a.current.reads[s.id]&&b.current.reads[s.id]&&a.current.reads[s.id].state!==b.current.reads[s.id].state);
  for(const s of C)add('edit','iran',`نشانهٔ «${s.name}» عوض شد`,`از «${name(s,a.current.reads[s.id].state)}» به «${name(s,b.current.reads[s.id].state)}»`,url+'#'+s.id);
  if(a.current.at!==b.current.at&&!C.length)add('edit','iran','نشانه‌های میدان دوباره سنجیده شد','وضعیت هیچ نشانهٔ اصلی عوض نشد',url);
  const A=by(a.micro||[],'id'),N=(b.micro||[]).filter(x=>!A.has(x.id));if(N.length&&a.micro)add('add','iran',`${N.length} نشانهٔ ریز تازه`,quote(N.map(x=>x.name)),url,N.length);
 }
 if(f==='karname'){
  const url='/iran/karname/';
  if(!a){add('add','iran','صفحهٔ تازه: کارنامهٔ پیش‌بینی‌ها',`${b.claims.length} پیش‌بینی`,url);return out}
  const A=by(a.claims,'id'),N=b.claims.filter(x=>!A.has(x.id)),R=b.claims.filter(x=>x.result?.mark&&A.has(x.id)&&A.get(x.id).result?.mark!==x.result.mark),g=a.claims.filter(x=>!b.claims.some(y=>y.id===x.id)).length;
  if(N.length)add('add','iran',`${N.length} پیش‌بینی تازه در کارنامه`,quote(N.map(x=>x.text)),url,N.length);
  if(R.length)add('edit','iran',`نتیجهٔ ${R.length} پیش‌بینی در کارنامه ثبت شد`,quote(R.map(x=>x.text)),url,R.length);
  if(g)add('cut','iran',`${g} پیش‌بینی از کارنامه برداشته شد`,'',url,g);
 }
 const L=LISTS.find(x=>x[0]===f);
 if(L&&a){
  const [,k,key,cat,one,title,url,hub]=L,X=arr(a,k).filter(pub),Y=arr(b,k).filter(pub),A=by(X,key),B=by(Y,key),N=Y.filter(x=>!A.has(String(x[key]))),g=X.filter(x=>!B.has(String(x[key]))).length;
  const u=x=>url(x),base=hub||(N[0]?u(N[0]).replace(/[^/]+\/$/,''):'/');
  if(N.length)add('add',cat,N.length===1?`${one} تازه: ${N[0][title]}`:`${N.length} ${one} تازه`,N.length===1?'':quote(N.map(x=>x[title])),N.length===1?u(N[0]):base,N.length);
  if(g)add('cut',cat,`${g} ${one} برداشته شد`,'',hub||(X[0]?u(X[0]).replace(/[^/]+\/$/,''):'/'),g);
  if(f==='jan-kalam')for(const x of Y)if(x.youtubeId&&A.has(x.slug)&&!A.get(x.slug).youtubeId)add('add','video',`ویدئوی «${x.title}» به متنش اضافه شد`,'',u(x));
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
 // Many new people on one day become one line.
 for(const d of days){const P=items.filter(x=>x.person&&day(x.at)===d);if(P.length>4){items.splice(0,items.length,...items.filter(x=>!P.includes(x)),{op:'add',cat:'iran',text:`صفحهٔ ${P.length} چهره به اطلس ایران اضافه شد`,more:P.slice(0,6).map(x=>x.person).join('، ')+` و ${P.length-6} نفر دیگر`.replace(/ و (0|-\d+) نفر دیگر/,''),url:'/iran/people/',n:P.length,at:P.map(x=>x.at).sort().at(-1)})}}
 // Days before the video index was kept in this repository: counted by the videos' own dates.
 const first=(()=>{try{return day(git(['log','--first-parent','--format=%cI','--diff-filter=A','--','content/my-videos.json']).toString().trim().split('\n').at(-1))}catch{return ''}})(),V=new Map();
 if(/^\d/.test(first))for(const v of JSON.parse(fs.readFileSync(new URL('../content/my-videos.json',import.meta.url),'utf8')).videos)if(v.date>=from&&v.date<first)V.set(v.date,[...(V.get(v.date)||[]),v.title]);
 for(const [d,l] of V)items.push({op:'add',cat:'video',text:`${l.length} ویدئوی تازه در کانال`,more:quote(l),url:'/videos/',n:l.length,at:d+'T16:30:00.000Z'});
 // Glossary entries appear on their publishOn day, not on the day they are written.
 const today=day(now);for(const g of JSON.parse(fs.readFileSync(new URL('../content/glossary-entries.json',import.meta.url),'utf8')).entries)if(g.publishOn<=today&&g.publishOn>=from)items.push({op:'add',cat:'diner',text:'واژهٔ تازه: '+g.fa,more:g.summary,url:`/glossary/${g.slug}/`,n:1,at:g.publishOn+'T02:30:00.000Z'});
 return items.map(({person,...x})=>({...x,text:fa(x.text.replace(/^1 /,'یک ')),more:fa(x.more||''),id:crypto.createHash('sha1').update(day(x.at)+x.op+x.text+x.more).digest('hex').slice(0,10)})).sort((a,b)=>b.at.localeCompare(a.at)||a.text.localeCompare(b.text));
}
const CATS={iran:'اطلس ایران',video:'ویدئو و متن برنامه',diner:'نیما داینر',site:'بقیهٔ سایت'},OPS={add:['+','اضافه شد'],cut:['−','کم شد'],edit:['↻','تغییر کرد']};
const row=x=>`<li data-id="${x.id}" data-cat="${x.cat}" data-op="${x.op}"><a href="${esc(x.url)}"><i class="${x.op}" aria-hidden="true">${OPS[x.op][0]}</i><span><span class="vh">${OPS[x.op][1]}: </span><b>${esc(x.text)}</b>${x.more?`<small>${esc(x.more)}</small>`:''}</span><time datetime="${x.at}">${fa(new Date(x.at).toLocaleTimeString('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit'}))}</time></a></li>`;
// Every line must lead to a page that exists; otherwise it leads to the nearest page above it.
export function checkLinks(items,pages){const P=new Map(pages.map(p=>['/'+p.path.replace(/index\.html$/,''),p.content]));return items.map(x=>{let [u,h]=x.url.split('#');while(!P.has(u)&&u!=='/')u=u.replace(/[^/]+\/$/,'');return {...x,url:u+(h&&u===x.url.split('#')[0]&&P.get(u).includes(`id="${h}"`)?'#'+h:'')}})}
export function changesPage(items){
 const D=new Map();for(const x of items){const d=day(x.at);D.set(d,[...(D.get(d)||[]),x])}
 const title=d=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(d+'T09:00:00Z'));
 const cats=Object.keys(CATS).filter(c=>items.some(x=>x.cat===c));
 const body=`<div class="tz"><h1>تازه‌های نیمانیا</h1><p class="intro">هر چیزی که در سی روز گذشته به داده‌های سایت اضافه شده، از آن کم شده یا تغییر کرده است. این فهرست خودکار ساخته می‌شود.</p>${items.length?`<div class="fl" role="group" aria-label="صافی" hidden><button type="button" data-f="" aria-pressed="true">همه</button>${cats.map(c=>`<button type="button" data-f="${c}" aria-pressed="false">${CATS[c]}</button>`).join('')}<button type="button" data-f="cut" aria-pressed="false">کم‌شده‌ها</button></div>${[...D].map(([d,l])=>`<section data-day="${d}"><h2>${title(d)} <small>${fa(l.length)} خبر</small></h2><ul>${l.map(row).join('')}</ul></section>`).join('')}<p class="none" hidden>در این دسته خبری نیست.</p>`:'<p>فهرست تغییرها الان در دسترس نیست.</p>'}</div>`;
 const style=`<style>.tz{max-width:980px}.tz .vh,.bell .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.tz .fl{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.tz .fl[hidden]{display:none}.tz .fl button{font:inherit;font-size:15px;min-height:44px;padding:6px 16px;border:1px solid #b9bdc2;border-radius:999px;background:#fff;color:#1b1c1e;cursor:pointer}.tz .fl button[aria-pressed=true]{background:#1b1c1e;color:#fff;border-color:#1b1c1e}.tz h2{font-size:20px;margin:32px 0 8px}.tz h2 small{font-size:14px;font-weight:400;color:#5b6067}.tz ul{list-style:none;margin:0;padding:0;border-top:1px solid #d5d9dc}.tz li{border-bottom:1px solid #d5d9dc;margin:0}.tz li[hidden],.tz section[hidden]{display:none}.tz li a{display:grid;grid-template-columns:32px minmax(0,1fr) auto;gap:12px;align-items:start;padding:12px 8px;color:inherit;text-decoration:none}.tz li a:hover b,.tz li a:focus-visible b{text-decoration:underline}.tz li b{display:block;font-weight:650;line-height:1.7}.tz li small{display:block;font-size:14.5px;line-height:1.8;color:#50555b}.tz time{font-size:14px;color:#5b6067;padding-top:3px}.tz i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;font-style:normal;font-weight:800;background:#e3f3e8;color:#14602f}.tz i.cut{background:#fbe6e4;color:#9b1c12}.tz i.edit{background:#e5ecf8;color:#1f4787}.tz li.new{background:#fff8dc}</style>`;
 const script=`<script>(()=>{const f=document.querySelector('.tz .fl');if(!f)return;f.hidden=false;f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.f;f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));let n=0;document.querySelectorAll('.tz section').forEach(s=>{let k=0;s.querySelectorAll('li').forEach(l=>{const on=!v||l.dataset.cat===v||l.dataset.op===v;l.hidden=!on;k+=on});s.hidden=!k;n+=k});document.querySelector('.tz .none').hidden=!!n})})()</script>`;
 return {route:'/tazeha/',title:'تازه‌های نیمانیا',description:'فهرست خودکار تغییرهای سایت نیمانیا: گفته‌ها، رویدادها، ویدئوها، پیش‌بینی‌ها و واژه‌های تازه، و آنچه کم یا اصلاح شده است.',body,style,script};
}
export const changesFeed=items=>JSON.stringify({items:items.slice(0,120).map(({id,op,text,more,url,at})=>({id,op,text,more:more.length>110?more.slice(0,108)+'…':more,url,at}))});
const BELL='<div class="bell"><a href="/tazeha/" aria-label="تازه‌های نیمانیا"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 8h-17C3.500 16 6 15 6 9z"/><path d="M10 20.500a2.200 2.200 0 0 0 4 0"/></svg><span class="bn" hidden></span></a></div>';
export function addBell(pages){
 let n=0;for(const p of pages){if(!/\.html$/.test(p.path)||p.content.includes('id="sealed"'))continue;const at='</nav>\n</div></header>';if(!p.content.includes('<header class="top">')||p.content.split(at).length!==2)continue;
  p.content=p.content.replace(at,()=>'</nav>\n'+BELL+'\n</div></header>').replace('</head>','<link rel="stylesheet" href="/assets/personal/bell.css"></head>').replace('</body>','<script src="/assets/personal/bell.js" defer></script></body>');n++}
 if(!n)throw Error('Bell not placed');return n;
}
