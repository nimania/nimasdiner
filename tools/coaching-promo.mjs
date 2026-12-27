export function renderCoachingPromo({link,variant="books"}){
  const fromConsult=variant==="consultation";
  const title=fromConsult?"به یک جلسه محدود نشو؛ کسب‌وکارت را پیوسته جلو ببر.":"مطالعه شروع خوبی است؛ قدم بعد، اجرای تغییرهاست.";
  const description=fromConsult?"اگر فقط یک پرسش فوری نداری و می‌خواهی تصمیم‌ها، عملکرد و پیشرفت تیم را در طول زمان دنبال کنی، کوچینگ هورکا مسیر مناسب‌تری برای بررسی است.":"اگر می‌خواهی دانشی را که از کتاب‌ها به دست می‌آوری به تصمیم و اقدام در رستوران، کافه یا کسب‌وکار غذایت تبدیل کنی، با کوچینگ هورکا آشنا شو.";
  return `<section class="coaching-promo wrap" aria-label="معرفی کوچینگ هورکا"><div class="coaching-promo-box"><div><p class="coaching-promo-kicker">داینر نیما · همراهی مستمر کسب‌وکار</p><h2>${title}</h2><p>${description}</p><p class="coaching-promo-note">شناخت مسئله · اقدام‌های اولویت‌دار · پیگیری نتیجه</p></div><a class="button button-dark" href="${link("diner/coaching/")}">با کوچینگ هورکا آشنا شو ←</a></div></section>`;
}
