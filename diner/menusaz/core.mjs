// Shared by the browser builder, the site build and the tests. No DOM access here.
export const THEMES={yellow:["#ffce25","#1a2023"],red:["#bf3328","#ffffff"],green:["#24573f","#ffffff"],ink:["#1a2023","#ffffff"]};
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const latin=s=>String(s??"").replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
export const num=s=>{const n=Number(latin(s).replace(/[,٬،\s]/g,"").replace("٫","."));return Number.isFinite(n)&&n>0?n:0;};
export const fa=n=>Math.round(n).toLocaleString("en-US").replace(/,/g,"٬").replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
export const slugOK=s=>/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s||"");
export const phone=s=>{let p=latin(s).replace(/\D/g,"");if(p.startsWith("0098"))p=p.slice(4);else if(p.startsWith("98"))p=p.slice(2);p=p.replace(/^0/,"");return /^9\d{9}$/.test(p)?"+98"+p:"";};
export const roundUp=n=>Math.ceil(n/5000)*5000;
// Brand skins are added by us in content/menusaz/, never by the public builder; only site-hosted files are accepted.
const LOOKS=["diner"],SITE=/^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:svg|webp|png|jpg)$/;
const IMG=/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/;

// Whitelist only: costs, sales and unknown fields never reach the published file.
export function publicMenu(m){
  const t=(s,n)=>String(s??"").trim().slice(0,n);
  return {v:1,active:m.active!==false,slug:t(m.slug,40),name:t(m.name,60),tagline:t(m.tagline,120),address:t(m.address,160),note:t(m.note,200),
    sms:phone(m.sms),whatsapp:phone(m.whatsapp),look:LOOKS.includes(m.look)?m.look:"",logo:SITE.test(m.logo||"")?m.logo:"",hero:SITE.test(m.hero||"")?m.hero:"",theme:Object.hasOwn(THEMES,m.theme)?m.theme:"yellow",tables:Math.min(200,Math.floor(num(m.tables))),
    items:(m.items||[]).slice(0,300).filter(i=>t(i.name,1)&&num(i.price)).map(i=>({name:t(i.name,80),cat:t(i.cat,40)||"منو",price:Math.round(num(i.price)),desc:t(i.desc,240),off:!!i.off,star:!!i.star,img:IMG.test(i.img||"")?i.img:""}))};
}

export function analyze(items,sold,target=35,rise=0){
  const rows=items.filter(i=>num(i.price)&&num(i.cost)).map(i=>{const price=num(i.price),cost=num(i.cost)*(1+rise/100),n=num(sold?.[i.id]);
    return {id:i.id,name:i.name,price,cost,sold:n,margin:price-cost,food:cost/price*100,over:cost/price*100>target,fix:roundUp(cost/(target/100))};});
  const total=rows.reduce((a,r)=>a+r.sold,0),profit=rows.reduce((a,r)=>a+r.sold*r.margin,0);
  if(total){const avg=profit/total,line=total/rows.length*.7;
    for(const r of rows){const p=r.sold>=line,g=r.margin>=avg;r.kind=p&&g?"ستاره":p?"اسب کاری":g?"معما":"کم‌بازده";}}
  return {rows,total,profit};
}

export function actions(a,target=35){
  const out=[],used=new Set(),add=(r,type,title,why)=>{if(r&&!used.has(r.id)){used.add(r.id);out.push({id:r.id,type,title,why});}};
  const top=(f,k)=>a.rows.filter(r=>!used.has(r.id)&&f(r)).sort((x,y)=>k(y)-k(x))[0];
  let r=top(r=>r.over,r=>(r.fix-r.price)*Math.max(1,r.sold));
  if(r)add(r,"price",`هزینهٔ مواد «${r.name}» را اصلاح کنید`,`بهای مواد ${fa(r.food)}٪ قیمت است و از هدف ${fa(target)}٪ بالاتر رفته. قیمتی که به هدف می‌رسد حدود ${fa(r.fix)} تومان است؛ راه دیگر، اصلاح رسپی یا وزن است.`);
  if(a.total){
    r=top(r=>r.kind==="معما",r=>r.margin);
    if(r)add(r,"star",`«${r.name}» را بیشتر نشان دهید`,`از هر فروش ${fa(r.margin)} تومان می‌ماند، ولی کم سفارش می‌گیرد. یک هفته آن را پیشنهاد ویژه کنید و فروشش را بسنجید.`);
    r=top(r=>r.kind==="اسب کاری",r=>r.sold);
    if(r)add(r,"cost",`سود هر فروش «${r.name}» را بالا ببرید`,`پرفروش است، اما فقط ${fa(r.margin)} تومان می‌ماند. وزن، مخلفات یا تأمین‌کننده را بازبینی کنید.`);
    r=top(r=>r.kind==="کم‌بازده",r=>-r.sold*r.margin);
    if(r)add(r,"off",`ماندن «${r.name}» در منو را بررسی کنید`,`هم کم‌فروش است و هم سود کمی دارد. اگر دلیل خاصی برای ماندنش نیست، موقتاً ناموجودش کنید.`);
  }
  return out.slice(0,3);
}

export function renderGuest(raw,{base="/diner/menusaz/",images=null,v=""}={}){
  const m=raw,[bg,fg]=THEMES[m.theme]||THEMES.yellow,url=`https://nimania.net/diner/menusaz/m/${m.slug}/`;
  const head=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>منوی ${esc(m.name)}</title><meta name="description" content="منوی ${esc(m.name)}"><link rel="canonical" href="${esc(url)}"><link rel="stylesheet" href="${base}guest.css${v}"><style>:root{--bg:${bg};--fg:${fg}}</style></head>`;
  if(m.active===false)return head+`<body><header class="top"><h1>${esc(m.name)}</h1></header><main><p class="empty">این منو در حال حاضر فعال نیست. لطفاً منو را از کارکنان بخواهید.</p></main></body></html>`;
  const cats=[...new Set(m.items.map(i=>i.cat))];
  const dish=(i,k)=>{const src=images?images[k]:i.img;return `<article class="dish${i.off?" off":""}">${src?`<img src="${esc(src)}" alt="${esc(i.name)}" loading="lazy" width="96" height="96">`:""}<div class="txt"><h3>${esc(i.name)}${i.star?' <span class="star">پیشنهاد ما</span>':""}</h3>${i.desc?`<p>${esc(i.desc)}</p>`:""}<div class="row"><strong>${fa(i.price)} <small>تومان</small></strong>${i.off?"<span>ناموجود</span>":`<span class="qty" data-i="${k}" data-name="${esc(i.name)}" data-price="${i.price}"><button type="button" data-d="1" aria-label="افزودن ${esc(i.name)}">افزودن</button></span>`}</div></div></article>`;};
  const list=m.items.map((i,k)=>({i,k}));
  return head+`<body${m.look?` class="${esc(m.look)}"`:""} data-name="${esc(m.name)}" data-sms="${esc(m.sms)}" data-wa="${esc(m.whatsapp)}" data-tables="${m.tables}"><header class="top">${m.hero?`<img class="hero" src="${esc(m.hero)}" alt="" width="1000" height="750">`:""}<h1>${m.logo?`<img class="logo" src="${esc(m.logo)}" alt="${esc(m.name)}">`:esc(m.name)}</h1>${m.tagline?`<p>${esc(m.tagline)}</p>`:""}<p id="tableTag" hidden></p></header><nav class="cats" aria-label="دسته‌های منو">${cats.map((c,n)=>`<a href="#c${n}">${esc(c)}</a>`).join("")}</nav><main>${cats.map((c,n)=>`<section id="c${n}"><h2>${esc(c)}</h2>${list.filter(x=>x.i.cat===c).sort((a,b)=>b.i.star-a.i.star).map(x=>dish(x.i,x.k)).join("")}</section>`).join("")}${m.items.length?"":'<p class="empty">هنوز آیتمی در منو نیست.</p>'}</main><footer>${m.note?`<p>${esc(m.note)}</p>`:""}${m.address?`<p>${esc(m.address)}</p>`:""}<p><a href="https://nimania.net/diner/menusaz/" target="_blank" rel="noopener">ساخته‌شده با منوساز نیما داینر</a></p></footer><button type="button" id="bar" hidden></button><dialog id="order" aria-labelledby="orderTitle"><h2 id="orderTitle">سفارش شما</h2><div id="lines"></div><label id="tableField">شمارهٔ میز<input id="table" inputmode="numeric" maxlength="4"></label><label>توضیح برای آشپزخانه<input id="note" maxlength="140"></label><p id="hint"></p><div id="send"></div><button type="button" id="close" class="plain">برگشت به منو</button></dialog><script defer src="${base}guest.js${v}"></script></body></html>`;
}
