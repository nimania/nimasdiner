import { num, analysis } from "../../engine.mjs";
import { SECTIONS, QUESTIONS, MENU_ITEMS } from "../data.mjs";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "nimasdiner_georgian_case_v1";
const ITERATIONS = 600000;
const fmt = value => Number.isFinite(value) ? value.toLocaleString("fa-IR", {maximumFractionDigits:2}) : "—";
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const money = value => { const amount = typeof value === "number" ? value : num(value); return amount === null || !Number.isFinite(amount) ? "—" : fmt(amount) + " تومان"; };
let vault = null;
let cryptoKey = null;
let salt = null;
let activeTab = "overview";
let activeSection = SECTIONS[0].id;
let saveTimer = null;

const TASKS = [
  "دریافت خروجی فروش ۳۰ روزه به تفکیک محصول",
  "دریافت خروجی فروش ۹۰ روزه و تفکیک کانال سفارش",
  "دریافت کارت رسپی و وزن استاندارد تمام محصولات",
  "دریافت قیمت خرید و فاکتور مواد اولیه",
  "تطبیق قیمت رول‌های ۳، ۶ و ۹ تکه با کباب تکی",
  "تأیید وزن و ترکیب اجاخوری و سینی‌های اشتراکی",
  "بررسی واحد پول و وضعیت ارزش افزوده محصولات",
  "دریافت هزینه بسته‌بندی و کمیسیون سفارش آنلاین",
  "دریافت گزارش ضایعات و افت وزن",
  "دریافت عکس واقعی محصولات و تأیید مالک",
  "تأیید منوی اصلاح‌شده پیش از انتشار"
];

function blankCase() {
  return {
    version: 1,
    meta: {
      name: "رستوران گرجی",
      city: "",
      code: "GEO-2026-001",
      menuUrl: "https://imenu.inoti.com/client/gorji",
      createdAt: new Date().toISOString()
    },
    answers: {},
    items: MENU_ITEMS.map(item => ({...item, price:String(item.price), cost:"", qty:"", weight:""})),
    tasks: TASKS.map(title => ({title, done:false})),
    docs: [],
    notes: "",
    report: "",
    diagnostics: null,
    softwareBacklog: [],
    updatedAt: new Date().toISOString()
  };
}

function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function deriveKey(password, keySalt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    {name:"PBKDF2", salt:keySalt, iterations:ITERATIONS, hash:"SHA-256"},
    material,
    {name:"AES-GCM", length:256},
    false,
    ["encrypt","decrypt"]
  );
}

function setStatus(message, error = false) {
  $("status").textContent = message;
  $("status").classList.toggle("error", error);
}

function storedEnvelope() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); }
  catch { return null; }
}

function showGate(message = "") {
  $("gate").hidden = false;
  $("workspace").hidden = true;
  $("gate-message").textContent = message;
  const exists = Boolean(storedEnvelope());
  $("create-form").hidden = exists;
  $("unlock-form").hidden = !exists;
  $("new-pass").value = "";
  $("confirm-pass").value = "";
  $("unlock-pass").value = "";
}

function validateCase(value) {
  if (!value || value.version !== 1 || !value.meta || typeof value.meta !== "object" ||
      !value.answers || typeof value.answers !== "object" || !Array.isArray(value.items) ||
      !Array.isArray(value.tasks) || !Array.isArray(value.docs) || value.items.length > 200 ||
      value.tasks.length > 200 || value.docs.length > 25 ||
      !value.items.every(item => item && typeof item.name === "string" && typeof item.group === "string") ||
      !value.tasks.every(task => task && typeof task.title === "string" && typeof task.done === "boolean") ||
      !value.docs.every(doc => doc && typeof doc.name === "string" && typeof doc.base64 === "string") ||
      typeof value.notes !== "string" || typeof value.report !== "string") {
    throw new Error("ساختار پرونده معتبر نیست.");
  }
  return value;
}

async function persist() {
  if (!vault || !cryptoKey || !salt) return false;
  clearTimeout(saveTimer);
  try {
    vault.updatedAt = new Date().toISOString();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = new Uint8Array(await crypto.subtle.encrypt(
      {name:"AES-GCM", iv},
      cryptoKey,
      new TextEncoder().encode(JSON.stringify(vault))
    ));
    const envelope = {
      format: "nima-georgian-case-aesgcm-v1",
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      data: bytesToBase64(cipher)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    setStatus("ذخیره محلیِ رمزگذاری‌شده · " + new Date().toLocaleTimeString("fa-IR", {hour:"2-digit",minute:"2-digit"}));
    return true;
  } catch (error) {
    setStatus("ذخیره انجام نشد؛ فضای مرورگر ممکن است پر شده باشد. پشتیبان بگیرید.", true);
    return false;
  }
}

function markDirty() {
  if (!vault) return;
  vault.updatedAt = new Date().toISOString();
  setStatus("تغییرات در صف ذخیره...");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { void persist(); }, 500);
  updateProgress();
}

function enterWorkspace() {
  $("gate").hidden = true;
  $("workspace").hidden = false;
  $("case-heading").textContent = vault.meta.name || "پرونده گرجی";
  renderAll();
  setStatus("صندوق باز است؛ ذخیره‌سازی محلی و رمزگذاری‌شده فعال است.");
}

async function createVault(event) {
  event.preventDefault();
  const password = $("new-pass").value;
  if (password.length < 12) {
    $("gate-message").textContent = "گذرواژه باید دست‌کم ۱۲ نویسه داشته باشد.";
    return;
  }
  if (password !== $("confirm-pass").value) {
    $("gate-message").textContent = "تکرار گذرواژه یکسان نیست.";
    return;
  }
  try {
    salt = crypto.getRandomValues(new Uint8Array(16));
    cryptoKey = await deriveKey(password, salt);
    vault = blankCase();
    await persist();
    if (!storedEnvelope()) throw new Error("ذخیره‌سازی در دسترس نیست.");
    enterWorkspace();
  } catch (error) {
    vault = null;
    cryptoKey = null;
    salt = null;
    $("gate-message").textContent = "ساخت صندوق ممکن نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.";
  }
}

async function unlockVault(event) {
  event.preventDefault();
  const envelope = storedEnvelope();
  if (!envelope || envelope.format !== "nima-georgian-case-aesgcm-v1") {
    $("gate-message").textContent = "صندوق محلی پیدا نشد یا قالب آن معتبر نیست.";
    return;
  }
  $("gate-message").textContent = "در حال بازکردن صندوق...";
  try {
    const nextSalt = base64ToBytes(envelope.salt);
    const nextKey = await deriveKey($("unlock-pass").value, nextSalt);
    const plain = await crypto.subtle.decrypt(
      {name:"AES-GCM", iv:base64ToBytes(envelope.iv)},
      nextKey,
      base64ToBytes(envelope.data)
    );
    vault = validateCase(JSON.parse(new TextDecoder().decode(plain)));
    salt = nextSalt;
    cryptoKey = nextKey;
    enterWorkspace();
  } catch (error) {
    vault = null;
    cryptoKey = null;
    salt = null;
    $("gate-message").textContent = "گذرواژه نادرست است یا فایل صندوق آسیب دیده است.";
  }
}

function downloadFile(filename, body, mime) {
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
  return String(value || "georgian-case").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "-").slice(0, 70);
}

async function exportBackup() {
  const saved = await persist();
  if (!saved) return;
  const envelope = localStorage.getItem(STORAGE_KEY);
  if (!envelope) {
    setStatus("پشتیبان ساخته نشد؛ ابتدا ذخیره را بررسی کنید.", true);
    return;
  }
  downloadFile("georgian-case-encrypted-backup.json", envelope, "application/json;charset=utf-8");
}

function importBackup(file) {
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) {
    setStatus("حجم فایل پشتیبان بیش از حد مجاز است.", true);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const envelope = JSON.parse(String(reader.result || ""));
      if (envelope.format !== "nima-georgian-case-aesgcm-v1" ||
          typeof envelope.salt !== "string" || typeof envelope.iv !== "string" ||
          typeof envelope.data !== "string") throw new Error("invalid envelope");
      if (!confirm("پشتیبان واردشده جایگزین صندوق این مرورگر می‌شود. ادامه می‌دهید؟")) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
      vault = null;
      cryptoKey = null;
      salt = null;
      showGate("پشتیبان رمزگذاری‌شده وارد شد. با گذرواژه همان فایل، صندوق را باز کنید.");
    } catch (error) {
      setStatus("فایل پشتیبان معتبر نیست.", true);
    }
  };
  reader.readAsText(file);
}

async function importIntake(file) {
  if (!file) return;
  if (file.size > 8 * 1024 * 1024) {
    setStatus("حجم فایل پاسخ بیش از حد مجاز است.", true);
    return;
  }
  try {
    const payload = JSON.parse(await file.text());
    if (payload.schema !== "nima-diner-client-intake" || payload.schemaVersion !== 1 ||
        !payload.business || !payload.answers || !Array.isArray(payload.products) ||
        !Array.isArray(payload.attachments)) throw new Error("invalid intake");
    if (!confirm("پاسخ مدیر رستوران وارد و جایگزین اطلاعات فعلی این صندوق می‌شود. پیش از ادامه از پرونده فعلی پشتیبان بگیرید. ادامه می‌دهید؟")) return;
    const imported = blankCase();
    imported.meta = {
      name: String(payload.business.name || "رستوران گرجی"),
      city: String(payload.business.city || ""),
      code: String(payload.caseId || "GEO-2026-001"),
      menuUrl: String(payload.business.menuUrl || ""),
      createdAt: String(payload.createdAt || new Date().toISOString())
    };
    imported.answers = payload.answers;
    imported.items = payload.products.map(item => {
      const base = MENU_ITEMS.find(entry => entry.id === item.id) || {};
      return {
        ...base, ...item,
        price: item.price === null || item.price === undefined ? "" : String(item.price),
        cost: item.cost === null || item.cost === undefined ? "" : String(item.cost),
        qty: item.qty === null || item.qty === undefined ? "" : String(item.qty),
        weight: item.weight === null || item.weight === undefined ? "" : String(item.weight),
        notes: String(item.notes || ""),
        description: String(item.description || "")
      };
    });
    imported.docs = payload.attachments;
    imported.diagnostics = payload.diagnostics || null;
    imported.softwareBacklog = payload.diagnostics && Array.isArray(payload.diagnostics.softwareBacklog)
      ? payload.diagnostics.softwareBacklog : [];
    imported.notes = [
      "ورودی از فرم یکپارچه مدیر رستوران",
      "تاریخ ارسال: " + String(payload.exportedAt || "ثبت نشده"),
      "نرم‌افزار صندوق: " + String(payload.business.posName || "ثبت نشده"),
      "داده‌های غیرقابل‌دسترسی: " + String(payload.feedback && payload.feedback.unavailableData || ""),
      "مشکلات فرم: " + String(payload.feedback && payload.feedback.formIssues || "")
    ].join("\n");
    validateCase(imported);
    const previous = vault;
    vault = imported;
    const saved = await persist();
    if (!saved) {
      vault = previous;
      setStatus("ورود انجام شد اما ذخیره صندوق ناموفق بود؛ پرونده قبلی حفظ شد.", true);
      return;
    }
    activeTab = "diagnostics";
    renderAll();
    setStatus("پاسخ مدیر وارد شد؛ " + fmt(vault.items.length) + " محصول و " + fmt(vault.docs.length) + " فایل دریافت شد.");
  } catch (error) {
    setStatus("فایل خروجی معتبر نیست یا ساختار آن پشتیبانی نمی‌شود.", true);
  }
}

function answeredCount() {
  return QUESTIONS.filter(question => String(vault.answers[question.id] || "").trim()).length;
}

function updateProgress() {
  const progress = $("global-progress");
  if (progress && vault) {
    const count = answeredCount();
    progress.textContent = fmt(count) + " از " + fmt(QUESTIONS.length) + " پاسخ";
  }
  const sectionProgress = $("section-progress");
  if (sectionProgress && vault) {
    const questions = QUESTIONS.filter(question => question.section === activeSection);
    const count = questions.filter(question => String(vault.answers[question.id] || "").trim()).length;
    sectionProgress.textContent = fmt(count) + " از " + fmt(questions.length) + " پاسخ این بخش";
  }
}

function metric(label, value, hint) {
  return '<article class="metric"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong><small>' + esc(hint || "") + '</small></article>';
}

function renderOverview() {
  const answered = answeredCount();
  const costCount = vault.items.filter(item => num(item.cost) !== null).length;
  const salesCount = vault.items.filter(item => num(item.qty) !== null).length;
  const completedTasks = vault.tasks.filter(task => task.done).length;
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">CASE PROFILE</p><h2>مشخصات پرونده</h2></div><span class="pill">GEO-2026-001</span></div>' +
    '<div class="grid">' +
    '<label>نام کسب‌وکار<input data-meta="name" value="' + esc(vault.meta.name) + '"></label>' +
    '<label>شهر / محدوده<input data-meta="city" value="' + esc(vault.meta.city) + '" placeholder="شهر و محله"></label>' +
    '<label>کد پرونده<input data-meta="code" value="' + esc(vault.meta.code) + '"></label>' +
    '<label>نشانی منوی آنلاین<input data-meta="menuUrl" value="' + esc(vault.meta.menuUrl) + '"></label>' +
    '</div></section>' +
    '<section class="metrics">' +
    metric("پرسشنامه", fmt(answered) + " / " + fmt(QUESTIONS.length), "پاسخ‌های ثبت‌شده") +
    metric("اطلاعات بهای تمام‌شده", fmt(costCount) + " / " + fmt(vault.items.length), "محصول دارای هزینه متغیر") +
    metric("اطلاعات فروش", fmt(salesCount) + " / " + fmt(vault.items.length), "محصول دارای تعداد فروش") +
    metric("اسناد", fmt(vault.docs.length), "فایل‌های ضمیمه‌شده") +
    metric("وظایف", fmt(completedTasks) + " / " + fmt(vault.tasks.length), "اقدامات تکمیل‌شده") +
    '</section>' +
    '<section class="panel"><div class="panel-head"><h2>وضعیت فعلی پروژه</h2><span class="pill">مرحله تشخیص</span></div>' +
    '<p>این پرونده برای بررسی منوی آنلاین رستوران گرجی، جمع‌آوری داده‌های عملیاتی و مالی، محاسبه سود مشارکتی و طراحی نسخه اصلاح‌شده منو ساخته شده است.</p>' +
    '<div class="notice"><strong>مبنای اولیه:</strong> ۳۴ محصول و قیمت‌های مشاهده‌شده در منوی آنلاین. قیمت‌ها به تومان تبدیل شده‌اند؛ پیش از تحلیل نهایی باید با صندوق و فاکتورهای جاری تطبیق داده شوند.</div>' +
    '<div class="actions"><button class="primary" data-tab="questionnaire">شروع پرسشنامه</button><button data-tab="menu">تکمیل فروش و بهای تمام‌شده</button><button data-tab="docs">افزودن اسناد</button></div>' +
    '<p class="muted">آخرین ذخیره: ' + esc(vault.updatedAt ? new Date(vault.updatedAt).toLocaleString("fa-IR") : "هنوز ثبت نشده") + '</p></section>';
}

function renderQuestionnaire() {
  const section = SECTIONS.find(item => item.id === activeSection) || SECTIONS[0];
  const questions = QUESTIONS.filter(question => question.section === section.id);
  const count = questions.filter(question => String(vault.answers[question.id] || "").trim()).length;
  const nav = '<div class="section-nav">' + SECTIONS.map(item =>
    '<button data-section="' + item.id + '" class="' + (item.id === section.id ? "active" : "") + '">' + esc(item.title) + '</button>'
  ).join("") + '</div>';
  const fields = questions.map((question, index) =>
    '<article class="question-card"><div class="question-title"><b>' + fmt(index + 1) + '. ' + esc(question.text) + '</b><small>' + esc(question.owner) + '</small></div>' +
    '<textarea rows="2" data-answer="' + question.id + '" placeholder="پاسخ را وارد کنید؛ اگر داده موجود نیست، بنویسید: اطلاعات موجود نیست.">' +
    esc(vault.answers[question.id] || "") + '</textarea></article>'
  ).join("");
  return nav + '<section class="panel"><div class="panel-head"><div><p class="eyebrow">QUESTIONNAIRE</p><h2>' + esc(section.title) + '</h2><p class="muted">مسئول تکمیل: ' + esc(section.owner) + '</p></div><span id="section-progress" class="pill">' + fmt(count) + " از " + fmt(questions.length) + " پاسخ این بخش</span></div>" +
    '<p class="muted">پاسخ ناقص مانع ادامه کار نیست. در موارد نامشخص، حدس نزنید؛ نبود داده را ثبت کنید.</p><div class="question-list">' + fields + '</div></section>';
}

function renderMenu() {
  const results = analysis(vault.items);
  const rows = vault.items.map((item, index) => {
    const result = results.get(index);
    const margin = num(item.price) !== null && num(item.cost) !== null ? num(item.price) - num(item.cost) : null;
    return '<tr><td><strong>' + esc(item.name) + '</strong><small>' + esc(item.category) + '</small></td>' +
      '<td><input aria-label="گروه مقایسه" data-item="' + index + '" data-field="group" value="' + esc(item.group) + '"></td>' +
      '<td><input aria-label="قیمت فروش تومان" inputmode="decimal" data-item="' + index + '" data-field="price" value="' + esc(item.price) + '"><small>منبع: ' + fmt(item.sourcePriceRial) + ' ریال</small></td>' +
      '<td><input aria-label="هزینه متغیر تومان" inputmode="decimal" data-item="' + index + '" data-field="cost" value="' + esc(item.cost) + '"></td>' +
      '<td><input aria-label="تعداد فروش" inputmode="numeric" data-item="' + index + '" data-field="qty" value="' + esc(item.qty) + '"></td>' +
      '<td><input aria-label="وزن پرس" data-item="' + index + '" data-field="weight" value="' + esc(item.weight) + '" placeholder="گرم"></td>' +
      '<td>' + money(margin) + '<small>' + esc(result ? result.kind : "داده ناکافی") + '</small></td>' +
      '<td><details><summary>یادداشت</summary><textarea data-item="' + index + '" data-field="notes" rows="3">' + esc(item.notes || "") + '</textarea><textarea data-item="' + index + '" data-field="description" rows="3" placeholder="شرح ترکیبات">' + esc(item.description || "") + '</textarea><button data-remove-item="' + index + '" class="danger-btn">حذف محصول</button></details></td></tr>';
  }).join("");
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">MENU INVENTORY</p><h2>فهرست پایه محصولات و قیمت‌ها</h2></div><span class="pill">' + fmt(vault.items.length) + ' محصول</span></div>' +
    '<div class="notice">قیمت‌های اولیه از منوی آنلاین برداشت و از ریال به تومان تبدیل شده‌اند. ستون هزینه متغیر و تعداد فروش خالی است تا با داده واقعی تکمیل شود. گروه مقایسه را فقط برای محصولات هم‌ماهیت یکسان نگه دارید.</div>' +
    '<div class="actions"><button class="primary" data-act="add-item">افزودن محصول</button><button data-tab="analysis">مشاهده تحلیل ماتریس</button></div>' +
    '<div class="table-wrap"><table><thead><tr><th>محصول / دسته</th><th>گروه مقایسه</th><th>قیمت فعلی</th><th>هزینه متغیر</th><th>فروش دوره</th><th>وزن پرس</th><th>مشارکت / طبقه</th><th>یادداشت</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="muted">مبالغ به تومان‌اند. هزینه متغیر باید شامل مواد اولیه و سایر هزینه‌های متغیر مستقیم هر پرس باشد؛ سربار ثابت را در این ستون وارد نکنید.</p></section>';
}

function renderTasks() {
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">PROJECT CHECKLIST</p><h2>درخواست اطلاعات و وظایف</h2></div><span class="pill">' + fmt(vault.tasks.filter(task => task.done).length) + ' از ' + fmt(vault.tasks.length) + ' انجام‌شده</span></div>' +
    vault.tasks.map((task, index) => '<label class="task"><input type="checkbox" data-task="' + index + '" ' + (task.done ? "checked" : "") + '><span>' + esc(task.title) + '</span></label>').join("") +
    '<div class="actions"><input id="new-task" placeholder="وظیفه تازه"><button data-act="add-task">افزودن وظیفه</button></div></section>';
}

function renderDocs() {
  const total = vault.docs.reduce((sum, doc) => sum + (doc.size || 0), 0);
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">CASE DOCUMENTS</p><h2>اسناد و فایل‌های پرونده</h2></div><span class="pill">' + fmt(vault.docs.length) + ' فایل</span></div>' +
    '<div class="notice">فایل‌ها فقط در صندوق رمزگذاری‌شده همین مرورگر نگهداری می‌شوند و به سرور ارسال نمی‌شوند. سقف هر فایل ۱ مگابایت و سقف مجموع فایل‌ها ۲٫۳ مگابایت است. برای گزارش فروش و اکسل، فایل‌های فشرده و کم‌حجم انتخاب کنید.</div>' +
    '<label class="upload">انتخاب فایل‌های فروش، رسپی، فاکتور یا تصویر<input type="file" id="doc-input" multiple accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.webp,.docx,.txt,.json"></label>' +
    '<p class="muted">حجم فعلی اسناد: ' + fmt(total / 1024) + ' کیلوبایت</p>' +
    (vault.docs.length ? vault.docs.map((doc, index) =>
      '<div class="doc-row"><span><strong>' + esc(doc.name) + '</strong><small>' + fmt((doc.size || 0) / 1024) + ' کیلوبایت</small></span><button data-remove-doc="' + index + '" class="danger-btn">حذف</button></div>'
    ).join("") : '<p class="muted">هنوز فایلی به پرونده اضافه نشده است.</p>') + '</section>';
}

function renderAnalysis() {
  const results = analysis(vault.items);
  const kinds = ["ستاره", "اسب کاری", "معما", "ضعیف", "مشارکت منفی"];
  const counts = kinds.map(kind => ({kind, count:[...results.values()].filter(item => item.kind === kind).length}));
  const rows = vault.items.map((item, index) => {
    const result = results.get(index);
    const price = num(item.price);
    const cost = num(item.cost);
    const qty = num(item.qty);
    const cm = price !== null && cost !== null ? price - cost : null;
    const total = cm !== null && qty !== null ? cm * qty : null;
    return '<tr><td>' + esc(item.name) + '</td><td>' + esc(item.group) + '</td><td>' + money(price) + '</td><td>' + money(cost) + '</td><td>' + (qty === null ? "—" : fmt(qty)) + '</td><td>' + money(cm) + '</td><td>' + money(total) + '</td><td>' + esc(result ? result.kind : "داده ناکافی") + '</td></tr>';
  }).join("");
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">MENU ENGINEERING</p><h2>تحلیل اولیه ماتریس منو</h2></div><span class="pill">' + fmt(results.size) + ' محصول قابل طبقه‌بندی</span></div>' +
    '<div class="notice">تا زمانی که قیمت، هزینه متغیر و تعداد فروش محصولات در یک دوره واحد وارد نشود، طبقه‌بندی قابل اتکا نیست. تحلیل بر اساس گروه مقایسه هر محصول انجام می‌شود.</div>' +
    '<div class="metrics">' + counts.map(item => metric(item.kind, fmt(item.count), "محصول")).join("") + '</div>' +
    '<div class="table-wrap"><table><thead><tr><th>محصول</th><th>گروه</th><th>قیمت</th><th>هزینه متغیر</th><th>تعداد فروش</th><th>مشارکت هر پرس</th><th>مشارکت کل دوره</th><th>طبقه</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="muted">ماتریس کلاسیک، محبوبیت و حاشیه مشارکت را در گروه‌های قابل مقایسه می‌سنجد. این خروجی سود خالص رستوران نیست و سربار ثابت در آن کسر نشده است.</p></section>';
}

function renderDiagnostics() {
  const diagnostics = vault.diagnostics || {};
  const summary = diagnostics.summary || {};
  const issues = Array.isArray(diagnostics.issues) ? diagnostics.issues : [];
  const backlog = Array.isArray(vault.softwareBacklog) ? vault.softwareBacklog : [];
  const severity = {critical:"بحرانی",high:"زیاد",medium:"متوسط",info:"اطلاعاتی"};
  const issueRows = issues.map(issue =>
    '<tr><td>' + esc(severity[issue.severity] || issue.severity || "—") + '</td><td>' + esc(issue.category || "—") + '</td><td><strong>' + esc(issue.title || "—") + '</strong><small>' + esc(issue.evidence || "") + '</small></td><td>' + esc(issue.recommendation || "") + '</td></tr>'
  ).join("");
  const backlogRows = backlog.map(item =>
    '<tr><td>' + esc(item.priority || "—") + '</td><td>' + esc(item.module || "—") + '</td><td><strong>' + esc(item.title || "—") + '</strong><small>' + esc(item.evidence || "") + '</small></td><td>' + esc(item.proposedCapability || "") + '</td></tr>'
  ).join("");
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">DATA QUALITY & PRODUCT DISCOVERY</p><h2>عیب‌یابی و نیازهای نرم‌افزار</h2></div><span class="pill">' + fmt(issues.length) + ' مسئله · ' + fmt(backlog.length) + ' نیاز نرم‌افزاری</span></div>' +
    (diagnostics.summary ? '<div class="metrics">' +
      metric("مسائل بحرانی", fmt(summary.critical || 0), "نیازمند بررسی فوری") +
      metric("مسائل با اولویت بالا", fmt(summary.high || 0), "شکاف‌های مهم داده و عملیات") +
      metric("پرسش‌های بی‌پاسخ", fmt(summary.unansweredQuestions || 0), "از " + fmt(summary.totalQuestions || QUESTIONS.length) + " پرسش") +
      metric("محصولات قابل تحلیل", fmt(summary.productsComplete || 0), "دارای قیمت، هزینه و فروش") +
      '</div>' : '<div class="notice">هنوز خروجی فرم مدیر وارد نشده است. ابتدا فایل JSON دریافتی از مدیر رستوران را وارد کنید.</div>') +
    '<h3>مسائل و خطاهای داده</h3>' +
    (issueRows ? '<div class="table-wrap"><table><thead><tr><th>شدت</th><th>حوزه</th><th>مسئله و شواهد</th><th>اقدام پیشنهادی</th></tr></thead><tbody>' + issueRows + '</tbody></table></div>' : '<p class="muted">مسئله‌ای در خروجی ثبت نشده است.</p>') +
    '<h3>نیازمندی‌های نرم‌افزار مهندسی منو</h3>' +
    (backlogRows ? '<div class="table-wrap"><table><thead><tr><th>اولویت</th><th>ماژول</th><th>نیاز و شواهد</th><th>قابلیت پیشنهادی</th></tr></thead><tbody>' + backlogRows + '</tbody></table></div>' : '<p class="muted">درخواست نرم‌افزاری مشخصی ثبت نشده است.</p>') +
    '<p class="muted">این خروجی، ورودی کشف نیازمندی محصول است؛ پیش از تبدیل به قابلیت نرم‌افزار باید با چند رستوران و داده واقعی اعتبارسنجی شود.</p></section>';
}

function renderNotes() {
  return '<section class="panel"><div class="panel-head"><div><p class="eyebrow">CONSULTANT NOTES</p><h2>یادداشت داخلی و پیش‌نویس گزارش</h2></div></div>' +
    '<label>یادداشت‌های داخلی مشاور<textarea data-root="notes" rows="8">' + esc(vault.notes) + '</textarea></label>' +
    '<label>پیش‌نویس گزارش قابل تحویل<textarea data-root="report" rows="10">' + esc(vault.report) + '</textarea></label>' +
    '<div class="actions"><button class="primary" data-act="download-report">دریافت گزارش متنی</button></div>' +
    '<p class="muted">گزارش متنی رمزگذاری نشده است؛ فقط در صورت نیاز و با نگهداری امن دریافت و ارسال شود. نسخه اصلی پرونده را با پشتیبان رمزگذاری‌شده منتقل کنید.</p></section>';
}

function renderAll() {
  $("case-heading").textContent = vault.meta.name || "پرونده گرجی";
  $("main-nav").innerHTML = [
    ["overview","نمای کلی"],["diagnostics","عیب‌یابی و نیاز نرم‌افزار"],["questionnaire","پرسشنامه"],["menu","فهرست منو"],["analysis","تحلیل منو"],["tasks","وظایف"],["docs","اسناد"],["notes","یادداشت و گزارش"]
  ].map(item => '<button data-tab="' + item[0] + '" class="' + (activeTab === item[0] ? "active" : "") + '">' + item[1] + '</button>').join("");
  const views = {
    overview: renderOverview,
    diagnostics: renderDiagnostics,
    questionnaire: renderQuestionnaire,
    menu: renderMenu,
    analysis: renderAnalysis,
    tasks: renderTasks,
    docs: renderDocs,
    notes: renderNotes
  };
  $("panel").innerHTML = views[activeTab]();
  updateProgress();
}

function caseText() {
  const lines = [
    "پرونده مهندسی منوی رستوران گرجی",
    "کد پرونده: " + vault.meta.code,
    "شهر: " + (vault.meta.city || "ثبت نشده"),
    "نشانی منو: " + vault.meta.menuUrl,
    "آخرین به‌روزرسانی: " + vault.updatedAt,
    "",
    "پرسشنامه"
  ];
  for (const section of SECTIONS) {
    lines.push("", section.title, "مسئول تکمیل: " + section.owner);
    for (const question of QUESTIONS.filter(item => item.section === section.id)) {
      lines.push(question.text, "پاسخ: " + (vault.answers[question.id] || "ثبت نشده"), "");
    }
  }
  lines.push("", "فهرست محصولات");
  for (const item of vault.items) {
    lines.push([
      item.name,
      "گروه: " + item.group,
      "قیمت تومان: " + (item.price || "ثبت نشده"),
      "هزینه متغیر: " + (item.cost || "ثبت نشده"),
      "تعداد فروش: " + (item.qty || "ثبت نشده"),
      "وزن: " + (item.weight || "ثبت نشده"),
      "یادداشت: " + (item.notes || "")
    ].join(" | "));
  }
  lines.push("", "وظایف");
  for (const task of vault.tasks) lines.push((task.done ? "[انجام‌شده] " : "[باز] ") + task.title);
  if (vault.diagnostics) {
    lines.push("", "مسائل شناسایی‌شده");
    for (const issue of vault.diagnostics.issues || []) lines.push("[" + issue.severity + "] " + issue.title + " | " + issue.evidence + " | " + issue.recommendation);
    lines.push("", "نیازهای نرم‌افزار");
    for (const item of vault.softwareBacklog || []) lines.push("[" + item.priority + "] " + item.module + " | " + item.title + " | " + item.evidence + " | " + item.proposedCapability);
  }
  lines.push("", "یادداشت داخلی", vault.notes, "", "پیش‌نویس گزارش", vault.report);
  return lines.join("\n");
}

function downloadReport() {
  if (!confirm("گزارش متنی شامل پاسخ‌ها و اطلاعات محرمانه کسب‌وکار است و رمزگذاری نشده است. فقط در صورت نیاز و با نگهداری امن ادامه دهید.")) return;
  downloadFile("georgian-menu-engineering-report.txt", caseText(), "text/plain;charset=utf-8");
}

async function addDocuments(files) {
  const currentBytes = vault.docs.reduce((sum, doc) => sum + (doc.size || 0), 0);
  let total = currentBytes;
  for (const file of files) {
    if (vault.docs.length >= 25) {
      setStatus("حداکثر ۲۵ فایل قابل نگهداری است.", true);
      break;
    }
    if (file.size > 1024 * 1024 || total + file.size > 2.3 * 1024 * 1024) {
      setStatus("فایل بیش از سقف مجاز است؛ سقف هر فایل ۱ مگابایت و مجموع ۲٫۳ مگابایت است.", true);
      continue;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    vault.docs.push({name:file.name, type:file.type || "application/octet-stream", size:file.size, base64:bytesToBase64(bytes)});
    total += file.size;
  }
  markDirty();
  renderAll();
}

function bindEvents() {
  $("create-form").addEventListener("submit", event => { void createVault(event); });
  $("unlock-form").addEventListener("submit", event => { void unlockVault(event); });
  $("intake-import-btn").addEventListener("click", () => $("intake-import-file").click());
  $("intake-import-file").addEventListener("change", event => {
    void importIntake(event.target.files[0]);
    event.target.value = "";
  });
  $("backup-btn").addEventListener("click", () => { void exportBackup(); });
  $("restore-btn").addEventListener("click", () => $("import-file").click());
  $("import-btn").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", event => {
    importBackup(event.target.files[0]);
    event.target.value = "";
  });
  $("lock-btn").addEventListener("click", async () => {
    const saved = await persist();
    if (!saved) {
      setStatus("به‌دلیل خطای ذخیره، صندوق قفل نشد. ابتدا مشکل ذخیره‌سازی را برطرف کنید.", true);
      return;
    }
    vault = null;
    cryptoKey = null;
    salt = null;
    activeTab = "overview";
    showGate();
  });

  document.addEventListener("input", event => {
    if (!vault) return;
    const target = event.target;
    const data = target.dataset;
    if (data.answer) vault.answers[data.answer] = target.value;
    if (data.meta) {
      vault.meta[data.meta] = target.value;
      if (data.meta === "name") $("case-heading").textContent = target.value || "پرونده گرجی";
    }
    if (data.item !== undefined) vault.items[Number(data.item)][data.field] = target.value;
    if (data.root) vault[data.root] = target.value;
    markDirty();
  });

  document.addEventListener("change", event => {
    if (!vault) return;
    const target = event.target;
    if (target.dataset.task !== undefined) {
      vault.tasks[Number(target.dataset.task)].done = target.checked;
      markDirty();
      if (activeTab === "tasks") renderAll();
    }
    if (target.id === "doc-input") void addDocuments([...target.files]);
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || !vault) return;
    const data = button.dataset;
    if (data.tab) {
      activeTab = data.tab;
      renderAll();
    } else if (data.section) {
      activeSection = data.section;
      renderAll();
    } else if (data.act === "add-task") {
      const input = $("new-task");
      const title = input ? input.value.trim() : "";
      if (title) {
        vault.tasks.push({title, done:false});
        markDirty();
        renderAll();
      }
    } else if (data.act === "add-item") {
      vault.items.push({id:"custom-" + crypto.randomUUID(), name:"محصول جدید", category:"سفارشی", group:"سفارشی", price:"", cost:"", qty:"", weight:"", description:"", notes:""});
      markDirty();
      renderAll();
    } else if (data.removeItem !== undefined) {
      if (confirm("این محصول از فهرست پرونده حذف شود؟")) {
        vault.items.splice(Number(data.removeItem), 1);
        markDirty();
        renderAll();
      }
    } else if (data.removeDoc !== undefined) {
      if (confirm("این فایل از پرونده حذف شود؟")) {
        vault.docs.splice(Number(data.removeDoc), 1);
        markDirty();
        renderAll();
      }
    } else if (data.act === "download-report") {
      downloadReport();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && vault && cryptoKey) void persist();
  });
  window.addEventListener("pagehide", () => {
    if (vault && cryptoKey) void persist();
  });
}

function boot() {
  if (!window.isSecureContext || !window.crypto || !crypto.subtle || !window.localStorage) {
    $("fatal").hidden = false;
    $("fatal").textContent = "برای استفاده از صندوق رمزگذاری‌شده، مرورگر به‌روز و اتصال HTTPS لازم است.";
    $("gate").hidden = true;
    return;
  }
  bindEvents();
  showGate();
}

boot();
