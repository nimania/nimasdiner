// Gate for the data assistant's branches (dot/…): only data, nothing old rewritten, every saying dated and sourced.
// Usage: node tools/check-dot-data.mjs <previous-checkout> <new-checkout>. Runs by itself in pull requests from dot/ branches.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';
const KINDS=['street','law','build','life'],STATUS=['باز','رخ داد','رخ نداد','نامعلوم'];
const ALLOW=[/^content\/protest-places\/[a-z0-9-]+\.json$/,/^content\/(person-relations|scenarios|signals|video-playlists)\.json$/];
const NOSRC=/(^|\.)(google\.[a-z.]+|bing\.com|chatgpt\.com|openai\.com|claude\.ai|gemini\.google\.com|perplexity\.ai|grokipedia\.com)$/;
const TEXT=[[/خامنه‌?ای/g,s=>/مجتبی/.test(s)||s.includes('آیت‌الله سیدعلی خامنه‌ای، رهبر دوم جمهوری اسلامی ایران'),'نام کامل «آیت‌الله سیدعلی خامنه‌ای، رهبر دوم جمهوری اسلامی ایران»'],[/شورای ملی مقاومت/g,s=>s.includes('(وابسته به رجوی‌ها)'),'«(وابسته به رجوی‌ها)» پس از شورای ملی مقاومت'],[/atlas\/protests/g,()=>false,'لینک به اطلس اعتراضات'],[/امتیاز نیمانیا/g,()=>false,'«امتیاز کارنامه» نه «امتیاز نیمانیا»'],[/09\d{9}|۰۹[۰-۹]{9}/g,()=>false,'شمارهٔ تلفن']];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function checkDot(before,after,files){
 const bad=[],say=m=>bad.push(m),J=(r,f)=>{const p=path.join(r,f);return fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):null};
 const src=(L,w,min=1)=>{const H=new Set();for(const u of L||[]){const s=Array.isArray(u)?u[0]:u;let h='';try{const x=new URL(s);if(x.protocol!=='https:')throw 0;h=x.hostname.replace(/^www\./,'')}catch{say(w+': منبع باید https باشد: '+s);continue}if(NOSRC.test(h))say(w+': موتور جست‌وجو یا دستیار منبع نیست: '+s);H.add(h)}if(H.size<min)say(w+`: دست‌کم ${min} منبع مستقل لازم است`)};
 const words=(s,w)=>{for(const [re,ok,m] of TEXT)if(s&&s.match(re)&&!ok(s))say(w+': '+m)};
 for(const f of files)if(!ALLOW.some(r=>r.test(f)))say('این فایل در محدودهٔ کار داده نیست: '+f);
 let made=0,changed=0;
 for(const f of files.filter(f=>f.startsWith('content/protest-places/')&&f.endsWith('.json'))){
  const o=J(before,f),n=J(after,f);if(!n){say('صفحه حذف نمی‌شود: '+f);continue}
  if(!n.living||(o&&!o.living)){say('فقط صفحهٔ افراد زنده: '+f);continue}
  if(n.slug+'.json'!==path.basename(f)||(o&&o.slug!==n.slug))say('نشانی عوض نمی‌شود: '+f);
  if(!o){made++;if(n.events.length<2)say(f+': صفحهٔ تازه دست‌کم دو گفته می‌خواهد');if(n.portrait)say(f+': عکس را مالک می‌دهد')}
  else if(!same(o.portrait,n.portrait))say(f+': عکس عوض نمی‌شود');
  for(const k of ['name','hub','intro','description','lead'])if(n[k]&&(!o||o[k]!==n[k]))words(JSON.stringify(n[k]),f+' '+k);
  const ids=n.events.map(e=>e.id);if(new Set(ids).size!==ids.length)say(f+': شناسهٔ تکراری');
  for(const e of o?.events||[])if(!ids.includes(e.id))say(f+`: گفتهٔ ${e.id} حذف شده`);
  for(const e of n.events){const p=o?.events.find(x=>x.id===e.id);if(p&&same(p,e))continue;changed++;const w=f.slice(23,-5)+' '+e.id;
   if(!Number.isInteger(e.id)||!Number.isInteger(e.year)||!e.date||!e.title||!e.text)say(w+': شناسه، سال، تاریخ، عنوان و متن لازم است');
   if(!p&&o&&e.id<=Math.max(...o.events.map(x=>x.id)))say(w+': شناسهٔ تازه باید بزرگ‌تر از قبلی‌ها باشد');
   if(!KINDS.includes(e.kind))say(w+': نوع ناشناخته');if(e.title?.length>60)say(w+': عنوان بلندتر از ۶۰ نویسه');if(e.text?.length>280)say(w+': متن بلندتر از ۲۸۰ نویسه');
   if(!e.sources?.length){if(!/آرشیو نیما افشارنادری$/.test(e.archive||''))say(w+': منبع ندارد')}else src(e.sources,w);
   if(e.kind==='street'&&(!e.claim||!STATUS.includes(e.claim.status)||!e.claim.due||!e.claim.test))say(w+': پیش‌بینی، وضعیت و موعد و معیار می‌خواهد');
   if(p?.claim&&(!e.claim||p.claim.test!==e.claim.test||p.claim.due!==e.claim.due))say(w+': معیار و موعد بعداً عوض نمی‌شود');
   words(e.title+' '+e.text,w)}}
 if(made>2)say('در هر نوبت حداکثر دو صفحهٔ تازه');if(changed>12&&!made||changed>20)say('گفته‌های تازه یا عوض‌شده در یک نوبت زیاد است: '+changed);
 if(files.includes('content/scenarios.json')){const o=J(before,'content/scenarios.json'),n=J(after,'content/scenarios.json'),core=d=>d.futures.map(({cells,...x})=>x);if(!same(core(o),core(n)))say('نام و تعریف و نشانهٔ سناریوها عوض نمی‌شود');for(const m of o.moves)if(!n.moves.some(x=>x.who===m.who&&x.t===m.t))say('تغییر نظرهای قبلی حذف نمی‌شود');n.futures.forEach((x,i)=>{for(const [s,c] of Object.entries(x.cells))if(!same(c,o.futures[i]?.cells[s])){if(!c[2])say('سناریو بی‌ارجاع: '+s);if(c[1].length>110)say('متن خانهٔ سناریو بلند است: '+s);words(c[1],'سناریو '+s)}})}
 if(files.includes('content/signals.json')){const o=J(before,'content/signals.json'),n=J(after,'content/signals.json');if(!same(o.signs,n.signs)||o.locked!==n.locked)say('معیار نشانه‌ها قفل است');
  o.weeks.forEach((x,i)=>{if(!same(x,n.weeks[i]))say('هفتهٔ ثبت‌شده عوض نمی‌شود: '+x.name)});if(!(Date.parse(n.current.at)>Date.parse(o.current.at)))say('زمان سنجش باید تازه‌تر باشد');
  if(!same(o.changes,n.changes.slice(n.changes.length-o.changes.length)))say('تغییرهای قبلی نشانه‌ها عوض نمی‌شود');
  for(const s of n.signs){const a=o.current.reads[s.id],b=n.current.reads[s.id];if(!b)continue;if(!b.now||!b.text||!b.counter)say('نشانهٔ '+s.name+': عدد، متن و خلافش لازم است');const big=['major','wide','cut','direct'].includes(b.state);src(b.src,'نشانهٔ '+s.name,big?2:1);words(b.text+' '+b.counter,'نشانهٔ '+s.name);if(a&&a.state!==b.state&&!n.changes.slice(0,n.changes.length-o.changes.length).some(c=>c.sign===s.id&&c.from===a.state&&c.to===b.state&&c.why))say('تغییر حالت '+s.name+' در changes نیامده')}
  for(const m of o.micro){const x=n.micro.find(y=>y.id===m.id);if(!x){say('نشانهٔ ریز حذف شده: '+m.name);continue}if(!same(m.log,x.log.slice(0,m.log.length)))say('تاریخچهٔ قبلی عوض شده: '+m.name);for(const k of ['name','family','kind','unit','hot','levels'])if(!same(m[k],x[k]))say('تعریف نشانهٔ ریز عوض شده: '+m.name);if(x.log.length>m.log.length){src(x.src,x.name);const [p,q]=x.log.slice(-2).map(y=>y[1]);if(m.kind==='flow'&&p&&Math.abs(q-p)/p>.35&&!/جهش|سقوط|درصد/.test(x.note))say(m.name+': تغییر بیش از ۳۵ درصد را در note توضیح بده')}}
  if(n.micro.length>o.micro.length+1)say('در هر نوبت حداکثر یک نشانهٔ ریز تازه')}
 if(files.includes('content/person-relations.json')){const o=J(before,'content/person-relations.json'),n=J(after,'content/person-relations.json');for(const t of o.threads){const x=n.threads.find(y=>y.id===t.id);if(!x||x.q!==t.q)say('پرسش قبلی مناسبات عوض یا حذف شده: '+t.id)}if(!same(o.ties,n.ties))say('ties در محدوده نیست')}
 if(files.includes('content/video-playlists.json')){const o=J(before,'content/video-playlists.json'),n=J(after,'content/video-playlists.json');if(o.some((x,i)=>!same(x,n[i])))say('ردیف‌های قبلی video-playlists عوض نمی‌شود؛ فقط به پایان اضافه کن')}
 return bad}
export function runDot(before,after){const sha=execFileSync('git',['-C',before,'rev-parse','HEAD']).toString().trim(),files=execFileSync('git',['-C',after,'-c','core.quotePath=false','diff','--name-only',sha]).toString().split('\n').filter(Boolean),bad=checkDot(before,after,files);if(bad.length){console.error(`گیت داده: ${bad.length} ایراد\n`+bad.map(x=>'  - '+x).join('\n'));process.exit(1)}console.log(`گیت داده: ${files.length} فایل، بی‌ایراد.`)}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)runDot(...process.argv.slice(2).map(p=>path.resolve(p)));
