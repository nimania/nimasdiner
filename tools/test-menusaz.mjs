import assert from "node:assert/strict";
import fs from "node:fs";
import {num,phone,slugOK,publicMenu,TEMPLATES,analyze,actions,renderGuest} from "../diner/menusaz/core.mjs";
assert.equal(num("۴۴۰٬۰۰۰"),440000);assert.equal(phone("۰۹۱۲۱۲۳۴۵۶۷"),"+989121234567");assert.equal(phone("021123"),"");
assert.ok(slugOK("cafe-1")&&!slugOK("../x")&&!slugOK("-a-"));
const items=[{id:"a",name:"A",price:100000,cost:50000},{id:"b",name:"B",price:200000,cost:40000},{id:"c",name:"C",price:100000,cost:20000}];
const a=analyze(items,{a:80,b:5,c:60});
assert.equal(a.profit,80*50000+5*160000+60*80000);
assert.equal(a.rows[0].over,true);assert.equal(a.rows[0].fix,145000);assert.equal(a.rows[1].kind,"معما");assert.equal(a.rows[2].kind,"ستاره");
assert.deepEqual(actions(a).map(x=>x.type),["price","star"]);
assert.equal(analyze(items,{},35,100).rows[2].over,true);
const evil=publicMenu({slug:"x-y",name:'<script>alert(1)</script>',theme:"constructor",items:[{name:'"><img src=x onerror=1>',price:1000,cost:777123,img:"javascript:1"}],weeks:[1]});
assert.doesNotMatch(JSON.stringify(evil),/777123|weeks|javascript:/);
const skin=publicMenu({tpl:"constructor",logo:"https://evil.example/a.svg",hero:"/assets/../x.svg",map:"javascript:alert(1)",instagram:"a\"b",call:"x"});assert.equal(skin.tpl,"simple");assert.equal(skin.logo+skin.hero+skin.map+skin.instagram+skin.call,"");
const opt=publicMenu({slug:"o-o",name:"O",lang2:"en",domain:"https://Menu.Cafe.ir/",items:[{name:"A",price:100000,disc:15,name2:"Alpha",sizes:"کوچک = ۸۰٬۰۰۰\nبزرگ = ۱۲۰٬۰۰۰\nبی‌قیمت",adds:[{name:'"><b>',price:5000}]}]});
assert.equal(opt.domain,"menu.cafe.ir");assert.equal(opt.items[0].sizes.length,2);assert.equal(opt.items[0].name2,"Alpha");
const oh=renderGuest(opt);assert.match(oh,/data-price="68000"/);assert.doesNotMatch(oh,/"><b>/);
assert.equal(analyze([{id:"a",price:100000,disc:20,cost:40000}],{a:1}).profit,40000);
assert.equal(publicMenu({lang2:"xx",season:"constructor",name2:"n"}).name2+publicMenu({season:"constructor"}).season,"");
const html=renderGuest(evil);assert.doesNotMatch(html,/<script>alert|<img src=x/);
const dir=new URL("../site-dist/diner/menusaz/",import.meta.url),read=p=>fs.readFileSync(new URL(p,dir),"utf8");
const open=JSON.parse(fs.readFileSync(new URL("../content/menusaz-config.json",import.meta.url))).open;
assert.match(read("index.html"),open?/content="index,follow"/:/content="noindex,follow"/);assert.doesNotMatch(read("index.html"),/\{\{/);
assert.match(read("m/demo/index.html"),/برگر کلاسیک/);assert.match(read("m/demo/index.html"),/class="t-diner /);assert.match(read("m/demo/index.html"),/m\/demo\/[0-9a-f]{12}\.webp/);assert.match(read("m/demo/index.html"),/guest\.css\?v=/);for(const s of ["demo","retro"]){assert.match(read(`m/${s}/index.html`),/قیمت‌ها: مرداد ۱۴۰۵/);assert.doesNotMatch(read(`m/${s}/index.html`),/نمایشی/);}assert.match(read("m/demo/index.html"),/noindex,follow/);assert.doesNotMatch(read("m/demo/index.html"),/diner-global-nav/);
assert.doesNotMatch(fs.readFileSync(new URL("../site-dist/sitemap.xml",import.meta.url),"utf8"),/menusaz\/m\//);
assert.match(read("pricing/index.html"),/منوی سودده/);assert.match(read("pricing/index.html"),/۱۲٬۰۰۰٬۰۰۰/);assert.match(read("pricing/index.html"),open?/content="index,follow"/:/content="noindex,follow"/);
for(const k of Object.keys(TEMPLATES)){assert.match(read(`t/${k}/index.html`),new RegExp(`class="t-${k} `));assert.match(read(`t/${k}/index.html`),/noindex,follow/);assert.ok(fs.existsSync(new URL(`sample/t-${k}.webp`,dir)),"Missing template thumbnail: "+k);}
for(const p of ["index.html","pricing/index.html","m/retro/index.html"]){assert.match(read(p),/منوبین/);assert.doesNotMatch(read(p),/منوساز/);}
console.log("Menusaz builder, published menus and profit rules verified");
