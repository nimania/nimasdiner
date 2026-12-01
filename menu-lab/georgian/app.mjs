import { num } from "../engine.mjs";
import { SECTIONS, QUESTIONS, MENU_ITEMS } from "./data.mjs";

const STORAGE_KEY = "nimasdiner_georgian_intake_v1";
const FILE_LIMIT = 1024 * 1024;
const TOTAL_FILE_LIMIT = 2.3 * 1024 * 1024;
const $ = id => document.getElementById(id);
const fmt = value => Number(value || 0).toLocaleString("fa-IR");
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

const FEATURES = [
  ["pos-import","ورود خودکار گزارش صندوق از Excel / CSV","اتصال و ورود داده"],
  ["recipe-costing","کارت رسپی و محاسبه بهای تمام‌شده","رسپی و هزینه‌یابی"],
  ["ingredient-library","بانک مواد اولیه و به‌روزرسانی قیمت خرید","مدیریت مواد اولیه"],
  ["yield-waste","محاسبه افت وزن، بازده و ضایعات","کنترل ضایعات"],
  ["overhead-allocation","تخصیص سربار به محصولات با روش قابل تنظیم","هزینه‌یابی"],
  ["channel-profit","سودآوری تفکیکی حضوری، بیرون‌بر و پلتفرم‌ها","تحلیل کانال فروش"],
  ["menu-matrix","ماتریس مهندسی منو و تحلیل محبوبیت / مشارکت","تحلیل منو"],
  ["price-simulator","شبیه‌ساز تغییر قیمت و سناریوهای فروش","سناریوسازی"],
  ["digital-analytics","آمار بازدید منوی دیجیتال و تبدیل به سفارش","تحلیل منوی دیجیتال"],
  ["menu-content","مدیریت عکس، توضیحات و اطلاعات حساسیت‌زا","مدیریت محتوای منو"],
  ["recipe-standard","استانداردسازی رسپی، وزن و دستور تولید","کنترل عملیات"],
  ["tax-rules","قواعد مالیات و نمایش قیمت نهایی","قیمت‌گذاری و مالیات"],
  ["multi-user","سطح دسترسی مدیر، حسابدار و سرآشپز","مدیریت کاربران"],
  ["multi-branch","مدیریت چند شعبه و مقایسه عملکرد","گزارش چندشعبه‌ای"]
];

function blankState() {
  return {
    schema: "nima-diner-client-intake",
    schemaVersion: 1,
    caseId: "GEO-2026-001",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    business: {
      name: "رستوران گرجی", city: "", manager: "", role: "", phone: "", email: "",
      address: "", menuUrl: "https://imenu.inoti.com/client/gorji", posName: "",
      accountingName: "", menuPlatform: "inoti", priceUnit: "unknown", taxDisplay: "unknown",
      salesStart: "", salesEnd: "", salesExport: "unknown", channelBreakdown: "unknown"
    },
    answers: {},
    answerStatus: {},
    products: MENU_ITEMS.map(item => ({
      ...item, price: String(item.price), priceVerified: false, cost: "", qty: "", weight: "",
      recipeStatus: "unknown", notes: item.notes || ""
    })),
    attachments: [],
    feedback: {unavailableData:"", unclearQuestions:"", formIssues:"", desiredFeatures:[], otherNeeds:""}
  };
}

function validState(value) {
  return value && value.schema === "nima-diner-client-intake" && value.schemaVersion === 1 &&
    value.business && typeof value.business === "object" &&
    value.answers && typeof value.answers === "object" &&
    value.answerStatus && typeof value.answerStatus === "object" &&
    Array.isArray(value.products) && Array.isArray(value.attachments) &&
    value.feedback && typeof value.feedback === "object";
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return validState(saved) ? saved : blankState();
  } catch {
    return blankState();
  }
}

let state = loadState();
let saveTimer = null;

function saveLocal() {
  clearTimeout(saveTimer);
  state.updatedAt = new Date().toISOString();
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      $("storage-status").textContent = "ذخیره خودکار روی همین دستگاه انجام شد.";
      $("storage-status").classList.remove("error");
    } catch {
      $("storage-status").textContent = "ذخیره مرورگر ناموفق بود. فایل خروجی را زودتر دریافت کنید و حجم فایل‌های ضمیمه را کاهش دهید.";
      $("storage-status").classList.add("error");
    }
  }, 350);
}

function questionAnswered(question) {
  const value = String(state.answers[question.id] || "").trim();
  const status = state.answerStatus[question.id] || "answer";
  return Boolean(value) || status === "unknown" || status === "na";
}

function questionStats() {
  let answered = 0, unknown = 0, notApplicable = 0, blank = 0;
  for (const question of QUESTIONS) {
    const value = String(state.answers[question.id] || "").trim();
    const status = state.answerStatus[question.id] || "answer";
    if (status === "unknown") unknown++;
    else if (status === "na") notApplicable++;
    else if (value) answered++;
    else blank++;
  }
  return {answered, unknown, notApplicable, blank, resolved:answered+unknown+notApplicable};
}

function addIssue(list, id, severity, category, title, evidence, recommendation, products = []) {
  list.push({id, severity, category, title, evidence, recommendation, affectedProducts:products});
}

function diagnose() {
  const issues = [];
  const backlog = [];
  const business = state.business;
  const stats = questionStats();
  const products = state.products;
  const productNames = list => list.slice(0, 8).map(item => item.name).join("، ") + (list.length > 8 ? " و " + fmt(list.length - 8) + " محصول دیگر" : "");
  const makeBacklog = (id, priority, module, title, evidence, proposedCapability, source) => {
    if (!backlog.some(item => item.id === id)) backlog.push({id, priority, module, title, evidence, proposedCapability, source});
  };

  if (!String(business.name || "").trim()) {
    addIssue(issues, "business-name-missing", "critical", "اطلاعات پایه", "نام کسب‌وکار ثبت نشده است", "فیلد نام رستوران خالی است.", "نام دقیق واحد را ثبت کنید.");
  }
  if (!String(business.city || "").trim()) {
    addIssue(issues, "business-city-missing", "high", "اطلاعات پایه", "موقعیت رستوران مشخص نیست", "شهر یا محدوده فعالیت ثبت نشده است.", "شهر و محله را وارد کنید.");
  }
  if (!business.salesStart || !business.salesEnd) {
    addIssue(issues, "sales-period-missing", "high", "داده فروش", "بازه زمانی فروش مشخص نیست", "بدون تاریخ شروع و پایان، مقایسه تعداد فروش محصولات قابل تفسیر نیست.", "یک بازه واحد و مشخص برای همه محصولات تعیین کنید.");
  } else if (business.salesStart > business.salesEnd) {
    addIssue(issues, "sales-period-invalid", "critical", "داده فروش", "ترتیب تاریخ‌های دوره فروش نادرست است", "تاریخ شروع بعد از تاریخ پایان وارد شده است.", "تاریخ‌های دوره فروش را اصلاح کنید.");
  }
  if (business.priceUnit === "unknown") {
    addIssue(issues, "pos-price-unit-unknown", "medium", "قیمت‌گذاری", "واحد پول صندوق مشخص نیست", "قیمت‌های این فرم به تومان وارد می‌شوند، اما واحد ثبت در صندوق مشخص نشده است.", "مشخص کنید صندوق قیمت را به تومان ثبت می‌کند یا ریال.");
  }
  if (business.taxDisplay === "mixed") {
    addIssue(issues, "tax-display-mixed", "high", "قیمت‌گذاری", "نمایش مالیات در منو یکپارچه نیست", "مدیر اعلام کرده است مالیات فقط به بعضی محصولات اضافه می‌شود.", "قاعده واحدی برای نمایش قیمت نهایی و مالیات تعریف کنید.");
    makeBacklog("tax-rules", "high", "قیمت‌گذاری و مالیات", "مدیریت قواعد مالیات و نمایش قیمت نهایی", "نحوه نمایش مالیات در محصولات یکسان نیست.", "تعریف قواعد مالیاتی در سطح محصول و دسته، همراه با نمایش مبلغ نهایی به مشتری.", "پاسخ مدیر");
  }
  if (business.salesExport === "no") {
    addIssue(issues, "pos-export-unavailable", "high", "داده فروش", "گزارش فروش به تفکیک محصول قابل استخراج نیست", "سیستم فعلی گزارش استاندارد محصولی ارائه نمی‌کند.", "گزارش دستی موقت تهیه کنید و محدودیت نرم‌افزار صندوق را ثبت کنید.");
    makeBacklog("pos-import", "high", "اتصال و ورود داده", "ورود داده از صندوق و فایل‌های فروش", "گزارش فروش به تفکیک محصول در دسترس نیست.", "ورود CSV/Excel با نگاشت ستون‌ها، اعتبارسنجی واحدها و ثبت خطاهای داده.", "پاسخ مدیر");
  }
  if (business.channelBreakdown === "no") {
    addIssue(issues, "channel-sales-not-separated", "medium", "داده فروش", "فروش کانال‌ها از هم تفکیک نمی‌شود", "فروش حضوری، بیرون‌بر و پلتفرم‌ها قابل تفکیک نیست.", "گزارش فروش را به تفکیک کانال سفارش تهیه کنید.");
    makeBacklog("channel-profit", "medium", "تحلیل کانال فروش", "تحلیل سودآوری کانال‌های فروش", "فروش کانال‌ها در سیستم فعلی تفکیک نمی‌شود.", "ثبت فروش، کمیسیون و هزینه بسته‌بندی به تفکیک کانال.", "پاسخ مدیر");
  }

  const missingPrice = products.filter(item => num(item.price) === null || num(item.price) <= 0);
  const unverifiedPrice = products.filter(item => !item.priceVerified);
  const missingCost = products.filter(item => num(item.cost) === null);
  const missingQty = products.filter(item => num(item.qty) === null);
  const negativeMargin = products.filter(item => num(item.price) !== null && num(item.cost) !== null && num(item.cost) > num(item.price));
  const highCost = products.filter(item => num(item.price) > 0 && num(item.cost) !== null && num(item.cost) / num(item.price) >= 0.75 && num(item.cost) <= num(item.price));
  const noRecipe = products.filter(item => ["none","not_standardized"].includes(item.recipeStatus));

  if (missingPrice.length) addIssue(issues, "product-price-missing", "high", "داده محصول", "قیمت فروش بعضی محصولات ناقص است", fmt(missingPrice.length) + " محصول: " + productNames(missingPrice), "قیمت نهایی و واحد پول هر محصول را تأیید کنید.", missingPrice.map(item => item.id));
  if (unverifiedPrice.length) addIssue(issues, "product-price-unverified", "medium", "داده محصول", "قیمت‌های اولیه هنوز تأیید نشده‌اند", fmt(unverifiedPrice.length) + " محصول از منوی آنلاین وارد شده اما مدیر قیمت آنها را تأیید نکرده است.", "قیمت‌های نمایش‌داده‌شده را با منوی فعال و صندوق تطبیق دهید.", unverifiedPrice.map(item => item.id));
  if (missingCost.length) addIssue(issues, "product-cost-missing", "high", "بهای تمام‌شده", "بهای متغیر محصولات کامل نیست", fmt(missingCost.length) + " محصول فاقد هزینه متغیر هر پرس است: " + productNames(missingCost), "هزینه مواد اولیه و هزینه‌های متغیر مستقیم هر پرس را محاسبه کنید.");
  if (missingQty.length) addIssue(issues, "product-sales-missing", "high", "داده فروش", "تعداد فروش محصولات ناقص است", fmt(missingQty.length) + " محصول فاقد تعداد فروش در دوره انتخابی است: " + productNames(missingQty), "تعداد فروش همان دوره را از صندوق استخراج کنید.");
  if (negativeMargin.length) addIssue(issues, "negative-contribution", "critical", "سودآوری محصول", "هزینه متغیر از قیمت فروش بیشتر است", "برای " + fmt(negativeMargin.length) + " محصول، هزینه متغیر از قیمت فروش بیشتر ثبت شده است: " + productNames(negativeMargin), "رسپی، مقدار مصرف، قیمت خرید و قیمت فروش را فوراً بازبینی کنید.", negativeMargin.map(item => item.id));
  if (highCost.length) addIssue(issues, "high-variable-cost-ratio", "medium", "سودآوری محصول", "نسبت هزینه متغیر به قیمت فروش بالاست", fmt(highCost.length) + " محصول نسبت هزینه متغیر به قیمت فروش ۷۵٪ یا بیشتر دارد. این فقط هشدار غربالگری است، نه حکم قطعی درباره سودآوری.", "ترکیب مواد، اندازه پرس، ضایعات و قیمت فروش را بررسی کنید.", highCost.map(item => item.id));
  if (noRecipe.length) {
    addIssue(issues, "recipe-standardization-gap", "medium", "عملیات آشپزخانه", "رسپی برخی محصولات استاندارد نیست", fmt(noRecipe.length) + " محصول فاقد رسپی استاندارد یا دارای رسپی غیرثابت است: " + productNames(noRecipe), "برای محصولات پرتکرار کارت رسپی با وزن خام، وزن پخته و دورچین تعریف کنید.");
    makeBacklog("recipe-costing", "high", "رسپی و هزینه‌یابی", "کارت رسپی و محاسبه بهای تمام‌شده", "رسپی برخی محصولات استاندارد نیست یا وجود ندارد.", "مدیریت نسخه رسپی، مواد اولیه، وزن خام/پخته، ضایعات و محاسبه خودکار هزینه هر پرس.", "پاسخ مدیر");
  }
  if (products.length && products.every(item => num(item.qty) === null)) {
    addIssue(issues, "no-product-sales-data", "critical", "داده فروش", "هیچ داده فروش محصولی وارد نشده است", "تعداد فروش برای هیچ‌یک از محصولات ثبت نشده است.", "بدون تعداد فروش، ماتریس مهندسی منو قابل محاسبه نیست.");
  }
  if (stats.blank) addIssue(issues, "questionnaire-incomplete", "info", "تکمیل پرسشنامه", "بخشی از پرسش‌ها بی‌پاسخ مانده‌اند", fmt(stats.blank) + " سؤال هنوز پاسخ یا وضعیت «ناموجود / نامرتبط» ندارد.", "در صورت نداشتن داده، وضعیت «اطلاعات در دسترس نیست» را انتخاب کنید.");

  if (String(state.feedback.unavailableData || "").trim()) {
    makeBacklog("data-access-gaps", "high", "اتصال و ورود داده", "رفع شکاف دسترسی به داده‌های عملیاتی", state.feedback.unavailableData.trim(), "تعریف مسیر ورود دستی یا اتصال به منبع داده‌ای که در حال حاضر در دسترس نیست.", "توضیح مدیر");
  }
  if (String(state.feedback.formIssues || "").trim()) {
    makeBacklog("intake-ux", "medium", "تجربه کاربری", "بهبود فرم دریافت اطلاعات", state.feedback.formIssues.trim(), "بازطراحی فیلدها، راهنمایی‌ها و اعتبارسنجی بر اساس مشکل گزارش‌شده.", "بازخورد مدیر");
  }
  if (String(state.feedback.unclearQuestions || "").trim()) {
    makeBacklog("questionnaire-clarity", "medium", "تجربه کاربری", "شفاف‌سازی پرسشنامه", state.feedback.unclearQuestions.trim(), "بازنویسی سؤال‌های مبهم و افزودن مثال یا تعریف واژه‌ها.", "بازخورد مدیر");
  }
  for (const id of state.feedback.desiredFeatures || []) {
    const feature = FEATURES.find(item => item[0] === id);
    if (feature) makeBacklog("feature-" + id, "product-request", feature[2], feature[1], "این قابلیت توسط مدیر رستوران درخواست شده است.", "نمونه اولیه قابلیت، معیار پذیرش و اولویت‌سنجی در نسخه نرم‌افزار.", "درخواست مدیر");
  }
  if (String(state.feedback.otherNeeds || "").trim()) {
    makeBacklog("other-feature-request", "product-request", "نیازهای محصول", "نیاز نرم‌افزاری جدید از سوی مشتری", state.feedback.otherNeeds.trim(), "تحلیل درخواست، تبدیل به User Story و تعریف معیار پذیرش.", "توضیح مدیر");
  }

  const severityCounts = {critical:0,high:0,medium:0,info:0};
  for (const issue of issues) severityCounts[issue.severity] = (severityCounts[issue.severity] || 0) + 1;
  const productComplete = products.filter(item => num(item.price) !== null && num(item.cost) !== null && num(item.qty) !== null).length;
  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalIssues: issues.length, ...severityCounts, softwareBacklog: backlog.length,
      totalQuestions: QUESTIONS.length, answeredQuestions: stats.answered,
      unknownQuestions: stats.unknown, notApplicableQuestions: stats.notApplicable,
      unansweredQuestions: stats.blank, productsTotal: products.length, productsComplete: productComplete
    },
    issues,
    softwareBacklog: backlog
  };
}

function renderQuestions() {
  $("questions-container").innerHTML = SECTIONS.map((section, index) => {
    const questions = QUESTIONS.filter(question => question.section === section.id);
    const resolved = questions.filter(questionAnswered).length;
    const fields = questions.map((question, qIndex) => {
      const status = state.answerStatus[question.id] || "answer";
      return '<article class="question-card">' +
        '<div class="question-head"><label for="q-' + esc(question.id) + '">' + fmt(qIndex + 1) + '. ' + esc(question.text) + '</label>' +
        '<select data-question-status="' + esc(question.id) + '" aria-label="وضعیت پاسخ"><option value="answer" ' + (status === "answer" ? "selected" : "") + '>پاسخ می‌دهم</option><option value="unknown" ' + (status === "unknown" ? "selected" : "") + '>اطلاعات در دسترس نیست</option><option value="na" ' + (status === "na" ? "selected" : "") + '>به کسب‌وکار ما مربوط نیست</option></select></div>' +
        '<textarea id="q-' + esc(question.id) + '" data-question="' + esc(question.id) + '" rows="2" placeholder="پاسخ را اینجا بنویسید؛ در صورت نداشتن داده، وضعیت بالا را تغییر دهید.">' + esc(state.answers[question.id] || "") + '</textarea>' +
        '</article>';
    }).join("");
    return '<details class="section-card" ' + (index === 0 ? "open" : "") + '><summary><span>' + esc(section.title) + '</span><small>' + fmt(resolved) + ' از ' + fmt(questions.length) + ' تکمیل‌شده</small></summary><p class="section-owner">مسئول پیشنهادی: ' + esc(section.owner) + '</p><div class="question-list">' + fields + '</div></details>';
  }).join("");
}

function renderProducts() {
  $("products-container").innerHTML = state.products.map((item, index) =>
    '<details class="product-card"><summary><span><strong>' + esc(item.name) + '</strong><small>' + esc(item.category) + '</small></span><small>قیمت اولیه: ' + fmt(num(item.price) || 0) + ' تومان</small></summary>' +
    '<p class="product-description">' + esc(item.description || "توضیحات تکمیلی ثبت نشده است.") + '</p>' +
    '<div class="product-grid">' +
    '<label>قیمت فروش فعلی (تومان)<input type="text" inputmode="decimal" data-product="' + index + '" data-product-field="price" value="' + esc(item.price) + '"></label>' +
    '<label>بهای متغیر هر پرس (تومان)<input type="text" inputmode="decimal" data-product="' + index + '" data-product-field="cost" value="' + esc(item.cost) + '" placeholder="اگر محاسبه نشده، خالی بگذارید"></label>' +
    '<label>تعداد فروش در دوره انتخابی<input type="text" inputmode="numeric" data-product="' + index + '" data-product-field="qty" value="' + esc(item.qty) + '" placeholder="تعداد"></label>' +
    '<label>وزن یا حجم هر واحد<input type="text" inputmode="decimal" data-product="' + index + '" data-product-field="weight" value="' + esc(item.weight) + '" placeholder="مثلاً ۳۵۰ گرم یا ۳۳۰ میلی‌لیتر"></label>' +
    '<label>گروه مقایسه<input type="text" data-product="' + index + '" data-product-field="group" value="' + esc(item.group) + '"></label>' +
    '<label>وضعیت رسپی<select data-product="' + index + '" data-product-field="recipeStatus"><option value="unknown" ' + (item.recipeStatus === "unknown" ? "selected" : "") + '>مشخص نیست</option><option value="standardized" ' + (item.recipeStatus === "standardized" ? "selected" : "") + '>رسپی استاندارد داریم</option><option value="not_standardized" ' + (item.recipeStatus === "not_standardized" ? "selected" : "") + '>رسپی ثابت نیست</option><option value="none" ' + (item.recipeStatus === "none" ? "selected" : "") + '>رسپی مکتوب نداریم</option></select></label>' +
    '</div><label class="verify-price"><input type="checkbox" data-product="' + index + '" data-product-field="priceVerified" ' + (item.priceVerified ? "checked" : "") + '> قیمت این محصول را با منوی فعال و صندوق تطبیق داده‌ام.</label>' +
    '<label>توضیح یا ابهام درباره این محصول<textarea rows="2" data-product="' + index + '" data-product-field="notes">' + esc(item.notes || "") + '</textarea></label>' +
    '</details>'
  ).join("");
}

function renderFeatures() {
  $("feature-list").innerHTML = FEATURES.map(item =>
    '<label class="feature-option"><input type="checkbox" data-feature="' + item[0] + '" ' + (state.feedback.desiredFeatures.includes(item[0]) ? "checked" : "") + '><span>' + esc(item[1]) + '</span></label>'
  ).join("");
}

function renderAttachments() {
  const total = state.attachments.reduce((sum, item) => sum + (item.size || 0), 0);
  $("attachments-list").innerHTML = state.attachments.length
    ? state.attachments.map(item => '<div class="file-row"><span>' + esc(item.name) + '</span><small>' + fmt(Math.round((item.size || 0) / 1024)) + ' کیلوبایت</small></div>').join("")
    : '<p class="muted">فایلی ضمیمه نشده است.</p>';
  $("attachment-summary").textContent = fmt(state.attachments.length) + " فایل · " + fmt(Math.round(total / 1024)) + " کیلوبایت";
}

function renderDiagnosticsPreview() {
  const diagnostics = diagnose();
  const summary = diagnostics.summary;
  $("diagnostic-preview").innerHTML =
    '<div class="metrics">' +
    '<div class="metric"><span>مسائل شناسایی‌شده</span><strong>' + fmt(summary.totalIssues) + '</strong></div>' +
    '<div class="metric"><span>موارد بحرانی</span><strong class="bad">' + fmt(summary.critical) + '</strong></div>' +
    '<div class="metric"><span>نیازهای نرم‌افزاری</span><strong>' + fmt(summary.softwareBacklog) + '</strong></div>' +
    '<div class="metric"><span>پرسش‌های تعیین‌تکلیف‌شده</span><strong>' + fmt(summary.answeredQuestions + summary.unknownQuestions + summary.notApplicableQuestions) + ' / ' + fmt(summary.totalQuestions) + '</strong></div>' +
    '</div>' +
    (diagnostics.issues.length ? '<ul class="issue-preview">' + diagnostics.issues.slice(0, 6).map(issue => '<li><b>' + esc(issue.title) + '</b><small>' + esc(issue.evidence) + '</small></li>').join("") + '</ul>' : '<p class="good">در حال حاضر خطای ساختاری آشکاری شناسایی نشده است؛ کامل‌بودن داده‌ها را در خروجی نهایی بررسی کنید.</p>') +
    '<p class="muted">این بررسی خودکار، خطاهای ورودی و شکاف داده را پیدا می‌کند؛ جایگزین بررسی مالی و عملیاتی مشاور نیست.</p>';
  const stats = questionStats();
  const productComplete = state.products.filter(item => num(item.price) !== null && num(item.cost) !== null && num(item.qty) !== null).length;
  $("progress-label").textContent = fmt(stats.resolved) + " از " + fmt(QUESTIONS.length) + " سؤال تعیین‌تکلیف‌شده · " + fmt(productComplete) + " محصول دارای قیمت، هزینه و فروش";
  $("progress-bar").value = stats.resolved;
  $("progress-bar").max = QUESTIONS.length;
}

function renderAll() {
  renderQuestions();
  renderProducts();
  renderFeatures();
  renderAttachments();
  renderDiagnosticsPreview();
  for (const input of document.querySelectorAll("[data-business]")) {
    const key = input.dataset.business;
    if (input.type === "checkbox") input.checked = Boolean(state.business[key]);
    else input.value = state.business[key] ?? "";
  }
  for (const input of document.querySelectorAll("[data-feedback]")) {
    const key = input.dataset.feedback;
    input.value = state.feedback[key] ?? "";
  }
}

function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

async function addAttachments(files) {
  let total = state.attachments.reduce((sum, item) => sum + (item.size || 0), 0);
  for (const file of files) {
    if (file.size > FILE_LIMIT || total + file.size > TOTAL_FILE_LIMIT) {
      alert("سقف هر فایل ۱ مگابایت و سقف مجموع فایل‌ها ۲٫۳ مگابایت است. فایل بزرگ‌تر را فشرده کنید یا جداگانه ارسال کنید.");
      continue;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    state.attachments.push({name:file.name, type:file.type || "application/octet-stream", size:file.size, base64:bytesToBase64(bytes)});
    total += file.size;
  }
  renderAttachments();
  renderDiagnosticsPreview();
  saveLocal();
}

function downloadBlob(filename, body, mime) {
  const url = URL.createObjectURL(new Blob([body], {type:mime}));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function safeFilename(value) {
  return String(value || "restaurant").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "-").slice(0, 60);
}

function buildExport() {
  state.updatedAt = new Date().toISOString();
  const diagnostics = diagnose();
  return {...state, diagnostics, exportedAt:new Date().toISOString()};
}

function exportJson() {
  if (!String(state.business.name || "").trim()) {
    alert("لطفاً دست‌کم نام رستوران را وارد کنید.");
    $("business-name").focus();
    return;
  }
  const payload = buildExport();
  if (payload.diagnostics.summary.unansweredQuestions > 0) {
    const ok = confirm(fmt(payload.diagnostics.summary.unansweredQuestions) + " سؤال هنوز بی‌پاسخ است. خروجی ناقص دریافت شود؟ برای داده‌های ناموجود از گزینه مخصوص آن استفاده کنید.");
    if (!ok) return;
  }
  const filename = safeFilename(state.business.name) + "-menu-intake.json";
  downloadBlob(filename, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
  $("storage-status").textContent = "خروجی ساختاریافته آماده شد. فایل را از مسیر امن برای مشاور ارسال کنید.";
}

function csvCell(value) {
  return '"' + String(value ?? "").replace(/"/g, '""') + '"';
}

function exportProductsCsv() {
  const rows = [["شناسه","نام محصول","دسته","گروه مقایسه","قیمت فروش تومان","بهای متغیر تومان","تعداد فروش","وزن/حجم","رسپی","قیمت تأیید شده","یادداشت"]];
  for (const item of state.products) rows.push([item.id,item.name,item.category,item.group,item.price,item.cost,item.qty,item.weight,item.recipeStatus,item.priceVerified ? "بله" : "خیر",item.notes]);
  const csv = "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n");
  downloadBlob(safeFilename(state.business.name) + "-menu-products.csv", csv, "text/csv;charset=utf-8");
}

function reportHtml(payload) {
  const issueRows = payload.diagnostics.issues.map(issue =>
    '<tr><td>' + esc(issue.severity) + '</td><td>' + esc(issue.category) + '</td><td>' + esc(issue.title) + '</td><td>' + esc(issue.evidence) + '</td><td>' + esc(issue.recommendation) + '</td></tr>'
  ).join("");
  const backlogRows = payload.diagnostics.softwareBacklog.map(item =>
    '<tr><td>' + esc(item.priority) + '</td><td>' + esc(item.module) + '</td><td>' + esc(item.title) + '</td><td>' + esc(item.evidence) + '</td><td>' + esc(item.proposedCapability) + '</td></tr>'
  ).join("");
  const answerSections = SECTIONS.map(section => {
    const rows = QUESTIONS.filter(q => q.section === section.id).map(q => {
      const value = String(payload.answers[q.id] || "").trim();
      const status = payload.answerStatus[q.id] || "answer";
      const label = status === "unknown" ? "اطلاعات موجود نیست" : status === "na" ? "نامرتبط" : value || "بی‌پاسخ";
      return '<tr><td>' + esc(q.text) + '</td><td>' + esc(label) + '</td></tr>';
    }).join("");
    return '<h3>' + esc(section.title) + '</h3><table><thead><tr><th>پرسش</th><th>پاسخ / وضعیت</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }).join("");
  const productRows = payload.products.map(item =>
    '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.group) + '</td><td>' + esc(item.price) + '</td><td>' + esc(item.cost) + '</td><td>' + esc(item.qty) + '</td><td>' + esc(item.weight) + '</td><td>' + esc(item.recipeStatus) + '</td></tr>'
  ).join("");
  return '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>گزارش دریافت اطلاعات - ' + esc(payload.business.name) + '</title><style>body{font:13px/1.9 Tahoma,sans-serif;color:#222;margin:28px}h1{font-size:22px}h2{margin-top:30px;border-bottom:2px solid #d5b52b;padding-bottom:6px}h3{margin-top:22px}table{width:100%;border-collapse:collapse;margin:10px 0 20px;page-break-inside:auto}tr{page-break-inside:avoid}th,td{border:1px solid #ddd;padding:7px;text-align:right;vertical-align:top}th{background:#f2f0e8}.meta{background:#f8f6ed;padding:12px;border-radius:8px}.muted{color:#666}@media print{body{margin:12mm}}</style><body><h1>فرم دریافت اطلاعات و تشخیص مهندسی منو</h1><div class="meta"><b>رستوران:</b> ' + esc(payload.business.name) + '<br><b>شهر:</b> ' + esc(payload.business.city) + '<br><b>مدیر:</b> ' + esc(payload.business.manager) + '<br><b>کد پرونده:</b> ' + esc(payload.caseId) + '<br><b>دوره فروش:</b> ' + esc(payload.business.salesStart) + ' تا ' + esc(payload.business.salesEnd) + '<br><b>تاریخ خروجی:</b> ' + esc(payload.exportedAt) + '</div><h2>خلاصه کنترل داده</h2><p>پرسش‌های تعیین‌تکلیف‌شده: ' + fmt(payload.diagnostics.summary.answeredQuestions + payload.diagnostics.summary.unknownQuestions + payload.diagnostics.summary.notApplicableQuestions) + ' از ' + fmt(payload.diagnostics.summary.totalQuestions) + '</p><p>مسائل: ' + fmt(payload.diagnostics.summary.totalIssues) + ' · بحرانی: ' + fmt(payload.diagnostics.summary.critical) + ' · نیازهای نرم‌افزاری: ' + fmt(payload.diagnostics.summary.softwareBacklog) + '</p><h2>مسائل و خطاهای شناسایی‌شده</h2><table><thead><tr><th>شدت</th><th>حوزه</th><th>مسئله</th><th>شواهد</th><th>اقدام پیشنهادی</th></tr></thead><tbody>' + issueRows + '</tbody></table><h2>نیازمندی‌های نرم‌افزار مهندسی منو</h2><table><thead><tr><th>اولویت</th><th>ماژول</th><th>نیاز</th><th>شواهد</th><th>قابلیت پیشنهادی</th></tr></thead><tbody>' + backlogRows + '</tbody></table><h2>اطلاعات محصولات</h2><table><thead><tr><th>محصول</th><th>گروه</th><th>قیمت تومان</th><th>هزینه متغیر</th><th>فروش دوره</th><th>وزن/حجم</th><th>وضعیت رسپی</th></tr></thead><tbody>' + productRows + '</tbody></table><h2>پرسشنامه و پاسخ‌ها</h2>' + answerSections + '<h2>بازخورد درباره فرم و نیازهای دیگر</h2><p><b>داده‌های غیرقابل‌دسترسی:</b> ' + esc(payload.feedback.unavailableData) + '</p><p><b>پرسش‌های نامفهوم:</b> ' + esc(payload.feedback.unclearQuestions) + '</p><p><b>مشکلات فرم:</b> ' + esc(payload.feedback.formIssues) + '</p><p><b>نیازهای دیگر:</b> ' + esc(payload.feedback.otherNeeds) + '</p></body></html>';
}

function printReport() {
  const payload = buildExport();
  const win = window.open("", "_blank");
  if (!win) {
    alert("مرورگر پنجره گزارش را مسدود کرد. اجازه بازشدن پنجره را بدهید و دوباره تلاش کنید.");
    return;
  }
  win.document.open();
  win.document.write(reportHtml(payload));
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}

function resetForm() {
  if (!confirm("تمام پاسخ‌ها و فایل‌های ذخیره‌شده در این مرورگر پاک می‌شوند. پیش از پاک‌کردن، خروجی بگیرید. ادامه می‌دهید؟")) return;
  state = blankState();
  localStorage.removeItem(STORAGE_KEY);
  renderAll();
  $("storage-status").textContent = "فرم پاک شد و از نو آماده است.";
}

function bindEvents() {
  $("intake-form").addEventListener("submit", event => {
    event.preventDefault();
    exportJson();
  });
  $("intake-form").addEventListener("input", event => {
    const el = event.target;
    if (el.dataset.business) state.business[el.dataset.business] = el.value;
    if (el.dataset.question) state.answers[el.dataset.question] = el.value;
    if (el.dataset.product !== undefined && el.dataset.productField) {
      state.products[Number(el.dataset.product)][el.dataset.productField] = el.value;
    }
    if (el.dataset.feedback) state.feedback[el.dataset.feedback] = el.value;
    renderDiagnosticsPreview();
    saveLocal();
  });
  $("intake-form").addEventListener("change", event => {
    const el = event.target;
    if (el.dataset.business) state.business[el.dataset.business] = el.value;
    if (el.dataset.questionStatus) state.answerStatus[el.dataset.questionStatus] = el.value;
    if (el.dataset.product !== undefined && el.dataset.productField) {
      const item = state.products[Number(el.dataset.product)];
      item[el.dataset.productField] = el.type === "checkbox" ? el.checked : el.value;
    }
    if (el.dataset.feature) {
      const chosen = new Set(state.feedback.desiredFeatures || []);
      if (el.checked) chosen.add(el.dataset.feature);
      else chosen.delete(el.dataset.feature);
      state.feedback.desiredFeatures = [...chosen];
    }
    if (el.id === "attachment-input") void addAttachments([...el.files]);
    renderDiagnosticsPreview();
    saveLocal();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "print") printReport();
    if (button.dataset.action === "csv") exportProductsCsv();
    if (button.dataset.action === "reset") resetForm();
  });
  window.addEventListener("beforeunload", () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  });
}

function boot() {
  renderAll();
  bindEvents();
  $("storage-status").textContent = "پاسخ‌های قبلی همین مرورگر بازیابی شدند؛ ذخیره خودکار فعال است.";
}

boot();
