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
export const LANGS={en:"English",ar:"العربية",tr:"Türkçe"};
export const SEASONS={yalda:"یلدایتان مبارک",nowruz:"نوروزتان پیروز",ramadan:"رمضان مبارک",winter:"زمستان گرمی داشته باشید"};
export const domain=s=>{const d=latin(s).trim().toLowerCase().replace(/^https?:\/\//,"").replace(/^www\./,"").replace(/\/.*$/,"");return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d)?d:"";};
// "large = 550000" per line, or an already parsed list.
export const options=(x,max)=>(Array.isArray(x)?x:String(x??"").split("\n").map(l=>{const k=l.split(/[=:：]/);return {name:k[0],price:k[1]};})).map(o=>({name:String(o?.name??"").trim().slice(0,40),price:Math.round(num(o?.price))})).filter(o=>o.name).slice(0,max);
export const after=(price,disc)=>disc?Math.round(num(price)*(1-disc/100)/1000)*1000:Math.round(num(price));
const pct=s=>Math.min(90,Math.floor(num(s)));
const IMG=/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/;

// Whitelist only: costs, sales and unknown fields never reach the published file.
export function publicMenu(m){
  const pic=s=>SITE.test(s||"")||IMG.test(s||"")?s:"";
  const t=(s,n)=>String(s??"").trim().slice(0,n);
  const lang=Object.hasOwn(LANGS,m.lang2)?m.lang2:"",second=(s,n)=>lang?t(s,n):"";
  return {v:1,active:m.active!==false,slug:t(m.slug,40),name:t(m.name,60),tagline:t(m.tagline,120),address:t(m.address,160),note:t(m.note,200),
    sms:phone(m.sms),whatsapp:phone(m.whatsapp),tpl:Object.hasOwn(TEMPLATES,m.tpl)?m.tpl:"simple",welcome:t(m.welcome,240),lang2:lang,name2:second(m.name2,60),tagline2:second(m.tagline2,120),welcome2:second(m.welcome2,240),cats2:lang?Object.fromEntries(Object.entries(m.cats2||{}).slice(0,60).map(([k,x])=>[t(k,40),t(x,40)]).filter(([k,x])=>k&&x&&k!=="__proto__")):{},season:Object.hasOwn(SEASONS,m.season)?m.season:"",motion:!!m.motion,takeaway:!!m.takeaway,reserve:!!m.reserve,survey:!!m.survey,domain:domain(m.domain),call:tel(m.call),instagram:insta(m.instagram),map:webURL(m.map),logo:pic(m.logo),hero:pic(m.hero),theme:Object.hasOwn(THEMES,m.theme)?m.theme:"auto",tables:Math.min(200,Math.floor(num(m.tables))),
    items:(m.items||[]).slice(0,300).filter(i=>t(i.name,1)&&num(i.price)).map(i=>({name:t(i.name,80),cat:t(i.cat,40)||"منو",price:Math.round(num(i.price)),desc:t(i.desc,240),name2:second(i.name2,80),desc2:second(i.desc2,240),disc:pct(i.disc),sizes:options(i.sizes,8).filter(o=>o.price),adds:options(i.adds,15),off:!!i.off,star:!!i.star,img:pic(i.img)}))};
}

export function analyze(items,sold,target=35,rise=0){
  const rows=items.filter(i=>num(i.price)&&num(i.cost)).map(i=>{const price=after(i.price,pct(i.disc)),cost=num(i.cost)*(1+rise/100),n=num(sold?.[i.id]);
    return {id:i.id,name:i.name,price,cost,sold:n,margin:price-cost,food:cost/price*100,over:cost/price*100>target,fix:roundUp(cost/(target/100)/(1-pct(i.disc)/100))};});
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

const ART={
  yalda:'<path fill="#d8343f" d="M4 20a28 28 0 0 0 56 0z"/><path fill="#fff" d="M4 20a28 28 0 0 0 56 0h-4a24 24 0 0 1-48 0z"/><path fill="#3f8f4f" d="M1 20a31 31 0 0 0 62 0h-3a28 28 0 0 1-56 0z"/><path fill="#2b1a1c" d="M20 27l3 6-5-2zM32 30l2 7-4-1zM44 27l1 6-5 0z"/>',
  nowruz:'<g fill="#f7a8c0"><circle cx="32" cy="16" r="10"/><circle cx="47" cy="27" r="10"/><circle cx="41" cy="45" r="10"/><circle cx="23" cy="45" r="10"/><circle cx="17" cy="27" r="10"/></g><circle cx="32" cy="32" r="8" fill="#f4b92f"/>',
  ramadan:'<path fill="#e6c05a" d="M44 8a26 26 0 1 0 12 38A22 22 0 0 1 44 8z"/><path fill="#e6c05a" d="M50 18l2 6 6 0-5 4 2 6-5-4-5 4 2-6-5-4 6 0z"/>',
  winter:'<g stroke="#cfe6f5" stroke-width="4" stroke-linecap="round"><path d="M32 6v52M9.500 19l45 26M9.500 45l45-26M24 10l8 8 8-8M24 54l8-8 8 8"/></g>'
};
const season=s=>s?`<div class="season" aria-hidden="true">${Array.from({length:7},()=>`<svg viewBox="0 0 64 64" fill="none">${ART[s]}</svg>`).join("")}</div>`:"";
export function renderGuest(m,{base="/diner/menusaz/",url=`https://nimania.net/diner/menusaz/m/${m.slug}/`,v=""}={}){
  const T=TEMPLATES[m.tpl]||TEMPLATES.simple,th=THEMES[m.theme],has=c=>T.cls.split(" ").includes(c);
  const head=`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>منوی ${esc(m.name)}</title><meta name="description" content="منوی ${esc(m.name)}"><link rel="canonical" href="${esc(url)}"><link rel="stylesheet" href="${base}guest.css${v}"></head><body class="t-${m.tpl} ${T.cls.split(" ").map(c=>"l-"+c).join(" ")}${m.hero?" has-hero":""}"${th?` style="--bg:${th[0]};--fg:${th[1]}"`:""}`;
  const l2=x=>x?` data-l2="${esc(x)}"`:"",s=(k,x)=>`<span data-s="${k}">${x}</span>`;
  const title=`<h1>${m.logo?`<img class="logo" src="${esc(m.logo)}" alt="${esc(m.name)}">`:`<span${l2(m.name2)}>${esc(m.name)}</span>`}</h1>`;
  if(m.active===false)return head+`><header class="top">${title}</header><main><p class="empty">این منو در حال حاضر فعال نیست. لطفاً منو را از کارکنان بخواهید.</p></main></body></html>`;
  const cats=[...new Set(m.items.map(i=>i.cat))],call=m.call||m.sms;
  const links=[call&&`<a href="tel:${esc(call)}" aria-label="تماس">${svg(PHONE)}</a>`,m.map&&`<a href="${esc(m.map)}" target="_blank" rel="noopener" aria-label="مسیر روی نقشه">${svg(PIN)}</a>`,m.instagram&&`<a href="https://www.instagram.com/${esc(m.instagram)}/" target="_blank" rel="noopener" aria-label="اینستاگرام">${svg(CAM)}</a>`].filter(Boolean).join("");
  const hero=m.hero?`<img class="hero" src="${esc(m.hero)}" alt="" width="1000" height="750">`:"",intro=`${m.tagline?`<p class="tag"${l2(m.tagline2)}>${esc(m.tagline)}</p>`:""}${m.welcome?`<p class="welcome"${l2(m.welcome2)}>${esc(m.welcome)}</p>`:""}<p id="tableTag" hidden></p>`,contact=(links?`<p class="links">${links}</p>`:"")+(m.reserve?`<p class="acts"><button type="button" data-open="reserve">${s("reserve","رزرو میز")}</button></p>`:"");
  const deco=season(m.season),wish=m.season?`<p class="wish">${esc(SEASONS[m.season])}</p>`:"",lang=m.lang2?`<button type="button" id="lang" lang="${m.lang2}" data-lang="${m.lang2}">${LANGS[m.lang2]}</button>`:"";
  const top=has("cover")?`<header class="cover">${hero}${deco}${lang}<div class="in">${wish}${title}${intro}<a class="go" href="#menu">${s("see","دیدن منو")}</a>${contact}</div></header>`:`<header class="top">${hero}${deco}${lang}${wish}${title}${intro}${contact}</header>`;
  const money=n=>`<span data-p="${n}">${fa(n)}</span>`,unit=`<small data-s="unit">تومان</small>`;
  const dish=(i,k)=>{const base=i.sizes?.length?Math.min(...i.sizes.map(x=>x.price)):i.price,now=after(base,i.disc),opt=!!(i.sizes?.length||i.adds?.length);
    const data=opt?` data-opt="${esc(JSON.stringify({sizes:(i.sizes||[]).map(x=>({name:x.name,price:after(x.price,i.disc)})),adds:i.adds||[]}))}"`:"";
    return `<article class="dish${i.off?" off":""}">${i.img?`<img src="${esc(i.img)}" alt="${esc(i.name)}" loading="lazy" width="560" height="560">`:`<span class="ph">${icon(i.cat)}</span>`}<div class="txt"><h3><span${l2(i.name2)}>${esc(i.name)}</span>${i.star?` <span class="star" data-s="star">پیشنهاد ما</span>`:""}${i.disc?` <span class="star disc"><span data-pct="${i.disc}">${fa(i.disc)}٪</span> <span data-s="offer">تخفیف</span></span>`:""}</h3>${i.desc||i.desc2?`<p${l2(i.desc2)}>${esc(i.desc)}</p>`:""}<div class="row"><strong>${i.sizes?.length>1?`<small data-s="from">از</small> `:""}${i.disc?`<s>${money(base)}</s> `:""}${money(now)} ${unit}</strong>${i.off?s("out","ناموجود"):`<span class="qty" data-i="${k}" data-name="${esc(i.name)}"${l2(i.name2)} data-price="${now}"${data}><button type="button" data-d="1">${opt?"انتخاب":"افزودن"}</button></span>`}</div></div></article>`;};
  const list=m.items.map((i,k)=>({i,k}));
  return head+` data-name="${esc(m.name)}" data-sms="${esc(m.sms)}" data-wa="${esc(m.whatsapp)}" data-tables="${m.tables}"${m.takeaway?" data-takeaway":""}${m.motion?" data-motion":""}>${top}<div class="body" id="menu"><nav class="cats" aria-label="دسته‌های منو">${cats.map((c,n)=>`<a href="#c${n}">${icon(c)}<span${l2(m.cats2?.[c])}>${esc(c)}</span></a>`).join("")}</nav><main>${cats.map((c,n)=>`<section id="c${n}"><h2><span${l2(m.cats2?.[c])}>${esc(c)}</span></h2>${list.filter(x=>x.i.cat===c).sort((a,b)=>b.i.star-a.i.star).map(x=>dish(x.i,x.k)).join("")}</section>`).join("")}${m.items.length?"":'<p class="empty">هنوز آیتمی در منو نیست.</p>'}</main></div><footer>${m.survey?`<p class="acts"><button type="button" data-open="survey">${s("survey","نظر شما دربارهٔ امروز")}</button></p>`:""}${m.note?`<p>${esc(m.note)}</p>`:""}${m.address?`<p>${esc(m.address)}</p>`:""}<p><a href="https://nimania.net/diner/menusaz/" target="_top">ساخته‌شده با منوبین نیما داینر</a></p></footer><button type="button" id="bar" hidden></button>
<dialog id="pick" aria-labelledby="pickTitle"><h2 id="pickTitle"></h2><div id="pickBody"></div><button type="button" class="main" id="pickAdd"></button><button type="button" class="plain" data-close data-s="back">برگشت به منو</button></dialog>
<dialog id="order" aria-labelledby="orderTitle"><h2 id="orderTitle" data-s="order">سفارش شما</h2><div id="lines"></div>${m.takeaway?`<fieldset class="seg" id="kind"><legend data-s="kind">نوع سفارش</legend><label><input type="radio" name="kind" value="in" checked><span data-s="in">داخل رستوران</span></label><label><input type="radio" name="kind" value="out"><span data-s="takeaway">بیرون‌بر</span></label></fieldset>`:""}<label id="tableField">${s("table","شمارهٔ میز")}<input id="table" inputmode="numeric" maxlength="4"></label><div id="outField" hidden><label>${s("yourname","نام شما")}<input id="who" maxlength="40" autocomplete="name"></label><label>${s("when","ساعت تحویل")}<input id="when" type="time"></label></div><label>${s("note","توضیح برای آشپزخانه")}<input id="note" maxlength="140"></label><p class="hint" id="hint"></p><div class="send" id="send"></div><button type="button" class="plain" data-close data-s="back">برگشت به منو</button></dialog>
${m.reserve?`<dialog id="reserve" aria-labelledby="resTitle"><h2 id="resTitle" data-s="reserve">رزرو میز</h2><label>${s("yourname","نام شما")}<input id="rName" maxlength="40" autocomplete="name"></label><label>${s("phone","شمارهٔ تماس")}<input id="rPhone" inputmode="tel" maxlength="15" autocomplete="tel"></label><label>${s("day","روز")}<select id="rDay"></select></label><label>${s("hour","ساعت")}<input id="rTime" type="time" value="20:00"></label><label>${s("people","تعداد نفرات")}<input id="rPeople" inputmode="numeric" maxlength="3" value="۲"></label><label>${s("wish","درخواست خاص")}<input id="rNote" maxlength="140"></label><p class="hint" id="rHint"></p><div class="send" id="rSend"></div><button type="button" class="plain" data-close data-s="back">برگشت به منو</button></dialog>`:""}
${m.survey?`<dialog id="survey" aria-labelledby="surTitle"><h2 id="surTitle" data-s="survey">نظر شما دربارهٔ امروز</h2>${[["food","غذا"],["service","برخورد و سرویس"],["place","فضا و تمیزی"]].map(([k,x])=>`<fieldset class="rate" data-rate="${x}"><legend data-s="${k}">${x}</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="${k}" value="${n}"><span>${fa(n)}</span></label>`).join("")}</fieldset>`).join("")}<p class="hint" data-s="scale">۱ یعنی بد و ۵ یعنی عالی.</p><label>${s("comment","چه چیزی را بهتر کنیم؟")}<input id="sNote" maxlength="200"></label><p class="hint" id="sHint"></p><div class="send" id="sSend"></div><button type="button" class="plain" data-close data-s="back">برگشت به منو</button></dialog>`:""}
<script defer src="${base}guest.js${v}"></script></body></html>`;
}
