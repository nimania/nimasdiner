// Shared by the browser builder, the site build and the tests. No DOM access here.
export const THEMES={auto:null,yellow:["#ffce25","#1a2023"],red:["#bf3328","#ffffff"],green:["#24573f","#ffffff"],ink:["#1a2023","#ffffff"]};
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const latin=s=>String(s??"").replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
export const num=s=>{const n=Number(latin(s).replace(/[,٬،\s]/g,"").replace("٫","."));return Number.isFinite(n)&&n>0?n:0;};
export const fa=n=>Math.round(n).toLocaleString("en-US").replace(/,/g,"٬").replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
export const slugOK=s=>/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s||"");
export const phone=s=>{let p=latin(s).replace(/\D/g,"");if(p.startsWith("0098"))p=p.slice(4);else if(p.startsWith("98"))p=p.slice(2);p=p.replace(/^0/,"");return /^9\d{9}$/.test(p)?"+98"+p:"";};
export const roundUp=n=>Math.ceil(n/5000)*5000;
// Templates: layout classes plus a skin in guest.css. cover = full-screen welcome page, rail = icon side navigation.
export const TEMPLATES={
  simple:{name:"ساده",fit:"هر کسب‌وکاری",cls:"row"},
  diner:{name:"داینر",fit:"برگر و هات‌داگ",cls:"row"},
  night:{name:"شب",fit:"لانژ و رستوران شیک",cls:"cover rail big"},
  pastel:{name:"پاستل",fit:"بستنی، کیک و کافه",cls:"cover rail big"},
  grid:{name:"شبکه",fit:"فست‌فود با منوی زیاد",cls:"grid"},
  zigzag:{name:"زیگزاگ",fit:"رستوران فرنگی",cls:"cover zig"},
  story:{name:"استوری",fit:"منوی کوتاه با عکس خوب",cls:"cover story"},
  bistro:{name:"بیسترو",fit:"رستوران بدون عکس غذا",cls:"cover text"},
  tile:{name:"کاشی",fit:"رستوران ایرانی",cls:"cover text"},
  chalk:{name:"تخته‌سیاه",fit:"کافه و صبحانه",cls:"text"},
  paper:{name:"روزنامه",fit:"کافهٔ محلی و ساندویچی",cls:"text"},
  air:{name:"خلوت",fit:"قهوهٔ تخصصی",cls:"text"}
};
const SITE=/^\/(?:assets|diner\/menusaz)\/(?:[\w-]+\/)*[\w-]+\.(?:svg|webp|png|jpg)$/;
const ICONS=[
  [/هات.?داگ|سوسیس/,'<rect x="2" y="9" width="20" height="6" rx="3"/><path d="M4 9q0-3 4-3h8q4 0 4 3M4 15q0 3 4 3h8q4 0 4-3M6 12l2-1 2 2 2-2 2 2 2-2 2 1"/>'],
  [/برگر/,'<path d="M4 10q0-6 8-6t8 6zM3 13q2 2 4 0t4 0 4 0 4 0 2 0M4 16h16v1q0 3-3 3H7q-3 0-3-3z"/>'],
  [/پیتزا/,'<path d="M12 21L3 6q9-5 18 0zM5 9q7-4 14 0"/><circle cx="10" cy="11" r="1"/><circle cx="14" cy="13" r="1"/>'],
  [/سیب.?زمینی|پیش.?غذا|استارتر/,'<path d="M6 10l1 11h10l1-11q-6 3-12 0zM8 10V4M11 11V3M14 11V4M17 10V6"/>'],
  [/سالاد|گیاهی/,'<path d="M3 12h18q0 8-9 8t-9-8zM7 12q-2-5 2-7 3 2 2 7M13 12q0-6 5-6 1 3-2 6"/>'],
  [/کباب|گریل|استیک|ویژه/,'<path d="M3 21L21 3M7 13l4 4 3-3-4-4zM12 8l4 4 3-3-4-4z"/>'],
  [/چلو|پلو|خورش|غذای? ایرانی|غذای? اصلی|ناهار|شام/,'<path d="M3 16h18M5 16q0-8 7-8t7 8M12 8V5M4 19h16"/>'],
  [/صبحانه|املت/,'<circle cx="12" cy="12" r="4"/><path d="M12 3c6 0 9 4 9 9s-4 9-9 9-9-3-9-8 3-10 9-10z"/>'],
  [/پاستا/,'<path d="M3 13h18q0 7-9 7t-9-7zM7 13q0-5 3-5t3 5M11 13q0-7 3-7t3 7"/>'],
  [/کیک|دسر|شیرینی|کروسان/,'<path d="M3 11l14-6q4 2 4 6zM3 11v8h18v-8M3 15h18"/>'],
  [/بستنی|ژلاتو|شیک/,'<path d="M7 11l5 11 5-11zM6 11q-1-3 2-4 0-4 4-4t4 4q3 1 2 4z"/>'],
  [/سرد|آبمیوه|موهیتو|لیموناد|نوشابه/,'<path d="M6 7h12l-2 14H8zM12 7l2-5h3M7 12h10"/>'],
  [/قهوه|کافه|گرم|چای|دمنوش|نوشیدنی|اسپرسو/,'<path d="M4 9h13v6q0 5-6 5t-7-5zM17 10h2q2 0 2 2t-4 3M8 3q-1 2 0 3M12 3q-1 2 0 3"/>'],
  [/کودک|کیدز|بچه/,'<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9v1M15 9v1"/>'],
  [/مرغ|سوخاری/,'<path d="M9 15q-4-5 0-9t9 0 0 9-9 0zM9 15l-4 4M5 17l-2 1 2 1 0 2 2-2"/>'],
  [/ماهی|دریایی/,'<path d="M3 12q7-8 14 0-7 8-14 0zM17 12l4-4v8zM7 11v.5"/>'],
  [/ساندویچ/,'<path d="M3 10l9-6 9 6zM3 13h18M4 16h16v3H4z"/>']
];
const svg=(d,c="")=>`<svg${c} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icon=c=>svg((ICONS.find(([k])=>k.test(c))||[0,'<path d="M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 3q-4 3-4 9h4zM17 3v18"/>'])[1]);
const PHONE='<path d="M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 2-2 2Q3 20 3 5q0-2 2-2z"/>',PIN='<path d="M12 22q-7-8-7-12a7 7 0 0 1 14 0q0 4-7 12z"/><circle cx="12" cy="10" r="2.5"/>',CAM='<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.1"/>';
export const insta=s=>{const h=String(s??"").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//,"").replace(/^@/,"").replace(/[/?].*$/,"");return /^[\w.]{1,30}$/.test(h)?h:"";};
export const webURL=s=>{try{const u=new URL(String(s??"").trim());return u.protocol==="https:"?u.href.slice(0,400):"";}catch{return "";}};
export const tel=s=>{const p=latin(s).replace(/[^\d+]/g,"");return /^\+?\d{4,14}$/.test(p)?p:"";};
const IMG=/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/;

// Whitelist only: costs, sales and unknown fields never reach the published file.
export function publicMenu(m){
  const pic=s=>SITE.test(s||"")||IMG.test(s||"")?s:"";
  const t=(s,n)=>String(s??"").trim().slice(0,n);
  return {v:1,active:m.active!==false,slug:t(m.slug,40),name:t(m.name,60),tagline:t(m.tagline,120),address:t(m.address,160),note:t(m.note,200),
    sms:phone(m.sms),whatsapp:phone(m.whatsapp),tpl:Object.hasOwn(TEMPLATES,m.tpl)?m.tpl:"simple",welcome:t(m.welcome,240),call:tel(m.call),instagram:insta(m.instagram),map:webURL(m.map),logo:pic(m.logo),hero:pic(m.hero),theme:Object.hasOwn(THEMES,m.theme)?m.theme:"auto",tables:Math.min(200,Math.floor(num(m.tables))),
    items:(m.items||[]).slice(0,300).filter(i=>t(i.name,1)&&num(i.price)).map(i=>({name:t(i.name,80),cat:t(i.cat,40)||"منو",price:Math.round(num(i.price)),desc:t(i.desc,240),off:!!i.off,star:!!i.star,img:pic(i.img)}))};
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

export function renderGuest(m,{base="/diner/menusaz/",url=`https://nimania.net/diner/menusaz/m/${m.slug}/`,v=""}={}){
  const T=TEMPLATES[m.tpl]||TEMPLATES.simple,th=THEMES[m.theme],has=c=>T.cls.split(" ").includes(c);
  const head=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>منوی ${esc(m.name)}</title><meta name="description" content="منوی ${esc(m.name)}"><link rel="canonical" href="${esc(url)}"><link rel="stylesheet" href="${base}guest.css${v}"></head><body class="t-${m.tpl} ${T.cls.split(" ").map(c=>"l-"+c).join(" ")}${m.hero?" has-hero":""}"${th?` style="--bg:${th[0]};--fg:${th[1]}"`:""}`;
  const title=`<h1>${m.logo?`<img class="logo" src="${esc(m.logo)}" alt="${esc(m.name)}">`:esc(m.name)}</h1>`;
  if(m.active===false)return head+`><header class="top">${title}</header><main><p class="empty">این منو در حال حاضر فعال نیست. لطفاً منو را از کارکنان بخواهید.</p></main></body></html>`;
  const cats=[...new Set(m.items.map(i=>i.cat))],call=m.call||m.sms;
  const links=[call&&`<a href="tel:${esc(call)}" aria-label="تماس">${svg(PHONE)}</a>`,m.map&&`<a href="${esc(m.map)}" target="_blank" rel="noopener" aria-label="مسیر روی نقشه">${svg(PIN)}</a>`,m.instagram&&`<a href="https://www.instagram.com/${esc(m.instagram)}/" target="_blank" rel="noopener" aria-label="اینستاگرام">${svg(CAM)}</a>`].filter(Boolean).join("");
  const hero=m.hero?`<img class="hero" src="${esc(m.hero)}" alt="" width="1000" height="750">`:"",intro=`${m.tagline?`<p class="tag">${esc(m.tagline)}</p>`:""}${m.welcome?`<p class="welcome">${esc(m.welcome)}</p>`:""}<p id="tableTag" hidden></p>`,contact=links?`<p class="links">${links}</p>`:"";
  const top=has("cover")?`<header class="cover">${hero}<div class="in">${title}${intro}<a class="go" href="#menu">دیدن منو</a>${contact}</div></header>`:`<header class="top">${hero}${title}${intro}${contact}</header>`;
  const dish=(i,k)=>`<article class="dish${i.off?" off":""}">${i.img?`<img src="${esc(i.img)}" alt="${esc(i.name)}" loading="lazy" width="560" height="560">`:`<span class="ph">${icon(i.cat)}</span>`}<div class="txt"><h3>${esc(i.name)}${i.star?' <span class="star">پیشنهاد ما</span>':""}</h3>${i.desc?`<p>${esc(i.desc)}</p>`:""}<div class="row"><strong>${fa(i.price)} <small>تومان</small></strong>${i.off?"<span>ناموجود</span>":`<span class="qty" data-i="${k}" data-name="${esc(i.name)}" data-price="${i.price}"><button type="button" data-d="1" aria-label="افزودن ${esc(i.name)}">افزودن</button></span>`}</div></div></article>`;
  const list=m.items.map((i,k)=>({i,k}));
  return head+` data-name="${esc(m.name)}" data-sms="${esc(m.sms)}" data-wa="${esc(m.whatsapp)}" data-tables="${m.tables}">${top}<div class="body" id="menu"><nav class="cats" aria-label="دسته‌های منو">${cats.map((c,n)=>`<a href="#c${n}">${icon(c)}<span>${esc(c)}</span></a>`).join("")}</nav><main>${cats.map((c,n)=>`<section id="c${n}"><h2><span>${esc(c)}</span></h2>${list.filter(x=>x.i.cat===c).sort((a,b)=>b.i.star-a.i.star).map(x=>dish(x.i,x.k)).join("")}</section>`).join("")}${m.items.length?"":'<p class="empty">هنوز آیتمی در منو نیست.</p>'}</main></div><footer>${m.note?`<p>${esc(m.note)}</p>`:""}${m.address?`<p>${esc(m.address)}</p>`:""}<p><a href="https://nimania.net/diner/menusaz/" target="_top">ساخته‌شده با منوساز نیما داینر</a></p></footer><button type="button" id="bar" hidden></button><dialog id="order" aria-labelledby="orderTitle"><h2 id="orderTitle">سفارش شما</h2><div id="lines"></div><label id="tableField">شمارهٔ میز<input id="table" inputmode="numeric" maxlength="4"></label><label>توضیح برای آشپزخانه<input id="note" maxlength="140"></label><p id="hint"></p><div id="send"></div><button type="button" id="close" class="plain">برگشت به منو</button></dialog><script defer src="${base}guest.js${v}"></script></body></html>`;
}
