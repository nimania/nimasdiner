const $=s=>document.getElementById(s),I=s=>icons[s],fa=n=>n.toLocaleString('fa-IR'),money=n=>n?fa(n*1000)+' تومان':'رایگان',modal=$('modal')
const cats=['همه رویدادها','کنسرت','تئاتر','کافه و دورهمی','همایش','کارگاه'],sym=['layout-grid','music-2','drama','coffee','presentation','users']
const list=[
['کنسرت گروه کویر',1,'تالار فرهنگ و هنر کرمان',8,['۱۹:۰۰','۲۲:۰۰'],450,'e0','اجرای زندهٔ قطعات راک و تلفیقی با گیتار الکتریک و سازهای کوبه‌ای.'],
['نمایش آخرین پرده',2,'تئاتر شهر کرمان',6,['۱۸:۳۰','۲۰:۳۰'],180,'e1','روایت یک گروه تئاتر در آخرین شب اجرا. مدت نمایش ۷۵ دقیقه است.'],
['شب یلدا در کافه انار',3,'کافه انار، کرمان',355,['۲۰:۰۰'],380,'e2','موسیقی زنده، فال حافظ و پذیرایی یلدایی. هزینه برای هر نفر است و میز به‌صورت اختصاصی رزرو می‌شود.'],
['همایش آیندهٔ کسب‌وکار',4,'سالن اتاق بازرگانی کرمان',10,['۹:۰۰'],0,'e3','نشست کارآفرینان کرمانی با دو پنل تخصصی و فرصت شبکه‌سازی.'],
['کنسرت آرمان راد',1,'تالار فرهنگ و هنر کرمان',7,['۱۸:۳۰','۲۱:۳۰'],550,'hero','اجرای زندهٔ آلبوم تازهٔ آرمان راد همراه با گروه پاپ. مدت برنامه ۹۰ دقیقه است.'],
['کارگاه اجرای زنده',5,'تالار فرهنگ و هنر کرمان',15,['۱۶:۰۰'],250,'e0','تمرین صحنه، صداسازی و کار با میکروفون در یک کارگاه دو ساعته.']
].map(([title,c,venue,day,times,price,pic,about],id)=>({title,c,venue,day,times,price,pic,about,id,date:pretty(day)}))
let cat=0,slide=0,period=0,cost=0,favOnly=false,marks=JSON.parse(localStorage.payamavaranConcertFav||'[]'),orders=JSON.parse(localStorage.payamavaranConcertOrders||'[]')
document.querySelectorAll('[data-i]').forEach(x=>x.innerHTML=I(x.dataset.i))
function hero(n){
slide=(n+3)%3;let e=list[[4,1,2][slide]]
$('hero').innerHTML=`<img src="${e.pic}.webp" alt=""><div><div class="tag">${I(sym[e.c])} ${cats[e.c]} ویژه</div><h1>${e.title}</h1><div class="meta"><span>${I('calendar-days')}${e.date}</span><span>${I('map-pin')}${e.venue}</span></div><button class="primary" onclick="book(${e.id})">${I('ticket')} ${e.c===3?'رزرو میز':'خرید بلیت'}</button></div><div class="controls"><button aria-label="بعدی" onclick="hero(slide+1)">${I('chevron-left')}</button><button aria-label="قبلی" onclick="hero(slide-1)">${I('chevron-right')}</button></div><div class="dots">${[0,1,2].map(j=>`<button aria-label="اسلاید ${j+1}" onclick="hero(${j})" class="${slide===j?'active':''}"></button>`).join('')}</div>`
}
let startX
$('hero').ontouchstart=e=>startX=e.touches[0].clientX
$('hero').ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)hero(slide+Math.sign(dx))}
function resetAll(){cat=period=cost=0;favOnly=false;$('query').value='';$('sort').selectedIndex=0;render()}
function favorites(){let b=!favOnly;resetAll();favOnly=b;render()}
function mark(id){marks=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id];localStorage.payamavaranConcertFav=JSON.stringify(marks);render()}
function norm(s){return s.replaceAll('ي','ی').replaceAll('ك','ک').replace(/[‌\sٔ]/g,'')}
function render(){
let q=norm($('query').value),sort=$('sort').selectedIndex
$('hero').style.display=q||favOnly||cat||period||cost?'none':'flex'
document.querySelector('.saved').classList.toggle('on',favOnly)
$('categories').innerHTML=cats.map((c,j)=>`<button onclick="cat=${j};render()" class="${cat===j?'active':''}">${I(sym[j])}${c}</button>`).join('')
$('filter').classList.toggle('chosen',!!(period||cost))
$('heading').textContent=favOnly?'ذخیره‌شده‌ها':q?'نتایج جستجو':cat?cats[cat]:'رویدادهای پیش رو'
let items=list.filter(e=>(!cat||cat===e.c)&&(!favOnly||marks.includes(e.id))&&(!period||e.day<=(period===1?7:30))&&(!cost||(cost===1?!e.price:e.price>0))&&norm(e.title+e.venue+cats[e.c]+e.about).includes(q))
if(sort)items.sort((a,b)=>sort===1?a.day-b.day:a.price-b.price)
$('grid').innerHTML=items.map(e=>`<article class="card"><button class="view" onclick="book(${e.id})"><div class="photo"><img alt="" src="${e.pic}.webp"><span class="badge">${cats[e.c]}</span></div><div class="desc"><h3>${e.title}</h3><div class="row">${I('calendar-days')}${e.date}</div><div class="row">${I('map-pin')}${e.venue}</div><div class="price">${money(e.price)}${e.c===3?' برای هر نفر':''}</div></div></button><button aria-label="ذخیره ${e.title}" aria-pressed="${marks.includes(e.id)}" class="save ${marks.includes(e.id)?'on':''}" onclick="mark(${e.id})">${I('bookmark')}</button></article>`).join('')||`<div class="empty">${favOnly?'رویداد ذخیره‌شده‌ای با این مشخصات نداری.':'رویدادی پیدا نشد.'}<button class="outline" onclick="resetAll()">همه رویدادها</button></div>`
}
$('query').oninput=render;$('sort').onchange=render
function show(t,b){modal.innerHTML=`<div class="row"><h2>${t}</h2><button aria-label="بستن" onclick="modal.close()">${I('x')}</button></div>`+b;if(!modal.open)modal.showModal();modal.scrollTop=0}
function select(label,id,opts,v){return `<label class="row">${label}<select id="${id}">${opts.map((a,j)=>`<option ${j===v?'selected':''}>${a} ﹀</option>`).join('')}</select></label>`}
function filters(){show('فیلتر رویدادها',select('تاریخ','period',['همه تاریخ‌ها','۱۱ تا ۱۷ دی','۱۱ دی تا ۱۰ بهمن'],period)+select('هزینه','cost',['همه','رایگان','غیررایگان'],cost)+`<button onclick="period=cost=0;modal.close();render()">حذف فیلترها</button><button class="primary" onclick="period=$('period').selectedIndex;cost=$('cost').selectedIndex;modal.close();render()">اعمال فیلترها</button>`)}
let ev,time,spots,count
function book(id,back=false){
ev=list[id];if(!back){time=0;spots=[];count=1}
show(ev.title,`<img src="${ev.pic}.webp" alt=""><p>${ev.about}</p><p class="muted">${ev.date} · ${ev.venue}</p>`+select('ساعت اجرا','time',ev.times,time)+`<div id="map"></div><div id="total"></div>`)
$('time').onchange=()=>{time=$('time').selectedIndex;spots=[];draw()};draw()
}
const capacity=[2,2,4,4,6,6]
function taken(){return orders.filter(o=>o.id===ev.id&&o.time===time).flatMap(o=>o.spots)}
function draw(){
let table=ev.c===3,seat=ev.c<3,used=taken()
$('map').innerHTML=seat||table?`<div class="stage">${table?'جایگاه موسیقی':'صحنه'}</div><div class="seats ${table?'tables':''}">${Array.from({length:table?6:32},(_,j)=>`<button aria-pressed="${spots.includes(j)}" class="${spots.includes(j)?'picked':''}" ${used.includes(j)||(table?j===1:[2,3,14,15,20].includes(j))?'disabled':''} onclick="pick(${j})">${table?'میز '+fa(j+1)+' · '+fa(capacity[j])+' نفر':fa(j+1)}</button>`).join('')}</div><p class="muted">خط‌خورده‌ها رزرو شده‌اند. ${table?'یک میز انتخاب کن.':'صندلی‌های دلخواهت را انتخاب کن.'}</p>`:''
if(!seat&&(!table||spots.length)){
let max=table?capacity[spots[0]]:6;count=Math.min(count,max)
$('map').innerHTML+=select('تعداد نفرات','count',Array.from({length:max},(_,j)=>fa(j+1)),count-1)
$('count').onchange=()=>{count=$('count').selectedIndex+1;total()}
}
if(seat)count=spots.length;total()
}
function pick(j){spots=ev.c===3?[j]:spots.includes(j)?spots.filter(x=>x!==j):[...spots,j];draw()}
function total(){$('total').innerHTML=`<hr><div class="row"><b>${fa(count)} نفر</b><b>${count?money(ev.price*count):'—'}</b></div><button class="primary" ${ev.c<=3&&!spots.length?'disabled':''} onclick="review()">بررسی ${ev.price?'رزرو':'ثبت‌نام'}</button>`}
function details(o){let e=list[o.id];return `<h3>${e.title}</h3><p>${e.date} · ساعت ${e.times[o.time]}</p><p>${e.venue}</p><p>${o.spots.length?(e.c===3?'میز ':'صندلی ')+o.spots.map(j=>fa(j+1)).join('، ')+' · ':''}${fa(o.count)} نفر</p><b>${money(e.price*o.count)}</b>`}
function review(){show('تأیید نهایی',details({id:ev.id,time,spots,count})+`<p>این رزرو آزمایشی فقط در همین مرورگر ذخیره می‌شود. مبلغی پرداخت نمی‌کنی و بلیت اعتبار ورود ندارد.</p><button class="outline" onclick="book(ev.id,true)">ویرایش انتخاب</button><button class="primary" onclick="confirmOrder()">تأیید ${ev.price?'رزرو':'ثبت‌نام'} آزمایشی</button>`)}
function persist(){localStorage.payamavaranConcertOrders=JSON.stringify(orders)}
function confirmOrder(){orders=JSON.parse(localStorage.payamavaranConcertOrders||'[]');if(spots.some(s=>taken().includes(s)))return book(ev.id);let code=Date.now();orders.unshift({code,id:ev.id,spots,count,time});persist();tickets(true)}
function tickets(done=false){show(done?'رزرو آزمایشی ثبت شد':'بلیت‌های من',orders.map(o=>`<hr>${details(o)}<canvas id="qr${o.code}"></canvas><p class="muted">نمونه · فاقد اعتبار ورود · کد ${o.code.toLocaleString('fa-IR',{useGrouping:false})}</p><button onclick="cancelOrder(${o.code})">لغو رزرو</button>`).join('')||'<p>هنوز بلیتی رزرو نکرده‌ای.</p>');orders.forEach(o=>QR.toCanvas($('qr'+o.code),'DEMO-KERMAN-'+o.code,{width:150}))}
function cancelOrder(code){show('این رزرو لغو شود؟',`<button class="outline" onclick="tickets()">بازگشت</button><button class="primary" onclick="orders=orders.filter(o=>o.code!==${code});persist();tickets()">تأیید لغو</button>`)}
window.addEventListener('storage',()=>{orders=JSON.parse(localStorage.payamavaranConcertOrders||'[]')})
let install;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
function installApp(){if(install){install.prompt();install=null}else show('نصب کرمان کنسرت','<p>در سافاری آیفون از منوی اشتراک‌گذاری گزینهٔ Add to Home Screen را انتخاب کن.</p><p>در کروم اندروید از منوی سه‌نقطه گزینهٔ نصب برنامه یا افزودن به صفحهٔ اصلی را بزن.</p>')}
hero(0);render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
function pretty(day){
let d=new Date(2027,0,day,12)
return ['weekday','day','month','year'].map(k=>new Intl.DateTimeFormat('fa-IR',{[k]:['day','year'].includes(k)?'numeric':'long'}).format(d)).join(' ')
}
