// Add owner-approved cases to the protest atlas page (content/iran-atlas.html).
// Usage: node tools/atlas-add-cases.mjs approved.json
// To take back cases added by this tool: node tools/atlas-add-cases.mjs --remove id1,id2
// Input: array of {id,y,m,d,date,title,place,c[],p[],f[],a[],x,s[],update_of?}. Safe to run again: known ids are skipped.
import fs from 'node:fs';
const file=new URL('../content/iran-atlas.html',import.meta.url),builder=new URL('./personal-home-preview.mjs',import.meta.url);
let html=fs.readFileSync(file,'utf8');
const removing=process.argv[2]==='--remove'?(process.argv[3]||'').split(',').filter(Boolean):[];
const items=removing.length?[]:JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
if(!Array.isArray(items))throw Error('Expected an array of cases');
const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const names=Object.fromEntries([...html.matchAll(/\b([a-z]{2}):\['([^']+)',\d\]/g)].map(m=>[m[1],m[2]]));
const block=/<details id="event-(\d+)"[^>]*>[\s\S]*?<\/details>/g;
const attr=(b,n)=>(b.match(new RegExp(' data-'+n+'="([^"]*)"'))||[])[1]||'';
const links=urls=>urls.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(new URL(u).hostname.replace(/^www\./,''))}</a>${/(^|\.)(ncr-iran|iranncr)\.org$/.test(new URL(u).hostname)?' (وابسته به رجوی‌ها)':''}`).join(' ');
function check(i){
 if(!/^[\w-]{3,80}$/.test(i.id||''))throw Error('Bad id '+i.id);
 const urls=[...new Set(i.s||[])];
 if(!urls.length||urls.some(u=>!u.startsWith('https://')||!URL.canParse(u)))throw Error('Bad sources in '+i.id);
 for(const n of[...(i.c||[]),...(i.p||[])])if(typeof n!=='string'||n.includes(','))throw Error('Bad place in '+i.id);
 if(/شورای ملی مقاومت(?! \(وابسته به رجوی‌ها\))/.test([i.title,i.place,i.x].join(' ')))throw Error('Missing owner label after the council name in '+i.id);
 if(i.update_of)return urls;
 for(const k of['date','title','place','x'])if(typeof i[k]!=='string'||!i[k].trim())throw Error('Missing '+k+' in '+i.id);
 if(!(i.y>=1284&&i.y<=1500&&i.m>=1&&i.m<=12&&i.d>=1&&i.d<=31))throw Error('Bad date in '+i.id);
 const tags=[...(i.f||[]),...(i.a||[])];
 if(!tags.length||tags.some(t=>!names[t])||new Set(tags).size!==tags.length)throw Error('Bad tags in '+i.id);
 return urls;
}
let added=0,updated=0,skipped=0,removed=0;
for(const id of removing){
 const hit=[...html.matchAll(block)].find(m=>attr(m[0],'src').split(' ').includes(id));
 if(!hit){skipped++;continue}
 if(+hit[1]<=45||attr(hit[0],'src')!==id)throw Error(id+' only extended an existing case; edit that case by hand');
 html=html.replace(hit[0]+'\n',()=>'').replace(hit[0],()=>'');removed++;
}
for(const i of items){
 const urls=check(i),all=[...html.matchAll(block)];
 if(all.some(m=>attr(m[0],'src').split(' ').includes(i.id))){skipped++;continue}
 if(i.update_of){
  const hit=all.find(m=>m[1]===String(i.update_of));if(!hit)throw Error('No case '+i.update_of);
  let b=hit[0];const known=[...b.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),fresh=urls.filter(u=>!known.includes(esc(u)));
  const cities=[...new Set([...attr(b,'c').split(',').filter(Boolean),...(i.c||[])])].join(','),src=[attr(b,'src'),i.id].filter(Boolean).join(' ');
  b=b.replace(/ data-src="[^"]*"/,'').replace(/ data-c="[^"]*"/,()=>` data-c="${esc(cities)}" data-src="${src}"`);
  if(fresh.length)b=b.replace(/(<div class="refs">[\s\S]*?)<\/div>/,(m,a)=>a+' '+links(fresh)+'</div>');
  html=html.replace(hit[0],()=>b);updated++;continue;
 }
 const n=Math.max(...all.map(m=>+m[1]))+1,key=v=>v[0]*400+v[1]*32+v[2],f=i.f||[],a=i.a||[];
 const b=`<details id="event-${n}" data-y="${+i.y}" data-m="${+i.m}" data-d="${+i.d}" data-f="${f.join(' ')}" data-a="${a.join(' ')}" data-c="${esc((i.c||[]).join(','))}" data-src="${i.id}" data-p="${esc((i.p||[]).join(','))}"><summary><time>${esc(fa(i.date))}</time><strong>${esc(i.title)}</strong><small>${esc(i.place)}</small></summary><p>${esc(i.x)}</p><div class="tags">${f.map(t=>`<span>● ${names[t]}</span>`).join('')}${a.map(t=>`<span>○ ${names[t]}</span>`).join('')}</div><div class="refs">منابع ${links(urls)}</div><button class="b" data-go="${n}">نمایش در نمودار</button></details>`;
 const before=all.filter(m=>key(['y','m','d'].map(k=>+attr(m[0],k)))<=key([+i.y,+i.m,+i.d])).pop();
 const at=before?before.index+before[0].length:all[0].index;
 html=html.slice(0,at)+(before?'\n'+b:b+'\n')+html.slice(at);added++;
}
if(added||updated||removed){
 const all=[...html.matchAll(block)],last=all.at(-1)[0].match(/<time>([^<]+)/)[1];
 const today=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'Asia/Tehran',day:'numeric',month:'long',year:'numeric'}).formatToParts(new Date()).filter(p=>['day','month','year'].includes(p.type));
 const part=t=>today.find(p=>p.type===t).value,set=(re,v)=>{if(!re.test(html))throw Error('Marker missing '+re);html=html.replace(re,()=>v)};
 set(/[۰-۹]+ پروندهٔ تاریخی/,fa(all.length)+' پروندهٔ تاریخی');
 set(/این نسخه [۰-۹]+ رویداد داخل ایران تا [^<]*? را در بر می‌گیرد/,`این نسخه ${fa(all.length)} رویداد داخل ایران تا ${last} را در بر می‌گیرد`);
 set(/آخرین به‌روزرسانی: [^<]+/,`آخرین به‌روزرسانی: ${part('day')} ${part('month')} ${part('year')}`);
 fs.writeFileSync(file,html);
 const js=fs.readFileSync(builder,'utf8'),re=/(atlas\/protests\/index\.html'\)\.lastmod=')[\d-]+/;
 if(!re.test(js))throw Error('Protest lastmod missing');
 fs.writeFileSync(builder,js.replace(re,'$1'+new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Tehran'})));
}
console.log(JSON.stringify({added,updated,removed,skipped}));
