// Put any finished text on the owner's desk (/pending/), for programmes without a text page of their own.
// node tools/desk-add.mjs <file.txt> <id> "<title>" "<channel>" [YYYY-MM-DD] [--nis v001] [--shelf "<shelf>"]     node tools/desk-add.mjs --recorded|--remove <id>
// Blank line = new paragraph; lines in [brackets] and # headings are not read aloud and are left out. The page is public: no confidential text.
import fs from 'node:fs';
const F=new URL('../content/desk.json',import.meta.url),d=JSON.parse(fs.readFileSync(F,'utf8')),a=process.argv.slice(2);
const opt=k=>{const i=a.indexOf(k);return i<0?undefined:a.splice(i,2)[1]},nis=opt('--nis'),shelf=opt('--shelf'); // nis only when an audit file exists in ai-memory
const end=()=>{fs.writeFileSync(F,JSON.stringify(d,null,1)+'\n');console.log('desk:',d.items.map(x=>x.id+(x.stage?' ('+x.stage+')':'')).join(', ')||'empty')};
if(a[0]==='--remove'||a[0]==='--recorded'){const x=d.items.find(x=>x.id===a[1]);if(!x)throw Error('No such id: '+a[1]);if(a[0]==='--remove')d.items=d.items.filter(y=>y!==x);else x.stage='recorded';end()}
else{const [file,id,title,channel,date=new Date().toISOString().slice(0,10)]=a;
 if(!/^[A-Z]{2,5}(?:-[A-Z0-9]+)+$/.test(id||'')||!title||!channel||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Usage: desk-add.mjs <file> <ID-20270101-01> "<title>" "<channel>" [date]');
 const paragraphs=fs.readFileSync(file,'utf8').replace(/\r/g,'').split(/\n\s*\n/).map(p=>p.split('\n').filter(l=>!/^\s*(#|\[.*\]\s*$|>|---)/.test(l)).join(' ').replace(/\*\*|__/g,'').replace(/\s+/g,' ').trim()).filter(Boolean);
 if(!paragraphs.length)throw Error('No readable text');
 d.items=d.items.filter(x=>x.id!==id);d.items.unshift({id,title,channel,date,...(nis&&{nis}),...(shelf&&{shelf}),paragraphs});end()}
