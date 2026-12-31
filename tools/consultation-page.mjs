import {renderCoachingPromo} from "./coaching-promo.mjs";
export function renderConsultation({add,section,crumbs,link,esc}){
  const contact="https://t.me/nimaafsharnaderi";
  const faMoney=n=>new Intl.NumberFormat("fa-IR").format(n)+" تومان";
  const cta=(label,kind="button-dark")=>`<a class="button ${kind}" href="${contact}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)} در تلگرام">${esc(label)} ←</a>`;
  const faqs=[
    ["آیا این جلسه برای رستورانی که هنوز افتتاح نشده هم مناسب است؟","بله. پیش از اجاره یا سرمایه‌گذاری سنگین، می‌توان دربارهٔ مدل کسب‌وکار، بودجه، ظرفیت، منو و ریسک‌های راه‌اندازی گفت‌وگو کرد. جلسه جایگزین امکان‌سنجی مکتوب و تحقیقات میدانی کامل نیست."],
    ["اگر رستوران من کوچک است می‌توانم درخواست بدهم؟","بله. تمرکز این خدمت فقط بر رستوران‌های بزرگ نیست. برای کسب‌وکارهای کوچک و مستقل امکان بررسی تعرفهٔ حمایتی وجود دارد؛ مبلغ نهایی پس از شناخت وضعیت پرونده و پیش از رزرو اعلام می‌شود."],
    ["آیا در یک جلسه همهٔ مشکلات رستوران حل می‌شود؟","خیر. هدف ۹۰ دقیقه، شناسایی مسئلهٔ اصلی، تشخیص اولویت‌ها و مشخص‌کردن قدم‌های بعدی است؛ نه تضمین افزایش فروش یا رفع فوری مشکلات ساختاری."],
    ["آیا پس از جلسه گزارش یا برنامهٔ کامل مکتوب دریافت می‌کنم؟","جمع‌بندی تصمیم‌ها و اقدامات اولویت‌دار در خود جلسه انجام می‌شود. گزارش تفصیلی، تحلیل فایل‌ها، همراهی اجرایی، جلسات بعدی و تدوین برنامهٔ مکتوب مستقل، فقط در صورت توافق جداگانه ارائه می‌شود."],
    ["جلسه چگونه برگزار و زمان آن چگونه تعیین می‌شود؟","هماهنگی اولیه از راه تلگرام انجام می‌شود. شیوهٔ برگزاری، زمان و نحوهٔ پرداخت پیش از رزرو قطعی با متقاضی توافق خواهد شد. جلسهٔ آنلاین گزینهٔ معمول است؛ حضوری بودن صرفاً با هماهنگی جداگانه بررسی می‌شود."],
    ["چه اطلاعاتی باید آماده کنم؟","نام و شهر کسب‌وکار، مرحلهٔ فعالیت، مسئلهٔ اصلی و نتیجه‌ای که از جلسه انتظار دارید کافی است. در صورت وجود، منو و اعداد تقریبی فروش یا هزینه‌ها می‌توانند مفید باشند؛ اطلاعات حساس را بدون هماهنگی ارسال نکنید."],
    ["آیا جلسه ضبط می‌شود؟","ضبط و انتشار محتوای جلسه جزء این خدمت نیست و تنها با توافق روشن طرفین می‌تواند انجام شود. از ارسال اطلاعات شخصی کارکنان و مشتریان که برای تحلیل ضروری نیست خودداری کنید."],
    ["آیا تعرفهٔ خارج از ایران به ارز محلی دریافت می‌شود؟","مبالغ درج‌شده بر مبنای تومان هستند. روش پرداخت و در صورت نیاز تبدیل ارز، جداگانه و پیش از قطعی‌شدن رزرو هماهنگ و تأیید می‌شود."]
  ];
  const faqHTML=faqs.map(([q,a])=>`<details class="consult-faq"><summary>${esc(q)}<span aria-hidden="true">+</span></summary><p>${esc(a)}</p></details>`).join("");
  const consultation=`<section class="consult-hero pagehead" id="top">
      <div class="wrap consult-hero-layout">
        <div class="consult-hero-copy">${crumbs([["خدمات","services/"],["مشاورهٔ ۹۰ دقیقه‌ای",null]])}
          <p class="eyebrow">نیما داینر · جلسهٔ مشاورهٔ اختصاصی</p>
          <h1>۹۰ دقیقه برای یک <mark>تصمیم روشن‌تر</mark> در رستوران یا کافه‌ات</h1>
          <p class="lead">برای وقتی که قبل از راه‌اندازی، وسط کار یا در روزهای سخت، به یک نگاه بیرونی و دقیق نیاز داری. مسئله را با هم باز می‌کنیم، اعداد و واقعیت‌ها را مرور می‌کنیم و برای قدم بعدی اولویت می‌گذاریم.</p>
          <div class="consult-pills"><span>۹۰ دقیقه</span><span>گفت‌وگوی اختصاصی</span><span>راه‌اندازی و مدیریت</span><span>آنلاین؛ حضوری با هماهنگی</span></div>
          <div class="actions">${cta("درخواست جلسه در تلگرام")}<a class="button button-outline" href="#consult-prices">مشاهدهٔ تعرفه‌ها ↓</a><a class="button button-outline" href="${link("diner/coaching/")}">همراهی مستمر: کوچینگ هورکا ←</a><a class="button button-outline library-return-link" href="${link("library/")}">کتابخانهٔ داینر ←</a></div>
          <p class="consult-under-cta">درخواست اولیه به معنی رزرو قطعی یا پرداخت نیست؛ شرایط و زمان پیش از نهایی‌شدن هماهنگ می‌شود.</p>
        </div>
        <div class="consult-hero-board" aria-label="خروجی سه‌مرحله‌ای جلسه">
          <p class="consult-board-kicker">۹۰ MINUTES · ONE CLEARER DECISION</p>
          <strong>از ابهام تا اولویت</strong>
          <ol><li><b>۰۱</b><span>تشخیص مسئلهٔ واقعی</span></li><li><b>۰۲</b><span>مقایسهٔ راه‌حل‌های قابل اجرا</span></li><li><b>۰۳</b><span>تعیین اقدام‌های نخست</span></li></ol>
          <div class="consult-board-foot">جلسه برای تصمیم‌سازی است؛ نه فروش وعده‌های قطعی.</div>
        </div>
      </div>
    </section>
    ${renderCoachingPromo({link,variant:"consultation"})}
    ${section("چه کسانی؟","این جلسه مناسب کدام مرحلهٔ کسب‌وکار است؟",`
      <div class="cards three consult-purpose-cards">
        <article class="card"><span class="consult-step-label">پیش از شروع</span><h3>می‌خواهم رستوران باز کنم</h3><p>از انتخاب مدل و تعیین اندازهٔ سرمایه‌گذاری تا منو، ظرفیت، هزینه‌های ثابت و خطرهایی که بهتر است پیش از قرارداد ببینی.</p></article>
        <article class="card"><span class="consult-step-label">در حال فعالیت</span><h3>رستوران دارم؛ اما گیر کرده‌ام</h3><p>فروش وجود دارد ولی سود روشن نیست؛ هزینه‌ها، عملیات، تیم یا ثبات کیفیت تو را مشغول کرده‌اند و تصمیم بعدی مبهم است.</p></article>
        <article class="card"><span class="consult-step-label">دوراهی مدیریتی</span><h3>باید یک تصمیم مهم بگیرم</h3><p>تغییر قیمت، اصلاح منو، استخدام، توسعه، کوچک‌سازی یا ادامه‌دادن در شرایط سخت؛ اولویت‌ها را روشن می‌کنیم.</p></article>
      </div>`)}
    ${section("محورهای جلسه","روی چه موضوعاتی می‌توانیم کار کنیم؟",`
      <p class="rich consult-section-lead">قرار نیست همهٔ موضوع‌ها را در ۹۰ دقیقه بررسی کنیم. هنگام رزرو، یک مسئلهٔ اصلی و در صورت نیاز یک مسئلهٔ فرعی انتخاب می‌شود تا جلسه از بحث‌های پراکنده دور بماند.</p>
      <div class="cards three consult-topic-cards">
        <article class="card"><span class="consult-topic-no">۰۱</span><h3>سود، قیمت و جریان نقدی</h3><p>قیمت‌گذاری، حاشیهٔ سود، بهای تمام‌شدهٔ غذا، هزینه‌های ثابت و تفاوت فروش با سود واقعی.</p></article>
        <article class="card"><span class="consult-topic-no">۰۲</span><h3>مهندسی منو و محصول</h3><p>تعداد آیتم‌ها، رسپی استاندارد، مواد اولیهٔ مشترک، ضایعات و سهم هر محصول در فروش.</p></article>
        <article class="card"><span class="consult-topic-no">۰۳</span><h3>عملیات و کیفیت</h3><p>آمادگی شیفت، جریان سفارش، تأخیرها، ثبات سرویس و گلوگاه‌های روزمره.</p></article>
        <article class="card"><span class="consult-topic-no">۰۴</span><h3>نیروی انسانی و مدیریت</h3><p>تقسیم مسئولیت، سرپرستی شیفت، آموزش، ارزیابی عملکرد و وابستگی بیش از حد مجموعه به مدیر.</p></article>
        <article class="card"><span class="consult-topic-no">۰۵</span><h3>راه‌اندازی با سرمایهٔ محدود</h3><p>انتخاب مدل فعالیت، اندازهٔ منو، برآورد اولیهٔ هزینه و ترتیب تصمیم‌ها پیش از افتتاح.</p></article>
        <article class="card"><span class="consult-topic-no">۰۶</span><h3>رشد یا عبور از بحران</h3><p>افت فروش، فشار هزینه، تغییر مدل، توسعهٔ ظرفیت یا یافتن راهی واقع‌بینانه برای دوام آوردن.</p></article>
      </div>`)}
    ${section("روش کار","۹۰ دقیقه چگونه می‌گذرد؟",`
      <div class="consult-timeline" aria-label="مراحل پیشنهادی جلسه">
        <article><span class="consult-time">۱۵ دقیقهٔ اول</span><div><h3>شنیدن داستان و تعریف مسئله</h3><p>وضعیت مجموعه، هدف مراجعه، محدودیت‌ها و اطلاعاتی که فعلاً در اختیار داریم را روشن می‌کنیم.</p></div></article>
        <article><span class="consult-time">۴۰ دقیقهٔ بعد</span><div><h3>تحلیل و پیدا کردن گلوگاه</h3><p>فرض‌ها را از واقعیت‌های قابل سنجش جدا می‌کنیم؛ در صورت وجود، منو و اعداد اصلی را مرور می‌کنیم.</p></div></article>
        <article><span class="consult-time">۲۰ دقیقهٔ بعد</span><div><h3>بررسی گزینه‌ها و هزینهٔ تصمیم‌ها</h3><p>به‌جای نسخهٔ واحد، چند راه‌حل ممکن را در چارچوب امکانات و ریسک‌های کسب‌وکار مقایسه می‌کنیم.</p></div></article>
        <article><span class="consult-time">۱۵ دقیقهٔ پایانی</span><div><h3>جمع‌بندی و اولویت اقدام</h3><p>چند اقدام مشخص، ترتیب انجام آن‌ها و موضوع‌هایی که به داده یا بررسی بیشتری نیاز دارند را تعیین می‌کنیم.</p></div></article>
      </div><p class="muted consult-small">این تقسیم‌بندی الگوی معمول جلسه است و با توجه به مسئلهٔ هر پرونده انعطاف دارد.</p>`)}
    ${section("خروجی مورد انتظار","بعد از جلسه چه چیزی روشن‌تر خواهد بود؟",`
      <div class="consult-deliver-grid"><div class="consult-deliver-main"><h3>هدف جلسه، روشن‌ترشدن تصمیم بعدی است.</h3><p>در پایان، تلاش می‌کنیم سه نتیجه داشته باشیم: صورت‌بندی دقیق‌تر مسئله، اولویت راه‌حل‌ها و چند اقدام قابل اجرا برای شروع. اگر داده‌های لازم کافی نباشند، همان محدودیت را صریح می‌گوییم.</p></div>
      <aside class="consult-not-included"><h3>چه چیزهایی جزو این جلسه نیست؟</h3><ul><li>تضمین افزایش فروش یا سود</li><li>امکان‌سنجی کامل و گزارش تفصیلی مکتوب</li><li>اجرای تغییرات، مدیریت عملیاتی یا پایش ماهانه</li><li>بازدید حضوری یا جلسات بعدی بدون توافق جداگانه</li></ul></aside></div>`)}
    <section class="block wrap" id="consult-prices"><p class="eyebrow">تعرفه و شرایط</p><h2>هزینهٔ جلسهٔ ۹۰ دقیقه‌ای</h2>
      <p class="rich consult-section-lead">تعرفه‌ها به تومان اعلام شده‌اند. برای کسب‌وکارهای کوچک، پس از بررسی شرایط پرونده ممکن است تعرفهٔ حمایتی در نظر گرفته شود. عدد حمایتی، قیمت عمومی و خودکار برای همهٔ متقاضیان نیست.</p>
      <div class="consult-prices">
        <article class="consult-price-card consult-price-iran"><div class="consult-price-head"><span>کسب‌وکارهای داخل ایران</span><span class="consult-price-chip">تعرفهٔ پایه</span></div><strong class="consult-amount">${faMoney(30000000)}</strong><p>یک جلسهٔ اختصاصی ۹۰ دقیقه‌ای برای بررسی موضوع توافق‌شده.</p><div class="consult-price-divider"></div><p class="consult-support"><b>امکان تعرفهٔ حمایتی:</b> برای واحدهای کوچک و مستقل، پس از بررسی پرونده، تا ${faMoney(10000000)} قابل کاهش است.</p>${cta("درخواست بررسی پرونده")}</article>
        <article class="consult-price-card"><div class="consult-price-head"><span>کسب‌وکارهای خارج از ایران</span><span class="consult-price-chip">تعرفهٔ پایه</span></div><strong class="consult-amount">${faMoney(50000000)}</strong><p>جلسهٔ از راه دور برای پرونده‌های خارج از ایران؛ زمان با توجه به اختلاف ساعت هماهنگ می‌شود.</p><div class="consult-price-divider"></div><p class="consult-support"><b>امکان تعرفهٔ حمایتی:</b> در پرونده‌های واجد شرایط، تا ${faMoney(30000000)} قابل کاهش است.</p>${cta("هماهنگی جلسهٔ بین‌المللی","button-outline")}</article>
      </div>
      <p class="consult-price-foot">پرداخت، روش تبدیل ارز در صورت نیاز، زمان برگزاری و مبلغ نهایی <b>پیش از تأیید رزرو</b> در ارتباط مستقیم مشخص می‌شوند. هزینهٔ خدمات تکمیلی جداگانه توافق می‌شود.</p>
    </section>
    ${section("مسیر رزرو","از درخواست تا برگزاری؛ چهار گام ساده",`
      <div class="consult-how-grid"><div><span>۱</span><h3>پیام بده</h3><p>در تلگرام عنوان «درخواست مشاورهٔ ۹۰ دقیقه‌ای» را ارسال کن.</p></div><div><span>۲</span><h3>موضوع را خلاصه کن</h3><p>شهر، نوع کسب‌وکار، مرحلهٔ فعالیت و مهم‌ترین پرسش خودت را بنویس.</p></div><div><span>۳</span><h3>شرایط را هماهنگ کنیم</h3><p>تناسب جلسه با نیازت، تعرفهٔ نهایی و زمان در گفت‌وگوی مستقیم روشن می‌شود.</p></div><div><span>۴</span><h3>با اطلاعات ضروری وارد جلسه شو</h3><p>اگر لازم بود، منو یا اعداد تقریبی را آماده کن؛ اطلاعات محرمانه را بدون هماهنگی نفرست.</p></div></div>
      <div class="consult-reserve-box"><div><p class="eyebrow">همین‌جا شروع کن</p><h3>موضوعت را در چند خط بفرست.</h3><p>پیام اولیه برای شناخت مسئله است؛ نه فرم طولانی، نه پرداخت خودکار.</p><p class="consult-alt-contact">اگر در اینستاگرام هستی، می‌توانی از <a href="https://www.instagram.com/nimasdiner/" target="_blank" rel="noopener noreferrer">دایرکت نیما داینر</a> هم درخواستت را مطرح کنی.</p></div>${cta("درخواست مشاورهٔ ۹۰ دقیقه‌ای")}</div>`)}
    <section class="block wrap" id="consult-faq"><p class="eyebrow">پرسش‌های متداول</p><h2>پیش از رزرو این‌ها را بدان</h2><div class="consult-faq-list">${faqHTML}</div></section>
    ${section("یک مسیر مکمل","اگر ابتدا می‌خواهی مطالعه کنی",`
      <div class="consult-library-crosssell"><div><h3>یازده کتاب برای موقعیت‌های واقعی رستوران</h3><p>«کوچک شروع کن» برای پیش از راه‌اندازی، «مرجع جامع مدیریت رستوران؛ ۱۰۱ قانون» برای مدیریت روزمره، «دوام بیاور» برای روزهای سخت، «دیده شو» برای دیده شدن در اینستاگرام بدون بودجهٔ تبلیغات، «منوی سودده» برای بازسازی منو با عدد، «شف» برای ساختن غذای تازه، و پنج راهنمای راه‌اندازی رستوران در سوئد، ترکیه، آمریکا، انگلستان و ایتالیا. می‌توانی پیش از درخواست جلسه، موضوع مورد نیازت را از کتابخانه انتخاب کنی.</p></div><a class="button button-outline" href="${link("library/")}">رفتن به کتابخانه ←</a></div>`)}
    <div class="consult-bottom-sticky"><span>مشاورهٔ اختصاصی ۹۰ دقیقه‌ای نیما داینر</span>${cta("درخواست جلسه")}</div>`;
  add("consultation/","مشاورهٔ ۹۰ دقیقه‌ای رستوران و کافه | نیما داینر",
    "مشاورهٔ اختصاصی ۹۰ دقیقه‌ای نیما داینر برای راه‌اندازی و مدیریت رستوران و کافه؛ موضوعات جلسه، تعرفهٔ ایران و خارج، مراحل رزرو و پرسش‌های متداول.",
    consultation,{
      keywords:"مشاوره رستوران مشاوره کافه جلسه مشاوره ۹۰ دقیقه‌ای راه اندازی رستوران مدیریت رستوران سود رستوران مشاوره آنلاین",
      head:`<link rel="stylesheet" href="${link("assets/consultation.css")}">`,
      structured:[
        {"@context":"https://schema.org","@type":"Service","name":"مشاورهٔ اختصاصی ۹۰ دقیقه‌ای رستوران و کافه","serviceType":"Restaurant and cafe management consultation","description":"جلسهٔ تشخیصی و تصمیم‌سازی برای راه‌اندازی، مدیریت، بهبود عملیات، هزینه‌ها و سود رستوران و کافه","provider":{"@type":"Person","name":"نیما افشارنادری","url":"https://nimania.net/about/"},"areaServed":["ایران","سایر کشورها"],"availableChannel":{"@type":"ServiceChannel","serviceUrl":"https://t.me/nimaafsharnaderi"}},
        {"@context":"https://schema.org","@type":"FAQPage","mainEntity":faqs.map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))}
      ]
    });
}
