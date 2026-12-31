(() => {
  "use strict";
  const $=id=>document.getElementById(id),b=document.body.dataset,cart=new Map();
  const fa=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"٬").replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
  const lat=s=>s.replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g,"").slice(0,4);
  let table="";try{table=lat(new URLSearchParams(location.search).get("t")||"");}catch{}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
  if(table){$("tableTag").textContent="میز "+fa(table);$("tableTag").hidden=false;$("table").value=fa(table);}
  const sum=()=>[...cart.values()].reduce((a,x)=>a+x.n*x.price,0);
  function qty(box){
    const x=cart.get(box.dataset.i),name=box.dataset.name;box.textContent="";
    const btn=(d,t,l)=>{const e=el("button","",t);e.type="button";e.dataset.d=d;e.setAttribute("aria-label",l+" "+name);box.append(e);return e;};
    if(!x){btn(1,"افزودن","افزودن");return;}
    btn(1,"+","یکی بیشتر از");box.append(el("b","",fa(x.n)));btn(-1,"−","یکی کمتر از");
  }
  document.addEventListener("click",e=>{
    const t=e.target.closest(".qty button");if(!t)return;const box=t.closest(".qty"),d=+t.dataset.d,k=box.dataset.i;
    const x=cart.get(k)||{n:0,name:box.dataset.name,price:+box.dataset.price};x.n=Math.min(50,x.n+d);x.n>0?cart.set(k,x):cart.delete(k);
    qty(box);(box.querySelector(`[data-d="${d}"]`)||box.querySelector("button")).focus();
    $("bar").hidden=!cart.size;$("bar").textContent="دیدن سفارش، "+fa(sum())+" تومان";
  });
  // In-page links scroll by script so they also work inside the builder preview.
  document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();$(a.getAttribute("href").slice(1))?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});});
  const nav=document.querySelector(".cats"),tabs=[...document.querySelectorAll(".cats a")];
  if("IntersectionObserver" in window){const o=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting)for(const a of tabs){const on=a.getAttribute("href")==="#"+x.target.id;on?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current");if(on){const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.left<n.left)nav.scrollLeft+=r.left-n.left-12;else if(r.right>n.right)nav.scrollLeft+=r.right-n.right+12;if(r.bottom>n.bottom)nav.scrollTop+=r.bottom-n.bottom;else if(r.top<n.top)nav.scrollTop+=r.top-n.top;}}},{rootMargin:"-25% 0px -70% 0px"});document.querySelectorAll("main section").forEach(s=>o.observe(s));}
  const text=()=>{const t=lat($("table").value),n=$("note").value.trim();
    return ["سفارش "+(t?"میز "+fa(t):"")+" - "+b.name,...[...cart.values()].map(x=>fa(x.n)+" × "+x.name),"جمع: "+fa(sum())+" تومان",...(n?["توضیح: "+n]:[])].join("\n");};
  function send(){
    const s=$("send"),ready=!!lat($("table").value);s.textContent="";
    $("hint").textContent=!ready?"شمارهٔ میز را بنویسید تا سفارش آماده شود.":(b.sms||b.wa)?"سفارش وقتی به رستوران می‌رسد که پیام آماده را در برنامهٔ پیام‌رسان بفرستید. شمارهٔ شما برای رستوران نمایش داده می‌شود.":"سفارش را به گارسون نشان دهید تا ثبت شود.";
    if(!ready)return;
    const link=(h,t,c)=>{const a=el("a",c,t);a.href=h;a.target="_top";s.append(a);},q=encodeURIComponent(text());
    if(b.sms)link("sms:"+b.sms+"?&body="+q,"فرستادن با پیامک","main");
    if(b.wa)link("https://wa.me/"+b.wa.slice(1)+"?text="+q,"فرستادن با واتساپ",b.sms?"":"main");
    const w=el("button",b.sms||b.wa?"":"main","نشان دادن به گارسون");w.type="button";w.onclick=()=>{$("lines").classList.add("show");$("orderTitle").textContent="سفارش میز "+fa(lat($("table").value));s.textContent="";$("hint").textContent="این صفحه را به گارسون نشان دهید.";};s.append(w);
  }
  $("bar").onclick=()=>{
    const l=$("lines");l.textContent="";l.classList.remove("show");$("orderTitle").textContent="سفارش شما";
    for(const x of cart.values()){const r=el("div","line");r.append(el("span","",fa(x.n)+" × "+x.name),el("span","",fa(x.n*x.price)));l.append(r);}
    const r=el("div","line");r.append(el("strong","","جمع"),el("strong","",fa(sum())+" تومان"));l.append(r);send();$("order").showModal();
  };
  $("table").oninput=send;$("note").oninput=send;$("close").onclick=()=>$("order").close();
})();
