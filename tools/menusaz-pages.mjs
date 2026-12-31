// منوبین: static builder page plus one published page per content/menusaz/<slug>.json.
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {pricingPage} from "./menusaz-pricing.mjs";
import {SAMPLES} from "./menusaz-samples.mjs";
import {publicMenu,renderGuest,slugOK,fa,TEMPLATES} from "../diner/menusaz/core.mjs";
const at=p=>new URL("../"+p,import.meta.url);
function menus(){
  return fs.readdirSync(at("content/menusaz/")).filter(f=>f.endsWith(".json")).sort().map(f=>{
    let raw=JSON.parse(fs.readFileSync(at("content/menusaz/"+f),"utf8"));
    // A second address for the same menu: {"slug":"demo","sameAs":"retro"}
    if(slugOK(raw.sameAs))raw={...JSON.parse(fs.readFileSync(at("content/menusaz/"+raw.sameAs+".json"),"utf8")),slug:raw.slug};
    const m=publicMenu(raw);
    if(!slugOK(m.slug)||f!==m.slug+".json")throw new Error("Menusaz: file name must equal slug: "+f);
    if(!m.name||(m.active&&!m.items.length))throw new Error("Menusaz: empty menu: "+f);
    return m;
  });
}
// Names follow the content, so a changed menu never shows a cached photo of another dish.
const hash=b=>createHash("sha256").update(b).digest("hex").slice(0,12);
// Moves embedded photos of a menu into files; returns the menu with links and the files to write.
function split(m){
  const files=[],put=s=>{const x=/^data:image\/(\w+);base64,(.+)$/.exec(s);if(!x)return s;const data=Buffer.from(x[2],"base64"),file=`${hash(data)}.${x[1]}`;files.push({file,data});return `/diner/menusaz/m/${m.slug}/${file}`;};
  return {files,menu:{...m,logo:put(m.logo),hero:put(m.hero),items:m.items.map(i=>({...i,img:put(i.img)}))}};
}
export function menusazPages(){
  const c=JSON.parse(fs.readFileSync(at("content/menusaz-config.json"),"utf8"));
  if(!Array.isArray(c.plans)||c.plans.some(x=>!(x.yearToman>0)))throw new Error("Menusaz: every plan needs yearToman");
  const plan=`ساخت، پیش‌نمایش و گزارش سود رایگان است. انتشار منو از سالی ${fa(Math.min(...c.plans.map(x=>x.yearToman)))} تومان شروع می‌شود.`;
  const v=hash(Buffer.concat(["guest.css","guest.js"].map(f=>fs.readFileSync(at("diner/menusaz/"+f)))));
  const content=fs.readFileSync(at("diner/menusaz/index.html"),"utf8").replace("{{ROBOTS}}",c.open?"index,follow":"noindex,follow").replace("{{PLAN}}",plan);
  return [{path:"diner/menusaz/index.html",content,index:!!c.open,title:"منوبین نیما داینر",description:"ساخت منوی دیجیتال رستوران، QR میز و گزارش هفتگی سود غذاها.",searchText:"منوبین منوساز منوی دیجیتال رستوران کافه QR مهندسی منو"},
    {path:"diner/menusaz/pricing/index.html",content:pricingPage(c),index:!!c.open,title:"قیمت منوبین نیما داینر",description:"مقایسهٔ پلن‌های سالانهٔ منوی دیجیتال و گزارش سود منوبین.",searchText:"قیمت منوی دیجیتال رستوران کافه منوبین منوساز"},
    ...menus().map(m=>({path:`diner/menusaz/m/${m.slug}/index.html`,index:false,content:renderGuest(split(m).menu,{v:"?v="+v})})),
    ...Object.keys(TEMPLATES).map(k=>({path:`diner/menusaz/t/${k}/index.html`,index:false,content:renderGuest(publicMenu({...SAMPLES[k],tpl:k,slug:k}),{v:"?v="+v,url:`https://nimania.net/diner/menusaz/t/${k}/`})}))];
}
export function copyMenusaz(root,out){
  const to=path.join(out,"diner","menusaz");fs.mkdirSync(to,{recursive:true});
  for(const f of ["core.mjs","app.mjs","guest.js","guest.css","qrcode.js"])fs.copyFileSync(path.join(root,"diner","menusaz",f),path.join(to,f));
  fs.cpSync(path.join(root,"diner","menusaz","sample"),path.join(to,"sample"),{recursive:true});
  for(const m of menus())for(const x of split(m).files){const d=path.join(to,"m",m.slug);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,x.file),x.data);}
}
