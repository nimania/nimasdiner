(() => {
  "use strict";
  const $=id=>document.getElementById(id),$$=s=>[...document.querySelectorAll(s)],b=document.body.dataset,root=document.documentElement,cart=new Map();
  const fa=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"٬").replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
  const digits=s=>s.replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const lat=s=>digits(s).replace(/\D/g,"").slice(0,4);
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
  // Interface words. Messages sent to the restaurant always stay in Persian.
  const FA={add:"افزودن",choose:"انتخاب",more:"یکی بیشتر از",less:"یکی کمتر از",view:"دیدن سفارش",sum:"جمع",tableTag:"میز",size:"اندازه",extra:"افزودنی",free:"رایگان",addTo:"افزودن به سفارش",needTable:"شمارهٔ میز را بنویسید تا سفارش آماده شود.",needName:"نام و ساعت تحویل را بنویسید تا سفارش آماده شود.",viaApp:"سفارش وقتی به رستوران می‌رسد که پیام آماده را در برنامهٔ پیام‌رسان بفرستید. شمارهٔ شما برای رستوران نمایش داده می‌شود.",viaStaff:"سفارش را به گارسون نشان دهید تا ثبت شود.",sms:"فرستادن با پیامک",wa:"فرستادن با واتساپ",show:"نشان دادن به گارسون",showing:"این صفحه را به گارسون نشان دهید.",needRes:"نام، شماره، روز، ساعت و تعداد نفرات را کامل کنید.",resHint:"این درخواست رزرو است. میز وقتی قطعی می‌شود که رستوران جواب بدهد.",needRate:"دست‌کم به یک مورد امتیاز بدهید.",surHint:"نظر شما با پیام برای رستوران فرستاده می‌شود و شماره‌تان دیده می‌شود.",noPhone:"رستوران هنوز شمارهٔ دریافت پیام ثبت نکرده است. لطفاً به کارکنان بگویید."};
  const X={
    en:{unit:"Toman",see:"See the menu",star:"Our pick",offer:"off",from:"From",out:"Sold out",reserve:"Book a table",survey:"How was it today?",order:"Your order",kind:"Order type",in:"Eat in",takeaway:"Takeaway",table:"Table number",yourname:"Your name",when:"Pickup time",note:"Note for the kitchen",back:"Back to menu",phone:"Phone number",day:"Day",hour:"Time",people:"Guests",wish:"Special request",food:"Food",service:"Service",place:"Place and cleanliness",scale:"1 is poor, 5 is excellent.",comment:"What should we improve?",add:"Add",choose:"Choose",more:"One more",less:"One less",view:"View order",sum:"Total",tableTag:"Table",size:"Size",extra:"Extras",free:"free",addTo:"Add to order",needTable:"Enter your table number to prepare the order.",needName:"Enter your name and pickup time to prepare the order.",viaApp:"The restaurant gets your order only after you send the prepared message. It will see your phone number.",viaStaff:"Show the order to a waiter to place it.",sms:"Send by SMS",wa:"Send by WhatsApp",show:"Show to a waiter",showing:"Show this screen to a waiter.",needRes:"Fill in name, phone, day, time and guests.",resHint:"This is a request. Your table is booked once the restaurant replies.",needRate:"Rate at least one item.",surHint:"Your feedback is sent as a message and the restaurant will see your number.",noPhone:"The restaurant has no number for messages yet. Please tell the staff."},
    ar:{unit:"تومان",see:"عرض القائمة",star:"اختيارنا",offer:"خصم",from:"من",out:"غير متوفر",reserve:"حجز طاولة",survey:"كيف كانت تجربتك؟",order:"طلبك",kind:"نوع الطلب",in:"داخل المطعم",takeaway:"سفري",table:"رقم الطاولة",yourname:"الاسم",when:"وقت الاستلام",note:"ملاحظة للمطبخ",back:"العودة إلى القائمة",phone:"رقم الهاتف",day:"اليوم",hour:"الساعة",people:"عدد الأشخاص",wish:"طلب خاص",food:"الطعام",service:"الخدمة",place:"المكان والنظافة",scale:"١ سيئ و٥ ممتاز.",comment:"ماذا نحسّن؟",add:"إضافة",choose:"اختيار",more:"زيادة",less:"إنقاص",view:"عرض الطلب",sum:"المجموع",tableTag:"طاولة",size:"الحجم",extra:"إضافات",free:"مجاني",addTo:"أضف إلى الطلب",needTable:"اكتب رقم الطاولة لتجهيز الطلب.",needName:"اكتب الاسم ووقت الاستلام.",viaApp:"يصل طلبك إلى المطعم بعد إرسال الرسالة الجاهزة، وسيظهر رقم هاتفك.",viaStaff:"اعرض الطلب على النادل لتسجيله.",sms:"إرسال برسالة نصية",wa:"إرسال عبر واتساب",show:"عرض على النادل",showing:"اعرض هذه الشاشة على النادل.",needRes:"أكمل الاسم والهاتف واليوم والساعة وعدد الأشخاص.",resHint:"هذا طلب حجز، ويتأكد بعد رد المطعم.",needRate:"قيّم عنصرًا واحدًا على الأقل.",surHint:"يُرسل رأيك كرسالة ويظهر رقمك للمطعم.",noPhone:"لا يوجد رقم للرسائل بعد. أخبر الموظفين من فضلك."},
    tr:{unit:"Tümen",see:"Menüyü gör",star:"Önerimiz",offer:"indirim",from:"En az",out:"Tükendi",reserve:"Masa ayırt",survey:"Bugün nasıldı?",order:"Siparişiniz",kind:"Sipariş türü",in:"Restoranda",takeaway:"Paket",table:"Masa numarası",yourname:"Adınız",when:"Teslim saati",note:"Mutfağa not",back:"Menüye dön",phone:"Telefon",day:"Gün",hour:"Saat",people:"Kişi sayısı",wish:"Özel istek",food:"Yemek",service:"Servis",place:"Mekân ve temizlik",scale:"1 kötü, 5 mükemmel.",comment:"Neyi iyileştirelim?",add:"Ekle",choose:"Seç",more:"Bir artır",less:"Bir azalt",view:"Siparişi gör",sum:"Toplam",tableTag:"Masa",size:"Boy",extra:"Ekstralar",free:"ücretsiz",addTo:"Siparişe ekle",needTable:"Siparişi hazırlamak için masa numarasını yazın.",needName:"Adınızı ve teslim saatini yazın.",viaApp:"Siparişiniz, hazır mesajı gönderdiğinizde restorana ulaşır. Numaranız görünür.",viaStaff:"Siparişi garsona gösterin.",sms:"SMS ile gönder",wa:"WhatsApp ile gönder",show:"Garsona göster",showing:"Bu ekranı garsona gösterin.",needRes:"Ad, telefon, gün, saat ve kişi sayısını doldurun.",resHint:"Bu bir taleptir. Restoran yanıtlayınca kesinleşir.",needRate:"En az birini puanlayın.",surHint:"Görüşünüz mesajla gönderilir ve numaranız görünür.",noPhone:"Restoranın mesaj numarası henüz yok. Lütfen personele söyleyin."}
  };
  let lang="fa";const L=k=>lang==="fa"?FA[k]:X[lang][k];
  const n=x=>lang==="en"||lang==="tr"?x.toLocaleString("en-US"):fa(x),sep=()=>lang==="en"||lang==="tr"?", ":"، ",unit=()=>lang==="fa"?"تومان":X[lang].unit;
  let table="";try{table=lat(new URLSearchParams(location.search).get("t")||"");}catch{}
  if(table)$("table").value=fa(table);
  const sum=()=>[...cart.values()].reduce((a,x)=>a+x.n*x.price,0),shown=x=>(lang!=="fa"&&x.l2||x.name)+(x.opt?sep()+x.opt:"");
  function qty(box){
    const x=cart.get(box.dataset.i),name=lang!=="fa"&&box.dataset.l2||box.dataset.name,opt=box.dataset.opt;box.textContent="";
    const btn=(d,t,l)=>{const e=el("button","",t);e.type="button";e.dataset.d=d;e.setAttribute("aria-label",l+" "+name);box.append(e);};
    if(opt){const c=[...cart.values()].filter(x=>x.i===box.dataset.i).reduce((a,x)=>a+x.n,0);if(c)box.append(el("b","",n(c)));btn(1,L("choose"),L("choose"));return;}
    if(!x){btn(1,L("add"),L("add"));return;}
    btn(1,"+",L("more"));box.append(el("b","",n(x.n)));btn(-1,"−",L("less"));
  }
  function bar(){$("bar").hidden=!cart.size;$("bar").textContent=L("view")+sep()+n(sum())+" "+unit();}
  function change(k,d,make){const x=cart.get(k)||make();x.n=Math.min(50,x.n+d);x.n>0?cart.set(k,x):cart.delete(k);$$(".qty").filter(q=>q.dataset.i===x.i).forEach(qty);bar();}
  function pick(box){
    const o=JSON.parse(box.dataset.opt),body=$("pickBody");body.textContent="";$("pickTitle").textContent=lang!=="fa"&&box.dataset.l2||box.dataset.name;
    const group=(title,list,type)=>{if(!list.length)return;const f=el("fieldset","opts");f.append(el("legend","",title));list.forEach((x,i)=>{const l=el("label"),r=el("input");r.type=type;r.name="o-"+type;r.value=i;if(type==="radio"&&!i)r.checked=true;l.append(r,el("span","",x.name),el("b","",x.price?`${type==="checkbox"?"+":""}${n(x.price)}`:L("free")));f.append(l);});body.append(f);};
    group(L("size"),o.sizes,"radio");group(L("extra"),o.adds,"checkbox");
    const now=()=>{const s=o.sizes[+(body.querySelector("[type=radio]:checked")?.value??-1)],a=[...body.querySelectorAll("[type=checkbox]:checked")].map(x=>o.adds[+x.value]);return {price:(s?s.price:+box.dataset.price)+a.reduce((t,x)=>t+x.price,0),opt:[s?.name,...a.map(x=>x.name)].filter(Boolean).join("، ")};};
    const label=()=>{$("pickAdd").textContent=L("addTo")+sep()+n(now().price)+" "+unit();};body.onchange=label;label();
    $("pickAdd").onclick=()=>{const x=now(),k=box.dataset.i+"|"+x.opt;change(k,1,()=>({n:0,i:box.dataset.i,name:box.dataset.name,l2:box.dataset.l2,...x}));$("pick").close();};
    $("pick").showModal();
  }
  document.addEventListener("click",e=>{
    const t=e.target.closest(".qty button");
    if(t){const box=t.closest(".qty"),d=+t.dataset.d;if(box.dataset.opt)return pick(box);
      change(box.dataset.i,d,()=>({n:0,i:box.dataset.i,name:box.dataset.name,l2:box.dataset.l2,opt:"",price:+box.dataset.price}));(box.querySelector(`[data-d="${d}"]`)||box.querySelector("button")).focus();return;}
    const c=e.target.closest("[data-close]");if(c)c.closest("dialog").close();
    const o=e.target.closest("[data-open]");if(o){forms[o.dataset.open]();$(o.dataset.open).showModal();}
    // In-page links scroll by script so they also work inside the builder preview.
    const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();$(a.getAttribute("href").slice(1))?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});}
  });
  const nav=document.querySelector(".cats"),tabs=$$(".cats a");
  if("IntersectionObserver" in window){const o=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting)for(const a of tabs){const on=a.getAttribute("href")==="#"+x.target.id;on?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current");if(on){const r=a.getBoundingClientRect(),v=nav.getBoundingClientRect();if(r.left<v.left)nav.scrollLeft+=r.left-v.left-12;else if(r.right>v.right)nav.scrollLeft+=r.right-v.right+12;if(r.bottom>v.bottom)nav.scrollTop+=r.bottom-v.bottom;else if(r.top<v.top)nav.scrollTop+=r.top-v.top;}}},{rootMargin:"-25% 0px -70% 0px"});$$("main section").forEach(s=>o.observe(s));}

  // One place builds the SMS and WhatsApp links for orders, bookings and feedback.
  function links(box,text){
    const link=(h,t,c)=>{const a=el("a",c,t);a.href=h;a.target="_top";box.append(a);},q=encodeURIComponent(text);
    if(b.sms)link("sms:"+b.sms+"?&body="+q,L("sms"),"main");
    if(b.wa)link("https://wa.me/"+b.wa.slice(1)+"?text="+q,L("wa"),b.sms?"":"main");
    return !!(b.sms||b.wa);
  }
  const val=id=>($(id)?.value||"").trim(),out=()=>document.querySelector("[name=kind]:checked")?.value==="out";
  const text=()=>[(out()?"سفارش بیرون‌بر":"سفارش میز "+fa(lat(val("table"))))+" - "+b.name,...(out()?["نام: "+val("who"),"ساعت تحویل: "+fa(val("when"))]:[]),...[...cart.values()].map(x=>`${fa(x.n)} × ${x.name}${x.opt?` (${x.opt})`:""}`),"جمع: "+fa(sum())+" تومان",...(val("note")?["توضیح: "+val("note")]:[])].join("\n");
  function send(){
    const s=$("send"),o=out(),ready=o?val("who")&&val("when"):lat(val("table")),app=b.sms||b.wa;s.textContent="";$("tableField").hidden=o;$("outField").hidden=!o;
    $("hint").textContent=!ready?L(o?"needName":"needTable"):L(app?"viaApp":"viaStaff");if(!ready)return;
    links(s,text());
    const w=el("button",app?"":"main",L("show"));w.type="button";w.onclick=()=>{lines(true);$("orderTitle").textContent=o?"بیرون‌بر، "+val("who"):"سفارش میز "+fa(lat(val("table")));s.textContent="";$("hint").textContent=L("showing")+(val("note")?" "+val("note"):"");};s.append(w);
  }
  function lines(show){
    const l=$("lines");l.textContent="";l.classList.toggle("show",!!show);
    for(const [k,x] of cart){const r=el("div","line"),name=show?x.name+(x.opt?`، ${x.opt}`:""):shown(x);r.append(el("span","",(show?fa(x.n):n(x.n))+" × "+name));
      const e=el("span","ends");e.append(el("span","",show?fa(x.n*x.price):n(x.n*x.price)));
      if(!show)for(const [d,t,a] of [[1,"+","more"],[-1,"−","less"]]){const q=el("button","step",t);q.type="button";q.setAttribute("aria-label",L(a)+" "+name);q.onclick=()=>{change(k,d,()=>x);cart.size?lines():$("order").close();};e.append(q);}
      r.append(e);l.append(r);}
    const r=el("div","line");r.append(el("strong","",show?"جمع":L("sum")),el("strong","",(show?fa(sum()):n(sum()))+" "+(show?"تومان":unit())));l.append(r);send();
  }
  $("bar").onclick=()=>{$("orderTitle").textContent=lang==="fa"?"سفارش شما":X[lang].order;lines();$("order").showModal();};
  $("order").addEventListener("input",send);
  const forms={
    reserve(){
      const d=$("rDay");if(!d.options.length)for(let i=0;i<21;i++){const x=new Date();x.setDate(x.getDate()+i);const o=el("option","",new Intl.DateTimeFormat("fa-IR-u-ca-persian",{weekday:"long",day:"numeric",month:"long"}).format(x)+(i?"":" (امروز)"));o.value=o.textContent;d.append(o);}
      const go=()=>{const s=$("rSend");s.textContent="";const ok=val("rName")&&lat(val("rPhone")).length>3&&val("rTime")&&+lat(val("rPeople"));$("rHint").textContent=!(b.sms||b.wa)?L("noPhone"):L(ok?"resHint":"needRes");
        if(ok)links(s,["درخواست رزرو میز - "+b.name,"نام: "+val("rName"),"تماس: "+fa(digits(val("rPhone"))).replace(/٬/g,""),"زمان: "+val("rDay")+"، ساعت "+fa(val("rTime")),"تعداد: "+fa(lat(val("rPeople")))+" نفر",...(val("rNote")?["درخواست: "+val("rNote")]:[])].join("\n"));};
      $("reserve").oninput=go;go();
    },
    survey(){
      const go=()=>{const s=$("sSend");s.textContent="";const r=$$("#survey [data-rate]").map(f=>[f.dataset.rate,f.querySelector(":checked")?.value]).filter(x=>x[1]);$("sHint").textContent=!(b.sms||b.wa)?L("noPhone"):L(r.length?"surHint":"needRate");
        if(r.length)links(s,["نظر مشتری - "+b.name,...r.map(x=>x[0]+": "+fa(x[1])+" از ۵"),...(val("sNote")?["پیشنهاد: "+val("sNote")]:[])].join("\n"));};
      $("survey").oninput=go;go();
    }
  };
  function paint(){
    const two=lang!=="fa",ltr=lang==="en"||lang==="tr";root.lang=lang;root.dir=ltr?"ltr":"rtl";ltr?root.setAttribute("data-keep-latin-digits",""):root.removeAttribute("data-keep-latin-digits");
    $$("[data-s]").forEach(e=>{e.dataset.fa??=e.textContent;e.textContent=two?X[lang][e.dataset.s]||e.dataset.fa:e.dataset.fa;});
    $$("[data-l2]:not(.qty)").forEach(e=>{e.dataset.fa??=e.textContent;e.textContent=two?e.dataset.l2:e.dataset.fa;});
    $$("[data-p]").forEach(e=>{e.textContent=n(+e.dataset.p);});
    $$("[data-pct]").forEach(e=>{e.textContent=n(+e.dataset.pct)+(ltr?"%":"٪");});
    if(table){$("tableTag").textContent=`${L("tableTag")} ${n(+table)}`;$("tableTag").hidden=false;}
    $$(".qty").forEach(qty);bar();
    if($("lang"))$("lang").textContent=two?"فارسی":({en:"English",ar:"العربية",tr:"Türkçe"})[$("lang").dataset.lang];
  }
  if($("lang"))$("lang").onclick=()=>{lang=lang==="fa"?$("lang").dataset.lang:"fa";paint();};
  paint();
})();
