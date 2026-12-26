// تعرفهٔ آگهی. برای تغییر قیمت فقط همین جدول را عوض کنید (تومان).
export const AD_RATES=[
  {key:"story",name:"استوری",price:5000000,text:"انتشار یک استوری آماده با لینک یا نشانی صفحهٔ شما. استوری ۲۴ ساعت دیده می‌شود."},
  {key:"post",name:"پست",price:10000000,text:"انتشار یک پست تصویری یا چندصفحه‌ای آماده با متن همراه."},
  {key:"reel",name:"ریلز",price:15000000,text:"انتشار یک ریلز آماده با متن همراه."}
];
// بسته‌ها: جمع قیمت تکی از AD_RATES حساب می‌شود؛ off درصد تخفیف است.
export const AD_PACKS=[
  {key:"start",name:"شروع",items:{post:1,story:1},off:0,text:"برای بار اول و آزمودن واکنش مخاطب."},
  {key:"launch",name:"معرفی",items:{reel:1,story:2},off:10,pick:true,text:"ریلز محصول را معرفی می‌کند و دو استوری در روزهای بعد آن را یادآوری می‌کنند."},
  {key:"month",name:"همکاری یک‌ماهه",items:{reel:2,post:1,story:3},off:20,text:"شش آگهی در یک ماه، برای محصولی که مشتری پیش از خرید چند بار بررسی می‌کند."}
];
export const packPrice=p=>{const full=Object.entries(p.items).reduce((t,[k,n])=>t+n*AD_RATES.find(r=>r.key===k).price,0);return{full,price:full*(100-p.off)/100}};
export function renderAdvertising({add,section,crumbs,link,esc}){
  const contact="https://t.me/nimaafsharnaderi";
  const money=n=>new Intl.NumberFormat("fa-IR").format(n)+" تومان";
  const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
  const contents=p=>Object.entries(p.items).map(([k,n])=>fa(n)+" "+AD_RATES.find(r=>r.key===k).name).join(" + ");
  const packs=AD_PACKS.map(p=>{const {full,price}=packPrice(p);return `<article class="consult-price-card${p.pick?" ad-pick":""}" id="pack-${p.key}"><div class="consult-price-head"><h3>${esc(p.name)}</h3>${p.pick?'<span class="consult-price-chip">پیشنهاد ما برای محصول تازه</span>':""}</div><p class="ad-items">${contents(p)}</p><strong class="consult-amount">${money(price)}</strong><p>${p.off?`جمع قیمت تکی: ${money(full)}؛ ${fa(p.off)}٪ کمتر.`:"برابر جمع قیمت تکی."}</p><p>${esc(p.text)}</p><a class="button ${p.pick?"button-dark":"button-outline"}" href="#ad-order" data-ad="${p.key}">انتخاب این بسته</a></article>`}).join("");
  const options=[...AD_PACKS.map(p=>[p.key,`بستهٔ ${p.name} (${contents(p)})، ${money(packPrice(p).price)}`]),...AD_RATES.map(r=>[r.key,`یک ${r.name}، ${money(r.price)}`]),["nima","ریلز با حضور نیما افشارنادری، توافقی"],["custom","هنوز مطمئن نیستم؛ راهنمایی می‌خواهم"]];
  const pick=(name,label,list)=>`<label for="ad-${name}">${label}</label><select id="ad-${name}" name="${name}">${list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select>`;
  const same=a=>a.map(x=>[x,x]);
  const form=`<form class="ad-form" id="ad-form">
      ${pick("goal","۱. هدف شما از آگهی چیست؟",same(["معرفی یک محصول یا خدمت تازه","آشنا شدن مخاطب با نام ما","گرفتن پیام و سفارش"]))}
      ${pick("choice","۲. کدام گزینه؟",options)}
      <label for="ad-what">۳. چه چیزی را تبلیغ می‌کنید؟</label><input id="ad-what" name="what" maxlength="160" placeholder="مثلاً نرم‌افزار سفارش‌گیری برای کافه">
      ${pick("ready","۴. محتوا آماده است؟",same(["بله، آماده است","نه، ساختش را هم می‌خواهم"]))}
      ${pick("when","۵. چه زمانی؟",same(["همین هفته","تا دو هفتهٔ دیگر","ماه آینده","زمانش باز است"]))}
      <label for="ad-text">پیام آمادهٔ شما</label><textarea id="ad-text" rows="8" readonly></textarea>
      <div class="actions"><button type="button" class="button button-dark" id="ad-send">کپی پیام و باز کردن تلگرام ←</button></div>
      <p class="muted" id="ad-status" role="status">این فرم چیزی ذخیره نمی‌کند. پیام فقط وقتی می‌رسد که خودتان در تلگرام بفرستید.</p>
      <noscript><p>جاوااسکریپت مرورگر خاموش است؛ همین پنج مورد را مستقیم در <a href="${contact}">تلگرام</a> بنویسید.</p></noscript>
    </form>`;
  const faqs=[
    ["آیا ساخت ریلز در قیمت ۱۵ میلیون تومان حساب شده است؟","خیر. این مبلغ برای انتشار ریلزی است که خودتان آماده کرده‌اید. اگر بخواهید نیما افشارنادری در ریلز حضور داشته باشد یا ریلز را ما بسازیم، قیمت توافقی است."],
    ["برای چند آگهی قیمت چطور تعیین می‌شود؟","برای همکاری منظم، قیمت توافقی است و به تعداد آگهی، قالب‌ها و مدت همکاری بستگی دارد. بسته‌های همین صفحه قیمت ثابت دارند؛ برای ترکیب دیگر یا دورهٔ طولانی‌تر توافق می‌کنیم."],
    ["محصول من به رستوران و کافه مربوط نیست؛ می‌توانم آگهی بدهم؟","درخواستتان را بفرستید. قیمت‌ها و بسته‌های این صفحه برای آگهی‌های مرتبط با رستوران، کافه، غذا و مدیریت کسب‌وکار است. برای موضوع‌های دیگر، بعد از بررسی دربارهٔ شیوهٔ همکاری و قیمت توافق می‌کنیم."],
    ["آیا فروش یا تعداد بازدید تضمین می‌شود؟","خیر. بازدید هر محتوا متفاوت است و نتیجهٔ فروش به محصول، قیمت و پیشنهاد شما هم بستگی دارد."],
    ["آیا مشخص می‌شود که محتوا تبلیغ است؟","بله. محتوای تبلیغاتی با عنوان آگهی یا همکاری منتشر می‌شود."]
  ];
  const cards=AD_RATES.map(r=>`<article class="consult-price-card" id="${r.key}"><div class="consult-price-head"><h3>${esc(r.name)}</h3><span class="consult-price-chip">هر بار انتشار</span></div><strong class="consult-amount">${money(r.price)}</strong><p>${esc(r.text)}</p></article>`).join("");
  const body=`<section class="pagehead wrap">${crumbs([["خدمات","services/"],["آگهی و همکاری",null]])}
      <p class="eyebrow">اینستاگرام نیما داینر</p><h1>محصولتان را به صاحبان رستوران و کافه معرفی کنید</h1>
      <p class="lead">موضوع <a href="https://www.instagram.com/nimasdiner/" target="_blank" rel="noopener noreferrer">صفحهٔ نیما داینر</a> مهندسی منو، رستوران‌داری و اقتصاد غذاست و دی ۱۴۰۵ بیش از ۹٬۷۰۰ دنبال‌کننده دارد. اگر تجهیزات، مواد اولیه، نرم‌افزار یا خدمتی برای کسب‌وکار غذا دارید، این صفحه برای شماست.</p>
      <div class="actions"><a class="button button-dark" href="#ad-order">آماده کردن درخواست ←</a><a class="button button-outline" href="#ad-packs">دیدن بسته‌ها ↓</a></div></section>
    <section class="block wrap" id="ad-packs"><p class="eyebrow">بسته‌ها</p><h2>سه راه برای شروع</h2>
      <div class="consult-prices ad-prices">${packs}</div>
      <p class="consult-price-foot">قیمت‌ها برای آگهی‌های مرتبط با رستوران، کافه و کسب‌وکار غذا و محتوایی است که <b>آماده تحویل می‌دهید</b>. برای موضوع‌های دیگر، بعد از بررسی توافق می‌کنیم.</p></section>
    <section class="block wrap" id="ad-prices"><p class="eyebrow">تکی</p><h2>قیمت هر آگهی</h2>
      <div class="consult-prices ad-prices">${cards}</div></section>
    ${section("توافقی","ریلز اختصاصی و همکاری منظم",`<div class="consult-prices">
      <article class="consult-price-card" id="reel-production"><div class="consult-price-head"><h3>ریلز با حضور نیما افشارنادری</h3><span class="consult-price-chip">توافقی</span></div><p>اگر بخواهید نیما افشارنادری خودش در ریلز محصول یا خدمت شما را معرفی کند، یا ساخت ریلز را به ما بسپارید، قیمت بعد از شنیدن موضوع اعلام می‌شود.</p><a class="button button-outline" href="#ad-order" data-ad="nima">درخواست قیمت</a></article>
      <article class="consult-price-card" id="regular"><div class="consult-price-head"><h3>چند آگهی منظم</h3><span class="consult-price-chip">توافقی</span></div><p>برای همکاری بیش از یک ماه، ترکیب استوری، پست و ریلز و قیمت کل را با هم تعیین می‌کنیم.</p><a class="button button-outline" href="#ad-order" data-ad="custom">درخواست گفت‌وگو</a></article></div>`)}
    <section class="block wrap" id="ad-order"><p class="eyebrow">درخواست</p><h2>پنج پاسخ کوتاه، یک پیام آماده</h2>${form}</section>
    ${section("بعد از پیام","از درخواست تا انتشار",`<div class="consult-how-grid"><div><span>۱</span><h3>بررسی</h3><p>موضوع آگهی و تناسبش با مخاطب صفحه را بررسی می‌کنیم.</p></div><div><span>۲</span><h3>توافق</h3><p>متن، زمان انتشار و مبلغ را با هم نهایی می‌کنیم.</p></div><div><span>۳</span><h3>پرداخت</h3><p>پرداخت بعد از توافق و پیش از انتشار انجام می‌شود.</p></div><div><span>۴</span><h3>انتشار</h3><p>آگهی در زمان توافق‌شده و با عنوان تبلیغ منتشر می‌شود.</p></div></div>`)}
    <section class="block wrap" id="ad-faq"><p class="eyebrow">پرسش‌ها</p><h2>پیش از سفارش</h2><div class="consult-faq-list">${faqs.map(([q,a])=>`<details class="consult-faq"><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join("")}</div></section>`;
  add("diner/advertising/","تعرفهٔ آگهی و همکاری",
    "تعرفهٔ آگهی در اینستاگرام نیما داینر: استوری، پست، ریلز و بسته‌های همکاری برای برندهای مرتبط با رستوران، کافه و کسب‌وکار غذا.",body,{
      keywords:"تبلیغ رستوران آگهی اینستاگرام تعرفه استوری پست ریلز همکاری نیما داینر",
      head:`<link rel="stylesheet" href="${link("assets/consultation.css")}"><style>@media(min-width:901px){.ad-prices{grid-template-columns:repeat(3,minmax(0,1fr))}}.consult-price-head h3{margin:0}.ad-pick{border:2px solid #192125}.ad-items{font-weight:700}.consult-price-card>.button{margin-top:auto}.ad-form{display:grid;gap:8px;max-width:680px}.ad-form label{font-weight:700;margin-top:10px}.ad-form select,.ad-form input,.ad-form textarea{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid #8d8778;border-radius:8px;background:#fff;color:#192125}#ad-order,#ad-packs,#ad-prices{scroll-margin-top:110px}</style><script src="${link("assets/advertising.js")}" defer></script>`,
      structured:[{"@context":"https://schema.org","@type":"Service","name":"آگهی در اینستاگرام نیما داینر","serviceType":"Advertising","provider":{"@type":"Organization","name":"نیما داینر","url":"https://nimania.net/diner/"},"url":"https://nimania.net/diner/advertising/"}]
    });
  // نشانی نخست این صفحه؛ برای لینک‌های فرستاده‌شده باقی می‌ماند و به نشانی اصلی می‌رود.
  const target=link("diner/advertising/");
  add("advertising/","نشانی تازهٔ صفحهٔ آگهی","صفحهٔ آگهی و همکاری نیما داینر به نشانی nimania.net/diner/advertising منتقل شده است.",
    `<section class="pagehead wrap"><h1>صفحهٔ آگهی جابه‌جا شده است</h1><p class="lead">اگر خودکار منتقل نشدید، از این لینک بروید.</p><div class="actions"><a class="button button-dark" href="${target}">آگهی و همکاری با نیما داینر ←</a></div></section>`,
    {head:`<meta http-equiv="refresh" content="0;url=${target}">`});
}
