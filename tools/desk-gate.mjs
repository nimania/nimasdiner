// Stage two of every text on the owner's desk (his request, 1 Jan 2027). The build itself decides; no assistant can switch the mark on by hand.
// A text gets the mark «✓ NIS» only when `nis` names its audited version, `stage2` is the fingerprint of exactly this wording, and no objective fault is left.
// Any later change of the wording changes the fingerprint and the mark goes away by itself.
// node tools/desk-gate.mjs                 list every text and its faults
// node tools/desk-gate.mjs pass <id> v002  after a reviewer has read the whole source and checked the text against it (audit in ai-memory: «مرحلهٔ دوم: عبور»)
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const paragraphsOf=x=>x.paragraphs||(x.sections||[]).flatMap(s=>s.paragraphs||[]);
export const fingerprint=x=>createHash('sha256').update(paragraphsOf(x).join('\n')).digest('hex').slice(0,16);
const words=s=>s.split(/\s+/).filter(Boolean).length,fa=n=>n.toLocaleString('fa-IR',{useGrouping:false});
const VAGUE=/گوینده(?:‌ای)? می‌|گوینده‌ست|به روایت گوینده|در یکی از پاسخ|یکی از مهمان‌ها می‌|در پاسخ پرسیده|در پاسخ، این نکته/g;
// Faults that need no judgement. `vague` is for retellings of a conversation, where a viewer must know who speaks.
export function faults(x){
 const P=paragraphsOf(x),n=P.reduce((a,p)=>a+words(p),0),long=P.filter(p=>words(p)>90).length,v=(P.join(' ').match(VAGUE)||[]).length,F=[];
 if(n>2300)F.push('حدود '+fa(Math.round(n/130))+' دقیقه است؛ سقف ۱۷ دقیقه');
 if(long)F.push(fa(long)+' بند خیلی بلند دارد');
 if(v)F.push(fa(v)+' حرف بی نام گوینده دارد');
 return F;
}
// Shown beside the text but no obstacle to recording it.
export const notes=x=>x.sources&&x.sources.every(s=>/^زمینه/.test(s.title))?['لینک اصل برنامه هنوز نرسیده است']:[];
export const passed=x=>Boolean(x.nis&&x.stage2===fingerprint(x)&&!faults(x).length);
export const why=x=>{const F=faults(x);if(!x.nis)F.push('ممیزی NIS ندارد');if(!F.length)F.push(x.stage2?'متن پس از بازبینی تغییر کرده است':'هنوز با منبع مقابله نشده است');return F};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const J=new URL('../content/jan-kalam.json',import.meta.url),D=new URL('../content/desk.json',import.meta.url),j=JSON.parse(fs.readFileSync(J,'utf8')),d=JSON.parse(fs.readFileSync(D,'utf8'));
 const all=[...j.episodes.filter(e=>e.status==='published'&&e.text&&!e.youtubeId).map(x=>[x,x.script,true]),...d.items.map(x=>[x,x.id,false])];
 const [cmd,id,v]=process.argv.slice(2);
 if(cmd==='pass'){const t=all.find(x=>x[1]===id);if(!t||!/^v\d{3}$/.test(v||''))throw Error('Usage: desk-gate.mjs pass <script id> v001');const F=faults(t[0]);if(F.length)throw Error(id+': '+F.join('، '));t[0].nis=v;t[0].stage2=fingerprint(t[0]);if(t[2])t[0].live=true;
  fs.writeFileSync(J,JSON.stringify(j,null,2));fs.writeFileSync(D,JSON.stringify(d,null,1)+'\n')}
 for(const [x,i,p] of all)console.log(passed(x)?'✓':'○',i,x.title,passed(x)?'':'| '+why(x).join('، '),notes(x).join(''));
}
