'use strict';
/* Carried over from the client's first version (payamavaran-kerman): catalogue, forms, copy and owner desk.
   Its server and ChatGPT sign-in are replaced by the browser-only account store below (section "accounts"). */
const listings = [
  {name:'نبض شهر کرمان',channel:'اینستاگرام',city:'شهر کرمان',field:'خبر شهری و رویدادها',views:18000,followers:84000,rate:1600000,icon:'ن',accent:'#d8ebd9',desc:'استوری معرفی کسب‌وکار و پوشش رویداد برای مخاطبان شهر کرمان.'},
  {name:'کرمان‌گرد',channel:'اینستاگرام',city:'استان کرمان',field:'گردشگری و سبک زندگی',views:12500,followers:51000,rate:1250000,icon:'ک',accent:'#f6e5c9',desc:'معرفی اقامتگاه، تجربه‌های سفر و کسب‌وکارهای محلی استان.'},
  {name:'رسانهٔ محله',channel:'تلگرام',city:'سیرجان',field:'خبر محلی و کسب‌وکار',views:8200,followers:22000,rate:650000,icon:'م',accent:'#dceaf9',desc:'انتشار پست تبلیغاتی با متن، تصویر و لینک برای مخاطبان محلی.'},
  {name:'مجلهٔ کویر',channel:'وب',city:'استان کرمان',field:'گردشگری و سبک زندگی',views:7400,rate:950000,icon:'ک',desc:'انتشار گزارش معرفی با لینک در وب‌سایت.'},
  {name:'خبر رفسنجان',channel:'ایتا',city:'رفسنجان',field:'خبر شهری و رویدادها',views:3900,followers:14800,rate:450000,icon:'ر',desc:'انتشار متن، پوستر و لینک در کانال.'},
  {name:'بازار جنوب کرمان',channel:'بله',city:'جیرفت',field:'خبر محلی و کسب‌وکار',views:2600,followers:8100,rate:360000,icon:'ج',desc:'معرفی فروشگاه‌ها و خدمات محلی.'},
  {name:'روایت بم',channel:'روبیکا',city:'بم',field:'گردشگری و سبک زندگی',views:5100,followers:16300,rate:500000,icon:'ب',desc:'انتشار محتوای تصویری برای مخاطبان بم.'},
  {name:'کرمان نو',channel:'وب',city:'کرمان',field:'خبر شهری و رویدادها',views:null,rate:0,icon:'ک',desc:'ثبت درخواست انتشار در کرمان نو؛ مبلغ پس از بررسی اعلام می‌شود.'}
];
const SAMPLE_LISTINGS = listings.length;
const channels = ['اینستاگرام','وب','تلگرام','ایتا','بله','روبیکا'];
const services = ['نریشن و خواندن متن','اجرا جلوی دوربین','تصویربرداری','تدوین ویدیو','طراحی قالب و یونیفرم بصری','ساخت ویدیوی اختصاصی','اعزام گوینده یا مجری به محل','آفیش دوربین و تجهیزات','سناریونویسی','مدیریت صفحه و کانال'];
const $ = selector => document.querySelector(selector);
const panel = $('#panel'), modal = $('#modal'), form = $('#form'), fields = $('#fields'), error = $('#error');
const fmt = new Intl.NumberFormat('fa-IR');
const cash = value => fmt.format(value) + ' تومان';
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const readStore = (name, fallback) => { try { return {...fallback, ...JSON.parse(localStorage.getItem(name) || '{}')}; } catch { return fallback; } };
const key = 'payamavaran-demo-v1';
const state = readStore(key, {balance:0, savedMedia:[], savedVoices:[]});
let tab = 'market';
const filters = {channel:'همه', city:'همه', field:'همه', sort:'مرتبط'};
const selected = new Set();
let submit;
const save = () => { try { localStorage.setItem(key, JSON.stringify(state)); } catch {} render(); };
const heading = (title, desc, extra = '') => `<div class="section-head"><div><h2>${title}</h2><p>${desc}</p></div>${extra}</div>`;
const button = (label, action, index = 0, style = 'outline') => `<button class="${style}" data-action="${action}" data-index="${index}">${label}</button>`;
const field = (label, name, value = '', opts = '') => `<label>${label}<input name="${name}" value="${safe(value)}" ${opts}></label>`;
const decimalDigits = value => String(value ?? '').replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15));
const numericInput = (label, name, value = '', required = '') => field(label, name, value === '' ? '' : fmt.format(Number(value)), 'inputmode="numeric" data-grouped dir="ltr" maxlength="18" ' + required);
function groupedValue(data, name, min, max) {
  const value = decimalDigits(data.get(name)).replace(/[٬،,\s]/g,'');
  if (!value) return '';
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < min || number > max) throw new Error('عدد واردشده خارج از محدودهٔ مجاز است.');
  return number;
}
const dateTime = new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Tehran'});

/* ---------- accounts: publishers, advertisers, admins ---------- */
const DB_KEY = 'payamavaran-accounts-v1';
const DEMO = {buyer:'demo-buyer', owner:'demo-owner', admin:'demo-admin'};
const readDb = () => readStore(DB_KEY, {users:[], orders:[]});
let db = readDb();
const saveDb = () => { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { throw new Error('ذخیره در این مرورگر انجام نشد.'); } };
/* The signed-in account belongs to the tab, so roles can be tried side by side in two tabs. */
let uid = null;
try { uid = sessionStorage.getItem('payamavaran-uid'); } catch {}
const userOf = id => db.users.find(user => user.id === id);
const me = () => { const user = userOf(uid); return user && user.status !== 'off' ? user : null; };
const isAdmin = () => me()?.role === 'admin';
const can = area => isAdmin() && ['all',area].includes(me().perm);
const isPublisher = user => ['owner','influencer','voice','presenter'].includes(user?.role);
function signIn(user) { uid = user ? user.id : null; try { if (uid) sessionStorage.setItem('payamavaran-uid', uid); else sessionStorage.removeItem('payamavaran-uid'); } catch {} }
const accountRoles = {buyer:'سفارش‌دهنده', owner:'صاحب پیج', influencer:'اینفلوئنسر', voice:'گوینده', presenter:'مجری'};
const adminPerms = {all:'مدیر کل', orders:'مسئول سفارش‌ها', members:'مسئول عضویت‌ها', money:'مسئول مالی'};
const userStates = {ok:'فعال', wait:'در انتظار تأیید', no:'رد شده', off:'مسدود'};
const hex = bytes => [...new Uint8Array(bytes)].map(value => value.toString(16).padStart(2,'0')).join('');
async function hashOf(password, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:new TextEncoder().encode(salt), iterations:150000}, base, 256));
}
async function secretOf(password) {
  if (password.length < 6) throw new Error('رمز باید دست‌کم ۶ نویسه باشد.');
  const salt = crypto.randomUUID();
  return {salt, hash:await hashOf(password, salt)};
}
function mobileOf(value) {
  const mobile = decimalDigits(value).replace(/[\s-]/g,'').replace(/^(\+|00)98/,'0');
  if (!/^09\d{9}$/.test(mobile)) throw new Error('شمارهٔ موبایل ایران را با ۰۹ یا ‎+۹۸ وارد کنید.');
  return mobile;
}
const uniqueAccount = (role, mobile, except) => { if (db.users.some(user => user.role === role && user.mobile === mobile && user.id !== except)) throw new Error('با این شماره و همین نوع حساب قبلاً ثبت‌نام شده است. وارد شوید.'); };
const passwordNote = '<p class="meta">نسخهٔ آزمایشی است. رمزی را که جای دیگری استفاده می‌کنید اینجا نگذارید.</p>';
const newPassword = `<fieldset><legend>رمز ورود</legend>${field('رمز، دست‌کم ۶ نویسه','password','','type="password" autocomplete="new-password" required minlength="6" dir="ltr"')}${field('تکرار رمز','again','','type="password" autocomplete="new-password" required dir="ltr"')}${passwordNote}</fieldset>`;
const readPassword = data => { if (data.get('password') !== data.get('again')) throw new Error('رمز و تکرار آن یکی نیست.'); return data.get('password'); };
const later = action => { if (action) setTimeout(action, 0); };
/* One-click sample accounts, offered wherever a password is asked for. */
let afterDemo = null;
const demoLabels = {buyer:'سفارش‌دهنده', owner:'صاحب پیج', admin:'مالک پلتفرم'};
const demoButtons = roles => `<div class="actions">${roles.map(role => `<button type="button" class="primary" data-action="demo-${role}">${demoLabels[role]}</button>`).join('')}</div>`;
function demoLogin(role) {
  const next = role === 'buyer' && modal.open ? afterDemo : null;
  demoSeed(); signIn(userOf(DEMO[role])); if (modal.open) modal.close();
  if (next) { render(); next(); } else go(role === 'admin' ? 'owner' : 'orders');
}
function openLogin(role = 'buyer', next) {
  const admin = role === 'admin'; afterDemo = next;
  openForm(admin ? 'ورود مالک پلتفرم' : 'ورود به حساب',
    `<div class="demo-login"><p>امتحان بدون رمز، با حساب نمونه:</p>${demoButtons(admin ? ['admin'] : ['buyer','owner'])}</div>` +
    (admin ? '' : `<label>نوع حساب<select name="role">${Object.entries(accountRoles).map(([value,label]) => `<option value="${value}" ${value === role ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`) +
    field('موبایل','mobile','','type="tel" autocomplete="username" required dir="ltr" maxlength="16"') + field('رمز عبور','password','','type="password" autocomplete="current-password" required dir="ltr"') +
    (admin ? '' : '<p class="meta">اگر رمز را فراموش کرده‌اید، از مدیر بخواهید رمز تازه بسازد.</p>'),
    async data => {
      const mobile = mobileOf(data.get('mobile')), type = admin ? 'admin' : data.get('role');
      const user = db.users.find(item => item.role === type && item.mobile === mobile && item.hash);
      if (!user || user.hash !== await hashOf(data.get('password'), user.salt)) throw new Error('موبایل، رمز یا نوع حساب درست نیست.');
      if (user.status === 'off') throw new Error('این حساب مسدود است. با پشتیبانی تماس بگیرید.');
      signIn(user); later(next || (() => go(admin ? 'owner' : 'orders')));
    }, 'ورود');
}
function requireOrderSession(callback) {
  if (me()?.role === 'buyer') return callback();
  if (me()) return openForm('ثبت سفارش','<p>سفارش با حساب «سفارش‌دهنده» ثبت می‌شود. الان با حساب دیگری وارد شده‌اید.</p>',() => { signIn(null); later(() => requireOrderSession(callback)); },'خروج و ادامه');
  resume = callback;
  openForm('ورود برای ثبت سفارش','<p>برای ثبت سفارش و پیگیری آن وارد حساب خود شوید یا حساب سفارش‌دهنده بسازید.</p><div class="actions" style="margin-bottom:14px"><button type="button" class="outline" data-action="buyer-signup">ساخت حساب تازه</button></div>',() => later(() => openLogin('buyer',callback)),'ورود');
}
let resume = null;
function demoSeed() {
  const base = {city:'شهر کرمان', mobile:'09000000000', email:'', status:'ok', at:Date.now()};
  const missing = id => !userOf(id);
  if (missing(DEMO.owner)) db.users.push({...base,id:DEMO.owner,role:'owner',display:'نبض شهر کرمان',instagram:'',genre:'خبر شهری و رویدادها',women:'',men:'',views:18000,followers:84000,networks:{},tariffs:tariffFormats.map((item,i) => ({...item,rate:1600000*(i+1)}))});
  if (missing(DEMO.admin)) db.users.push({...base,id:DEMO.admin,role:'admin',perm:'all',display:'مدیر نمونه'});
  if (missing(DEMO.buyer)) {
    db.users.push({...base,id:DEMO.buyer,role:'buyer',display:'مشتری نمونه',business:'کافهٔ نمونه'});
    const now = new Date().toISOString();
    db.orders.unshift({id:crypto.randomUUID(),buyer:DEMO.buyer,to:DEMO.owner,title:'استوری در نبض شهر کرمان',supplier:'نبض شهر کرمان',amount:1600000,status:'pending',brief:'معرفی شعبهٔ تازه',ad:{caption:'شعبهٔ دوم ما باز شد. هفتهٔ اول با تخفیف منتظرتان هستیم.',tag:'',format:'استوری',assets:[]},contactMobile:base.mobile,created:now,history:[{status:'pending',at:now}]});
  }
  saveDb();
}

/* ---------- catalogue: samples plus approved publishers ---------- */
const voiceFormats = ['نریشن','تیزر','تیزر تبلیغاتی','پادکست'];
const voices = [
  {code:101,tone:'آرام و روایی',formats:['نریشن','پادکست'],rate:480000},
  {code:102,tone:'پرانرژی و تبلیغاتی',formats:['تیزر','تیزر تبلیغاتی'],rate:650000},
  {code:103,tone:'گفت‌وگویی و صمیمی',formats:['پادکست','نریشن','تیزر'],rate:550000}
];
const SAMPLE_VOICES = voices.length;
const VOICE_SAMPLES = 'https://payamavaran-kerman.nkhadishi.chatgpt.site/voice/';
const samplePeople = {presenter:['مجری ۲۰۱ · اجرای تبلیغاتی','مجری ۲۰۲ · اجرای گزارشی'], influencer:['اینفلوئنسر ۳۰۱ · گردشگری کرمان','اینفلوئنسر ۳۰۲ · سبک زندگی']};
const people = {presenter:[], narrator:[], influencer:[]};
let accountByLabel = {};
const voiceName = code => { const voice = voices.find(item => item.code === code); return voice?.name || 'گویندهٔ ' + fmt.format(code); };
function syncCatalog() {
  listings.length = SAMPLE_LISTINGS; voices.length = SAMPLE_VOICES; accountByLabel = {};
  people.presenter = [...samplePeople.presenter]; people.influencer = [...samplePeople.influencer];
  if (userOf(DEMO.owner)) accountByLabel[listings[0].name] = DEMO.owner;
  for (const user of db.users) {
    if (!isPublisher(user) || user.id === DEMO.owner) continue;
    const hidden = user.status !== 'ok';
    if (user.role === 'owner') listings.push({name:user.display,channel:'اینستاگرام',city:user.city,field:user.genre,views:user.views === '' ? null : user.views,followers:user.followers,rate:Math.min(...user.tariffs.map(item => item.rate)) === Infinity ? 0 : Math.min(...user.tariffs.map(item => item.rate)),icon:[...user.display][0],desc:'صفحهٔ ثبت‌شده توسط صاحب پیج. آمار خوداظهاری است.',own:user.id,tariffs:user.tariffs,hidden});
    if (user.role === 'voice') voices.push({code:501 + voices.length - SAMPLE_VOICES,name:user.display,tone:'نمونهٔ خود گوینده',formats:voiceFormats,rate:0,own:user.id,sample:Object.values(user.samples)[0],hidden});
    if (hidden) continue;
    const label = user.role === 'presenter' ? user.display + ' · ' + user.specialty : user.role === 'influencer' ? user.display + ' · ' + user.genre : user.display;
    accountByLabel[label] = user.id;
    if (people[user.role]) people[user.role].push(label);
  }
  people.narrator = voices.filter(voice => !voice.hidden).map(voice => { const label = voiceName(voice.code) + ' · ' + voice.tone; if (voice.own) accountByLabel[label] = voice.own; return label; });
}

/* ---------- files stay in this browser (IndexedDB) ---------- */
let voiceFormat = 'همه', voiceCode = '', voiceTone = 'همه', voiceUrls = [], voiceRender = 0;
const voiceDb = () => new Promise((resolve,reject) => {
  const request = indexedDB.open('payamavaran-voice-files',1);
  request.onupgradeneeded = () => request.result.createObjectStore('files');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(new Error('دسترسی به فایل‌های این مرورگر برقرار نشد.'));
});
async function voiceFile(id, file) {
  const base = await voiceDb();
  try {
    return await new Promise((resolve,reject) => {
      const tx = base.transaction('files', file ? 'readwrite' : 'readonly'), store = tx.objectStore('files');
      const request = file ? store.put(file,id) : store.get(id);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(new Error('ذخیره یا بازیابی فایل انجام نشد.'));
    });
  } finally { base.close(); }
}
async function loadVoiceAttachments() {
  const version = ++voiceRender, missing = 'فایل در این مرورگر در دسترس نیست.';
  voiceUrls.forEach(url => URL.revokeObjectURL(url)); voiceUrls = [];
  for (const node of panel.querySelectorAll('[data-voice-file]')) {
    try {
      const file = await voiceFile(node.dataset.voiceFile);
      if (version !== voiceRender) return;
      if (!file) { node.replaceWith(missing); continue; }
      const url = URL.createObjectURL(file); voiceUrls.push(url);
      if (node.tagName === 'AUDIO') node.src = url; else { node.href = url; node.download = file.name || 'file'; node.removeAttribute('aria-disabled'); }
    } catch { if (version === voiceRender) node.replaceWith(missing); }
  }
}

/* ---------- market ---------- */
let savedMediaOnly = false, savedVoicesOnly = false;
function savedControl(kind, id) { const active = state[kind].includes(id); return `<button class="outline" data-saved="${kind}" data-id="${id}" aria-pressed="${active}">${active ? 'ذخیره شد' : 'ذخیره برای بعد'}</button>`; }
const savedFilter = (kind, active) => `<button class="outline" data-saved-filter="${kind}" aria-pressed="${active}">فقط ذخیره‌شده‌ها (${fmt.format(state[kind].length)})</button>`;
function renderMarket() {
  const visible = listings.filter(item => !item.hidden);
  const controls = [
    ['channel','رسانه',channels],
    ['city','جغرافیا',[...new Set(visible.map(item => item.city))]],
    ['field','موضوع',[...new Set(visible.map(item => item.field))]],
    ['sort','مرتب‌سازی',['مرتبط','کمترین تعرفه','بیشترین بازدید']]
  ].map(([name,label,values]) => `<label>${label}<select data-filter="${name}">${(name === 'sort' ? values : ['همه',...values]).map(value => `<option ${filters[name] === value ? 'selected' : ''}>${safe(value)}</option>`).join('')}</select></label>`).join('');
  const matches = listings.map((item,i) => ({...item,i})).filter(item => !item.hidden && (!savedMediaOnly || state.savedMedia.includes(item.i)) && ['channel','city','field'].every(name => filters[name] === 'همه' || item[name] === filters[name]));
  if (filters.sort === 'کمترین تعرفه') matches.sort((a,b) => (a.rate || Infinity) - (b.rate || Infinity));
  if (filters.sort === 'بیشترین بازدید') matches.sort((a,b) => b.views - a.views);
  const cards = matches.map(item => `<article class="card"><div class="row card-top"><span class="icon" style="--accent:${item.accent || '#e2f2df'}">${safe(item.icon)}</span><span class="meta">${item.channel} · ${safe(item.city)}</span></div>
    <h3>${safe(item.name)}</h3><p class="meta">${safe(item.field)}</p><p>${item.desc}</p>
    ${item.views !== null ? `<p class="meta">${item.own ? 'بازدید ماهانه' : 'میانگین بازدید'} · ${fmt.format(item.views)}${item.followers ? ' | دنبال‌کننده · ' + fmt.format(item.followers) : ''}</p>` : ''}
    <div class="row"><strong>${item.rate ? (item.own ? 'از ' : '') + cash(item.rate) : 'استعلام قیمت'}</strong>${button(item.rate ? 'تعرفه و سفارش' : item.own ? 'ثبت سفارش' : 'ثبت سفارش کرمان نو','ad',item.i)}</div>
    <div class="card-foot">${item.rate ? `<label class="pick"><input type="checkbox" data-pick="${item.i}" ${selected.has(item.i) ? 'checked' : ''}> همکاری چندرسانه‌ای</label>` : '<span></span>'}${savedControl('savedMedia',item.i)}</div></article>`).join('');
  return heading('بازار تبلیغات','رسانه‌ها را بر اساس موضوع، جغرافیا، بازدید و تعرفه مقایسه کنید.',button(`جدول همکاری (${fmt.format(selected.size)})`,'collab',0,'primary')) +
    `<div class="filters catalog-filters">${controls}</div><div class="filters saved-market">${savedFilter('savedMedia',savedMediaOnly)}</div>` +
    (cards ? `<div class="grid">${cards}</div>` : '<p class="box">رسانه‌ای با این فیلترها پیدا نشد.</p>');
}

/* ---------- voice studio ---------- */
function renderVoices() {
  const visible = voices.filter(voice => !voice.hidden);
  const formatButtons = ['همه',...voiceFormats].map(format => `<button data-voice-format="${format}" aria-pressed="${voiceFormat === format}">${format}</button>`).join('');
  const cards = visible.filter(voice => (!savedVoicesOnly || state.savedVoices.includes(voice.code)) && (voiceFormat === 'همه' || voice.formats.includes(voiceFormat)) && (voiceTone === 'همه' || voice.tone === voiceTone) && (!voiceCode || String(voice.code).includes(voiceCode))).map(voice => `<article class="card voice-card">
    <div class="row card-top"><h3>${safe(voiceName(voice.code))}</h3><span class="voice-code">${voice.tone}</span></div><p class="meta">${voice.formats.join(' · ')}</p>
    <audio class="sample" controls preload="none" aria-label="نمونهٔ صوتی ${safe(voiceName(voice.code))}" ${voice.own ? `data-voice-file="${safe(voice.sample)}"` : `src="${VOICE_SAMPLES}${voice.code}.mp3"`}></audio>
    <div class="row order-voice"><strong>${voice.rate ? 'از ' + cash(voice.rate) : 'استعلام قیمت'}</strong>${button('انتخاب و ارسال متن','voice',voice.code,'primary')}</div>${savedControl('savedVoices',voice.code)}</article>`).join('');
  return heading('استودیو صدا','قالب و لحن پروژه را انتخاب کنید. پیشنهادها بر اساس انتخاب شما نمایش داده می‌شوند.') +
    `<div class="filters">${formatButtons}${savedFilter('savedVoices',savedVoicesOnly)}</div><div class="filters catalog-filters"><label>کد گوینده<input id="voice-code" value="${safe(voiceCode)}" inputmode="numeric"></label><label>لحن اجرا<select id="voice-tone">${['همه',...new Set(visible.map(voice => voice.tone))].map(tone => `<option ${tone === voiceTone ? 'selected' : ''}>${tone}</option>`).join('')}</select></label></div>
    <p class="meta">کدها و تعرفه‌ها آزمایشی‌اند. فایل‌های صوتی انگلیسی با صدای مصنوعی برای امتحان پخش قرار گرفته‌اند.</p>
    ${cards ? `<div class="grid">${cards}</div>` : '<p class="box">گوینده‌ای با این مشخصات پیدا نشد.</p>'}`;
}
function openVoiceOrder(code) {
  const voice = voices.find(item => item.code === code);
  openForm('سفارش ' + safe(voiceName(code)),`<p>${voice.rate ? `تعرفهٔ پایهٔ نمونه · ${cash(voice.rate)}. ` : ''}گوینده پس از بررسی، هزینهٔ نهایی را اعلام می‌کند.</p>
    <label>قالب اجرا<select name="format">${voice.formats.map(format => `<option ${format === voiceFormat ? 'selected' : ''}>${format}</option>`).join('')}</select></label>
    <label>فرمت تحویل<select name="output"><option>MP3</option><option>WAV</option></select></label>
    <label>متن خوانش<textarea name="script" rows="4" maxlength="8000"></textarea></label>
    <label>یا فایل متن<input type="file" name="scriptFile" accept=".txt,.pdf,.doc,.docx"></label>
    <label>راهنمای اجرا و تلفظ<input name="direction" maxlength="500"></label>`,async data => {
    const script = data.get('script').trim(), file = data.get('scriptFile');
    if (!script && !file.size) throw new Error('متن خوانش را وارد کنید یا فایل متن را انتخاب کنید.');
    if (file.size && (!/\.(txt|pdf|docx?)$/i.test(file.name) || file.size > 5*1024*1024)) throw new Error('فایل متن باید TXT، PDF، DOC یا DOCX و حداکثر ۵ مگابایت باشد.');
    const id = crypto.randomUUID();
    if (file.size) await voiceFile(id + '-script',file);
    const format = data.get('format');
    postOrders([{id,voice:code,to:voice.own,title:format + ' | ' + voiceName(code),supplier:voiceName(code),format,output:data.get('output'),amount:0,brief:data.get('direction').trim(),script,scriptName:file.size ? file.name : ''}]);
    go('orders');
  });
}

/* ---------- content production ---------- */
const productionKinds = {page:'سفارش از رسانه یا پیج',talent:'تولید محتوا و انتخاب عوامل',rental:'اجارهٔ تجهیزات',crew:'آفیش تیم تصویربرداری'};
const equipment = ['دوربین تصویربرداری','دوربین عکاسی','میکروفون'];
let productionKind = 'page', productionDraft = {}, productionReview = null;
const productionPackages = [['پایه','یک خروجی در یک قالب و یک نوبت اصلاح'],['استاندارد','یک خروجی اصلی و یک نسخه برای شبکهٔ اجتماعی، با دو نوبت اصلاح'],['کامل','یک خروجی اصلی و دو نسخه برای شبکه‌های اجتماعی، با دو نوبت اصلاح']];
const productionExtras = ['زیرنویس','کاور اختصاصی','تحویل فایل خام'];
const usageOptions = ['انتشار عادی در صفحات برند','تبلیغ پولی','انتشار عادی و تبلیغ پولی','استفادهٔ داخلی'];
const handoffOptions = ['تحویل حضوری','ارسال به محل'];
function bookingTime(value) { if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value || '')) return null; const time = new Date(value + '+03:30'); return Number.isFinite(time.getTime()) ? time : null; }
const displayBookingTime = value => { const time = bookingTime(value); return time ? dateTime.format(time) : ''; };
function productionSummary(order) {
  const info = order.production; if (!info) return '';
  const rows = [['مسیر سفارش',productionKinds[info.kind]],['پیج اینستاگرامی',info.page],['مجری جلوی دوربین',info.presenter],['گوینده',info.narrator],['اینفلوئنسر حاضر در ویدیو',info.influencer],['تجهیزات',info.gear?.join('، ')],['مدت رزرو',info.duration],['شروع پیشنهادی',displayBookingTime(info.starts)],['پایان پیشنهادی',displayBookingTime(info.ends)],['محل',info.location],['روش دریافت تجهیزات',info.handoff],['بستهٔ تولید',info.package],['دامنهٔ بسته',productionPackages.find(([name]) => name === info.package)?.[1]],['خدمات تکمیلی',info.extras?.join('، ')],['کاربرد خروجی',info.usage],['مدت استفادهٔ درخواستی',info.rights],['مخاطب هدف',info.audience],['مهلت تحویل',info.deadline]].filter(([,value]) => value);
  return `<dl class="production-summary">${rows.map(([label,value]) => `<div><dt>${label}</dt><dd>${safe(value)}</dd></div>`).join('')}</dl>`;
}
function renderServices() {
  if (productionReview) return heading('بازبینی سفارش تولید محتوا','هزینه پس از بررسی درخواست اعلام می‌شود.') + `<article class="box production-box"><h3>${safe(productionReview.title)}</h3>${productionSummary(productionReview)}<p class="voice-brief">${safe(productionReview.brief)}</p><div class="actions">${button('ثبت نهایی سفارش','production-confirm',0,'primary')}${button('بازگشت و ویرایش','production-edit')}</div></article>`;
  const kind = productionKind, draft = productionDraft, booking = kind === 'rental' || kind === 'crew', duration = draft.period || 'day1';
  const choices = (label,name,values,required = false) => `<label>${label}<select name="${name}" ${required ? 'required' : ''}><option value="">${required ? 'انتخاب کنید' : 'بدون انتخاب'}</option>${values.map(value => `<option ${draft[name] === value ? 'selected' : ''}>${safe(value)}</option>`).join('')}</select></label>`;
  const input = (label,name,type = 'text',required = false) => `<label>${label}<input name="${name}" type="${type}" value="${safe(draft[name] || '')}" ${required ? 'required' : ''} ${type === 'text' ? 'maxlength="160"' : ''}></label>`;
  const pages = listings.filter(item => !item.hidden && (item.channel === 'اینستاگرام' || item.name === 'کرمان نو')).map(item => item.name);
  const tabs = Object.entries(productionKinds).map(([value,label]) => `<button data-production-kind="${value}" aria-pressed="${kind === value}">${label}</button>`).join('');
  const bookingFields = `<div class="production-grid">${input('تاریخ و ساعت شروع به وقت ایران','starts','datetime-local',true)}${input(kind === 'rental' ? 'محل دریافت یا ارسال' : 'محل تصویربرداری','location','text',true)}${kind === 'rental' ? choices('روش دریافت','handoff',handoffOptions,true) : ''}</div><p class="meta">زمان انتخابی پس از بررسی موجودی و تأیید رزرو قطعی می‌شود.</p>`;
  const contentFields = `<fieldset><legend>بستهٔ پیشنهادی تولید</legend>${productionPackages.map(([name,description]) => `<label class="pick package-option"><input type="radio" name="package" value="${name}" required ${(draft.package || productionPackages[0][0]) === name ? 'checked' : ''}><span><strong>${name}</strong><br><span class="meta">${description}</span></span></label>`).join('')}</fieldset>
    <fieldset><legend>خدمات تکمیلی</legend>${productionExtras.map(extra => `<label class="pick"><input type="checkbox" name="extras" value="${extra}" ${draft.extras?.includes(extra) ? 'checked' : ''}>${extra}</label>`).join('')}</fieldset>
    <div class="production-grid">${choices('کاربرد خروجی','usage',usageOptions,true)}${input('مدت استفادهٔ درخواستی (مثلاً سه ماه)','rights')}${input('مخاطب هدف','audience')}${input('مهلت تحویل پیشنهادی','deadline','date')}</div>`;
  const details = booking ? `<fieldset><legend>${kind === 'crew' ? 'تجهیزات موردنیاز تیم (اختیاری)' : 'تجهیزات موردنیاز'}</legend>${equipment.map(item => `<label class="pick"><input type="checkbox" name="gear" value="${item}" ${draft.gear?.includes(item) ? 'checked' : ''}>${item}</label>`).join('')}</fieldset>
    <div class="production-grid"><label>مدت رزرو<select name="period"><option value="day1" ${duration === 'day1' ? 'selected' : ''}>یک روز</option><option value="day2" ${duration === 'day2' ? 'selected' : ''}>دو روز</option><option value="hour" ${duration === 'hour' ? 'selected' : ''}>ساعتی (حداقل ۳ ساعت)</option></select></label>
    <label data-hours ${duration === 'hour' ? '' : 'hidden'}>تعداد ساعت<input name="hours" type="number" min="3" step="1" value="${safe(draft.hours || 3)}" ${duration === 'hour' ? 'required' : 'disabled'}></label></div>`
    : `<div class="production-grid">${kind === 'page' ? choices('رسانه یا پیج','page',pages,true) : ''}${choices('نوع محتوا','service',services.filter(item => item !== 'آفیش دوربین و تجهیزات'),true)}${choices('مجری جلوی دوربین','presenter',people.presenter)}${choices('گوینده','narrator',people.narrator)}${choices('اینفلوئنسر حاضر در ویدیو','influencer',people.influencer)}</div>`;
  return heading('سفارش تولید محتوا','مسیر سفارش را انتخاب و جزئیات را پیش از ثبت مرور کنید.') + `<div class="filters production-tabs">${tabs}</div><form id="production-form" class="box production-box"><h3>${productionKinds[kind]}</h3>${details}${booking ? bookingFields : contentFields}
    <label>${booking ? 'توضیحات رزرو' : 'توضیحات سفارش'}<textarea name="brief" rows="4" maxlength="1500" required>${safe(draft.brief || '')}</textarea></label><button class="primary" type="submit">مرور سفارش</button><p class="production-error" role="alert"></p></form>`;
}
function reviewProduction(data) {
  const kind = productionKind, draft = Object.fromEntries(data);
  draft.gear = data.getAll('gear'); draft.extras = data.getAll('extras');
  const brief = draft.brief.trim();
  if (!brief) throw new Error('توضیحات سفارش را وارد کنید.');
  const production = {kind};
  let supplier = 'استودیو پیام‌آوران', title = productionKinds[kind], to;
  if (kind === 'rental' || kind === 'crew') {
    if (kind === 'rental' && !draft.gear.length) throw new Error('حداقل یک تجهیز انتخاب کنید.');
    const hours = Number(draft.hours);
    if (draft.period === 'hour' && (!Number.isSafeInteger(hours) || hours < 3)) throw new Error('حداقل مدت رزرو ساعتی ۳ ساعت است.');
    const start = bookingTime(draft.starts), location = draft.location?.trim();
    if (!start || start.getTime() < Date.now()) throw new Error('تاریخ و ساعت شروع باید در آینده باشد.');
    if (!location) throw new Error('محل رزرو را وارد کنید.');
    const span = draft.period === 'hour' ? hours : draft.period === 'day2' ? 48 : 24;
    Object.assign(production,{gear:draft.gear,duration:draft.period === 'hour' ? fmt.format(hours) + ' ساعت' : draft.period === 'day2' ? 'دو روز' : 'یک روز',starts:draft.starts,ends:new Date(start.getTime() + span*3600000 + 12600000).toISOString().slice(0,16),location,handoff:draft.handoff});
  } else {
    Object.assign(production,{page:draft.page,presenter:draft.presenter,narrator:draft.narrator,influencer:draft.influencer,package:draft.package,extras:draft.extras,usage:draft.usage,rights:draft.rights?.trim(),audience:draft.audience?.trim(),deadline:draft.deadline ? new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeZone:'Asia/Tehran'}).format(new Date(draft.deadline + 'T12:00:00+03:30')) : ''});
    /* A selected page or presenter receives the project; the other participants stay in the brief. */
    const chosen = draft.page || draft.presenter || draft.influencer || draft.narrator;
    if (chosen) { supplier = chosen; to = accountByLabel[chosen]; }
    title = draft.service;
  }
  productionDraft = draft; productionReview = {title,supplier,to,production,brief,amount:0};
  go('services');
}

/* ---------- ad orders ---------- */
const tariffFormats = [
  {key:'story',label:'استوری',scope:'یک استوری · ۲۴ ساعت'},{key:'post',label:'پست',scope:'یک پست · حداقل ۷ روز'},{key:'reel',label:'ریلز',scope:'یک ریلز تا ۶۰ ثانیه · حداقل ۷ روز'},
  {key:'share',label:'اشتراک‌گذاری',scope:'بازنشر محتوای موجود'},{key:'carousel',label:'پست اسلایدی',scope:'۲ تا ۱۰ تصویر · حداقل ۷ روز'},{key:'addstory',label:'ادد استوری',scope:'افزودن پست یا ریلز به استوری · ۲۴ ساعت'}
];
const tariffTable = items => `<div class="tariff-scroll"><table class="tariffs"><caption>تعرفهٔ انتشار</caption><thead><tr><th scope="col">قالب</th><th scope="col">تعهد انتشار</th><th scope="col">مبلغ</th></tr></thead><tbody>${items.map(item => `<tr><th scope="row">${safe(item.label)}</th><td>${safe(item.scope)}</td><td>${item.rate ? cash(item.rate) : 'پس از بررسی'}</td></tr>`).join('')}</tbody></table></div>`;
function adUploadFields(tariff) {
  if (tariff.key === 'share' || tariff.key === 'addstory') return '<label>لینک محتوای اصلی<input name="source" type="url" required dir="ltr"></label>';
  const reel = tariff.key === 'reel', carousel = tariff.key === 'carousel';
  return `<label>${reel ? 'ویدیوی ریلز' : carousel ? 'تصاویر پست اسلایدی (۲ تا ۱۰ تصویر)' : 'بنر یا ویدیوی تبلیغ'}<input name="creative" type="file" required ${carousel ? 'multiple' : ''} accept="${reel ? 'video/mp4,video/webm' : carousel ? 'image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,video/mp4,video/webm'}"></label>`;
}
const httpsLink = (value, message) => { let url; try { url = new URL(value); } catch {} if (url?.protocol !== 'https:') throw new Error(message); return url.href; };
async function saveCreative(data, tariff, id) {
  if (tariff.key === 'share' || tariff.key === 'addstory') return {source:httpsLink(data.get('source'),'لینک محتوا باید با HTTPS آغاز شود.'),assets:[]};
  const files = data.getAll('creative').filter(file => file.size);
  if (tariff.key === 'carousel' ? files.length < 2 || files.length > 10 : files.length !== 1) throw new Error('تعداد فایل‌ها با قالب سفارش مطابقت ندارد.');
  const allowed = tariff.key === 'reel' ? /\.(mp4|webm)$/i : tariff.key === 'carousel' ? /\.(jpe?g|png|webp)$/i : /\.(jpe?g|png|webp|mp4|webm)$/i;
  if (files.some(file => !allowed.test(file.name)) || files.reduce((sum,file) => sum + file.size,0) > 25*1024*1024) throw new Error('نوع فایل نامعتبر است یا حجم کل از ۲۵ مگابایت بیشتر است.');
  const assets = [];
  for (const file of files) { const id2 = id + '-creative-' + assets.length; await voiceFile(id2,file); assets.push({key:id2,name:file.name}); }
  return {assets};
}
function createAdOrder(index) {
  const ad = listings[index];
  const items = ad.own ? (ad.tariffs.length ? ad.tariffs : tariffFormats.map(item => ({...item,rate:0}))) : ad.channel === 'اینستاگرام' ? tariffFormats.map((item,i) => ({...item,rate:ad.rate*(i+1)})) : [{label:'انتشار تبلیغ',scope:'یک نوبت انتشار',rate:ad.rate}];
  openForm(`تبلیغ در ${safe(ad.name)}`,tariffTable(items) + `<label>قالب انتشار<select name="tariff">${items.map((item,i) => `<option data-format="${item.key || ''}" value="${i}">${item.label} · ${item.rate ? cash(item.rate) : 'استعلام قیمت'}</option>`).join('')}</select></label>
    <label>موضوع تبلیغ<input name="subject" required maxlength="120"></label><label>متن کپشن<textarea name="caption" required rows="4" maxlength="2200"></textarea></label>
    <label>شناسهٔ تگ (اختیاری)<input name="tag" placeholder="@username" dir="ltr" maxlength="31"></label><div data-ad-media>${adUploadFields(items[0])}</div><p class="meta">حداکثر حجم کل فایل‌ها ۲۵ مگابایت است.</p>`,async data => {
    const subject = data.get('subject').trim(), caption = data.get('caption').trim(), tag = data.get('tag').trim();
    if (!subject || !caption) throw new Error('موضوع و کپشن تبلیغ را وارد کنید.');
    if (tag && !/^@?[a-zA-Z0-9_.]{1,30}$/.test(tag)) throw new Error('شناسهٔ تگ معتبر نیست.');
    const tariff = items[Number(data.get('tariff'))], id = crypto.randomUUID();
    const media = await saveCreative(data,tariff,id);
    postOrders([{id,to:ad.own || accountByLabel[ad.name],title:tariff.label + ' در ' + ad.name,supplier:ad.name,amount:tariff.rate,brief:subject,ad:{caption,tag,format:tariff.label,...media}}]);
    go('orders');
  });
}
const briefFields = '<label>توضیحات سفارش<textarea name="brief" required maxlength="1500" rows="4"></textarea></label><div class="actions"><button type="button" data-assist="text">الگوی متن تبلیغ</button><button type="button" data-assist="image">الگوی سفارش تصویر</button></div><p class="meta">این الگوها برای پیش‌نویس‌اند. دستیار هوش مصنوعی هنوز متصل نیست.</p>';
function openCollab() {
  const items = [...selected].map(i => listings[i]).filter(item => item && !item.hidden);
  if (!items.length) return openForm('جدول همکاری','<p>از کارت رسانه‌ها، گزینهٔ «همکاری چندرسانه‌ای» را انتخاب کنید.</p>',() => {});
  const table = `<table><thead><tr><th>رسانه</th><th>تعرفه</th></tr></thead><tbody>${items.map(item => `<tr><td>${safe(item.name)}</td><td>${cash(item.rate)}</td></tr>`).join('')}</tbody><tfoot><tr><th>مجموع</th><td>${cash(items.reduce((sum,item) => sum + item.rate,0))}</td></tr></tfoot></table>`;
  requireOrderSession(() => openForm('همکاری چندرسانه‌ای',table + briefFields,data => {
    if (items.length < 2) throw new Error('برای همکاری چندرسانه‌ای دست‌کم دو رسانه انتخاب کنید.');
    const brief = data.get('brief').trim();
    if (!brief) throw new Error('توضیحات سفارش را وارد کنید.');
    postOrders(items.map(item => ({title:'همکاری چندرسانه‌ای · ' + item.name,to:item.own || accountByLabel[item.name],supplier:item.name,amount:item.rate,brief})));
    selected.clear(); go('orders');
  }));
}

/* ---------- order life cycle ---------- */
const ownerStages = {
  review:['در انتظار بررسی','بررسی و تصمیم‌گیری'], pending:['در انتظار پذیرش','پذیرش از طرف ناشر'], quoted:['در انتظار تأیید هزینه','تأیید هزینه از طرف سفارش‌دهنده'],
  accepted:['در حال اجرا','ثبت تحویل یا لینک انتشار'], delivered:['تحویل شده','پیگیری تأیید مشتری و بستن سفارش'], complete:['تکمیل شده','سفارش بسته شده است'],
  rejected:['انجام نشد','دلیل آن ثبت شده است'], cancelled:['لغو شده','سفارش‌دهنده آن را لغو کرده است']
};
const orderValue = order => order.amount || order.quote || 0;
const feeOf = order => Math.round(orderValue(order)/10);
function postOrders(orders) {
  const buyer = me();
  if (buyer?.role !== 'buyer') throw new Error('برای ثبت سفارش ابتدا وارد حساب سفارش‌دهنده شوید.');
  const created = new Date().toISOString();
  for (const order of orders) { const status = userOf(order.to)?.status === 'ok' ? 'pending' : 'review'; db.orders.unshift({...order,id:order.id || crypto.randomUUID(),buyer:buyer.id,contactMobile:buyer.mobile,status,created,history:[{status,at:created}]}); }
  saveDb();
}
/* An order for a member goes straight to that member; only orders without one wait for an admin. */
/* `open` notes are visible to everyone on the order; other notes only to admins. */
function transition(order, status, note, open = false) {
  order.status = status;
  order.history.push({status,at:new Date().toISOString(),by:me()?.display,...(note ? {note,open} : {})});
  saveDb();
}
function attachments(order) {
  const files = [...(order.ad?.assets || []).map(item => item.key),...(order.scriptName ? [order.id + '-script'] : [])];
  return files.map((id,i) => `<a class="site-link" data-voice-file="${safe(id)}" aria-disabled="true">پیوست ${fmt.format(i+1)}</a>`).join('');
}
function orderBody(order) {
  return `<p class="voice-brief">${safe(order.brief)}</p>${order.rejection && order.status === 'rejected' ? `<p>دلیل · ${safe(order.rejection)}</p>` : ''}${order.revision && order.status === 'accepted' ? `<p>درخواست اصلاح · ${safe(order.revision)}</p>` : ''}${productionSummary(order)}
    ${order.voice ? `<p class="meta">فرمت درخواستی · ${safe(order.output)}</p>` : ''}${order.script ? `<details><summary>متن خوانش</summary><p class="voice-brief">${safe(order.script)}</p></details>` : ''}
    ${order.ad ? `<details><summary>محتوای تبلیغ</summary><p>${safe(order.ad.format)}</p><p class="voice-brief">${safe(order.ad.caption)}</p>${order.ad.tag ? `<p>شناسهٔ تگ · <bdi>${safe(order.ad.tag)}</bdi></p>` : ''}${order.ad.source ? `<p><a href="${safe(order.ad.source)}" target="_blank" rel="noopener noreferrer">محتوای اصلی</a></p>` : ''}</details>` : ''}
    ${order.deliveryUrl ? `<p><a href="${safe(order.deliveryUrl)}" target="_blank" rel="noopener noreferrer">مشاهدهٔ لینک تحویل یا انتشار</a></p>` : ''}${order.deliveryKey ? `<audio class="voice-audio" data-voice-file="${safe(order.deliveryKey)}" controls aria-label="فایل اجرا"></audio>` : ''}`;
}
const orderHistory = (order, all) => `<details><summary>تاریخچهٔ سفارش</summary><ol class="events">${order.history.map(event => `<li><strong>${safe(ownerStages[event.status]?.[0] || event.status)}</strong> · ${dateTime.format(new Date(event.at))}${all && event.by ? ` · ${safe(event.by)}` : ''}${event.note && (all || event.open) ? `<small>${safe(event.note)}</small>` : ''}</li>`).join('')}</ol></details>`;
const paidLine = order => orderValue(order) ? `<p class="meta">${order.paid ? 'وجه از سفارش‌دهنده دریافت شده است.' : 'وجه هنوز دریافت نشده است.'}</p>` : '';
const signInBox = text => `<div class="box"><p>${text}</p><div class="actions">${button('ورود به حساب','login',0,'primary')}${button('ساخت حساب','tab-account')}</div></div>`;
function renderOrders() {
  const user = me();
  if (!user) return heading('پیگیری سفارش‌ها','سفارش‌دهنده‌ها و ناشران سفارش‌های خود را اینجا می‌بینند.') + signInBox('برای دیدن سفارش‌ها وارد شوید.');
  if (user.role === 'admin') return heading('پیگیری سفارش‌ها','سفارش‌ها در پیشخوان مالک مدیریت می‌شوند.') + `<div class="box">${button('باز کردن پیشخوان مالک','tab-owner',0,'primary')}</div>`;
  const publisher = isPublisher(user);
  const cards = db.orders.map((order,i) => ({order,i})).filter(({order}) => publisher ? order.to === user.id && order.status !== 'review' : order.buyer === user.id).map(({order,i}) => {
    let actions = '';
    if (publisher && user.status === 'ok') {
      if (order.status === 'pending') actions = button('پذیرش سفارش','accept',i,'primary') + button('نمی‌پذیرم','decline',i);
      if (order.status === 'accepted') actions = order.voice ? button('بارگذاری فایل اجرا','voice-deliver',i,'primary') : button('ثبت لینک تحویل','deliver',i,'primary');
    } else if (!publisher) {
      if (order.status === 'quoted') actions = button('تأیید هزینه','approve',i,'primary');
      if (order.status === 'delivered') actions = button('تأیید تحویل','finish',i,'primary') + button('درخواست اصلاح','revise',i);
      if (['review','pending','quoted'].includes(order.status)) actions += button('لغو سفارش','cancel',i);
    }
    const value = orderValue(order), buyer = userOf(order.buyer);
    return `<article class="box"><div class="row"><h3>${safe(order.title)}</h3><strong class="owner-status">${ownerStages[order.status][0]}</strong></div>
      <p>${publisher ? 'سفارش‌دهنده · ' + safe(buyer?.business || buyer?.display) : safe(order.supplier)} · ${value ? cash(value) : 'در انتظار اعلام هزینه'}${publisher && value ? ` · سهم شما پس از کارمزد ${cash(value - feeOf(order))}` : ''}</p>
      <p class="meta">شناسه <bdi>${safe(order.id)}</bdi></p>${['accepted','delivered','complete'].includes(order.status) ? paidLine(order) : ''}${publisher && order.settled ? '<p class="meta">سهم شما تسویه شده است.</p>' : ''}
      ${orderBody(order)}${orderHistory(order)}<div class="actions">${actions}${attachments(order)}</div></article>`;
  }).join('');
  const waiting = publisher && user.status !== 'ok' ? `<p class="box" role="status">${user.status === 'wait' ? 'عضویت شما در انتظار تأیید است. پس از تأیید، در فهرست دیده می‌شوید و سفارش می‌گیرید.' : 'عضویت شما رد شد' + (user.reason ? ' · ' + safe(user.reason) : '') + '. پروفایل را اصلاح کنید تا دوباره بررسی شود.'}</p>` : '';
  return heading(publisher ? 'پنل ' + safe(user.display) : 'سفارش‌های من',publisher ? 'سفارش‌ها مستقیم به شما می‌رسند. کارمزد فقط از سفارش تکمیل‌شده کم می‌شود.' : 'وضعیت هر سفارش و کاری که باید انجام دهید.') + waiting + (cards || '<p class="box">هنوز سفارشی ثبت نشده است.</p>');
}

/* ---------- registration forms, one per role ---------- */
const messengerHosts = {'بله':['bale.ai','ble.ir'],'ایتا':['eitaa.com'],'تلگرام':['t.me','telegram.me'],'واتس‌اپ':['whatsapp.com','wa.me'],'روبیکا':['rubika.ir']};
const voiceSampleText = 'از یک ایدهٔ کوچک شروع می‌کنیم و آن را به داستانی تبدیل می‌کنیم که شنیده شود.';
const sampleStyles = {teaser:'تیزر',announcement:'اعلام',free:'سبک دلخواه'};
const brandIcon = path => `<svg class="brand-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M4 16C5 9 10 5 16 4M8 17c1-5 4-8 10-9" stroke="#39a9bc" stroke-width="2.2" stroke-linecap="round"/><path d="${path}" stroke="#14577b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const roleIcons = {buyer:'M12 16h15l-2 7H14zm4 11h.1m7 0h.1',owner:'M13 13h14v12H13zm4 4h6m-6 4h4',voice:'M18 14a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zm-3 5a6 6 0 0 0 12 0m-6 6v3',presenter:'M21 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6m-6 13a6 6 0 0 1 12 0'};
roleIcons.influencer = roleIcons.presenter;
function publicLink(value, hosts, profile = false) {
  let url;
  try { url = new URL(value); } catch { throw new Error('لینک را به‌صورت کامل و با HTTPS وارد کنید.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !hosts.includes(url.hostname.replace(/^www\./,'')) || url.pathname === '/') throw new Error('نشانی با شبکهٔ انتخاب‌شده مطابقت ندارد.');
  if (profile && (!/^\/[\w.]+\/?$/.test(url.pathname) || /^\/(explore|accounts|direct|reels?)\/?$/i.test(url.pathname))) throw new Error('لینک پروفایل عمومی اینستاگرام را وارد کنید.');
  return url.href;
}
function openRegistration(role, next) {
  const editing = me()?.role === role, existing = editing ? me() : {};
  let details = '';
  if (role === 'influencer') details = field('لینک پروفایل عمومی اینستاگرام','instagram',existing.instagram,'type="url" required dir="ltr"') + field('حوزهٔ فعالیت','genre',existing.genre,'required maxlength="100"');
  else if (role === 'owner') details = `<p class="meta">لینک پروفایل عمومی اینستاگرام و ژانر صفحه الزامی‌اند.</p>${field('لینک صفحهٔ عمومی اینستاگرام','instagram',existing.instagram,'type="url" required dir="ltr"')}${field('ژانر صفحه','genre',existing.genre,'required maxlength="100"')}
    <label class="pick"><input type="checkbox" name="public" required ${existing.instagram ? 'checked' : ''}> صفحه عمومی و قابل مشاهده است.</label>
    <fieldset><legend>آمار اختیاری مخاطب</legend><div class="production-grid">${field('درصد زنان','women',existing.women,'type="number" min="0" max="100" step="0.1"')}${field('درصد مردان','men',existing.men,'type="number" min="0" max="100" step="0.1"')}${numericInput('بازدید ماهانه','views',existing.views)}${numericInput('تعداد دنبال‌کنندگان','followers',existing.followers)}</div></fieldset>
    <fieldset><legend>لینک کانال‌های دیگر (اختیاری)</legend>${Object.keys(messengerHosts).map((name,index) => field(name,'network'+index,existing.networks?.[name],'type="url" dir="ltr"')).join('')}</fieldset>
    <fieldset><legend>تعرفهٔ انتشار به تومان (اختیاری)</legend><p class="meta">برای قالب‌هایی که ارائه می‌کنید مبلغ وارد کنید.</p>${tariffFormats.map(item => numericInput(item.label + ' · تومان',item.key,existing.tariffs?.find(t => t.key === item.key)?.rate)).join('')}</fieldset>`;
  else if (role === 'voice') details = `<p>این جمله را با سه اجرای متفاوت ضبط کنید.</p><blockquote>${voiceSampleText}</blockquote>${Object.entries(sampleStyles).map(([name,label]) => `<label>${label}${existing.samples?.[name] ? ' (نمونه ثبت شده)' : ''}<input type="file" name="${name}" accept=".mp3,.wav" ${existing.samples?.[name] ? '' : 'required'}></label>`).join('')}<p class="meta">فرمت MP3 یا WAV · حداکثر ۱۰ مگابایت برای هر نمونه</p>`;
  else if (role === 'presenter') details = field('زمینهٔ اجرا','specialty',existing.specialty,'required maxlength="120"') + field('لینک نمونه‌کار','portfolio',existing.portfolio,'type="url" dir="ltr"') + field('زبان یا گویش اجرا','language',existing.language,'maxlength="100"');
  else details = field('نام برند یا کسب‌وکار (اختیاری)','business',existing.business,'maxlength="100"');
  details += `<fieldset><legend>راه ارتباطی</legend>${field('موبایل، برای ورود و تماس پشتیبانی','mobile',existing.mobile,'type="tel" dir="ltr" required maxlength="16"')}${field('ایمیل (اختیاری)','email',existing.email,'type="email" dir="ltr" maxlength="120"')}<p class="meta">این اطلاعات در کارت عمومی نمایش داده نمی‌شوند.</p></fieldset>` + (editing ? '' : newPassword);
  openForm((editing ? 'ویرایش پروفایل ' : 'ثبت‌نام ') + accountRoles[role],field('نام نمایشی','display',existing.display,'required maxlength="80"') + field(role === 'presenter' ? 'شهرهای محل اجرا' : 'شهر','city',existing.city,'required maxlength="100"') + details,async data => {
    const text = name => (data.get(name) || '').trim();
    const profile = {display:text('display'),city:text('city'),mobile:mobileOf(data.get('mobile')),email:text('email')};
    if (!profile.display || !profile.city) throw new Error('نام و شهر را مشخص کنید.');
    if (!(editing && profile.mobile === existing.mobile)) uniqueAccount(role,profile.mobile,existing.id);
    const secret = editing ? {} : await secretOf(readPassword(data));
    if (role === 'owner' || role === 'influencer') {
      profile.instagram = publicLink(data.get('instagram'),['instagram.com'],true); profile.genre = text('genre');
      if (!profile.genre) throw new Error(role === 'owner' ? 'ژانر و عمومی بودن صفحه را مشخص کنید.' : 'حوزهٔ فعالیت را مشخص کنید.');
    }
    if (role === 'owner') {
      for (const name of ['women','men']) profile[name] = data.get(name);
      for (const name of ['views','followers']) profile[name] = groupedValue(data,name,0,10000000000);
      if (Number(profile.women) + Number(profile.men) > 100) throw new Error('جمع درصدهای مخاطب نمی‌تواند بیشتر از ۱۰۰ باشد.');
      profile.networks = {};
      Object.entries(messengerHosts).forEach(([name,hosts],index) => { const value = data.get('network'+index); if (value) profile.networks[name] = publicLink(value,hosts); });
      profile.tariffs = tariffFormats.map(item => ({...item,rate:groupedValue(data,item.key,1000,1000000000)})).filter(item => item.rate !== '');
    } else if (role === 'voice') {
      profile.samples = {...existing.samples};
      const uploads = Object.keys(sampleStyles).map(name => [name,data.get(name)]).filter(([,file]) => file?.size);
      if (Object.keys(sampleStyles).some(name => !profile.samples[name] && !uploads.some(([style]) => style === name))) throw new Error('برای هر سه سبک نمونه‌صدا بارگذاری کنید.');
      if (uploads.some(([,file]) => !/\.(mp3|wav)$/i.test(file.name) || file.size > 10*1024*1024)) throw new Error('نمونه باید MP3 یا WAV و حداکثر ۱۰ مگابایت باشد.');
      for (const [name,file] of uploads) { const id = 'profile-voice-' + name + '-' + crypto.randomUUID(); await voiceFile(id,new Blob([file],{type:/\.mp3$/i.test(file.name) ? 'audio/mpeg' : 'audio/wav'})); profile.samples[name] = id; }
    } else if (role === 'presenter') {
      for (const name of ['specialty','portfolio','language']) profile[name] = text(name);
      if (!profile.specialty) throw new Error('زمینهٔ اجرا را وارد کنید.');
      if (profile.portfolio) profile.portfolio = httpsLink(profile.portfolio,'لینک نمونه‌کار باید با HTTPS آغاز شود.');
    } else if (role === 'buyer') profile.business = text('business');
    if (editing) { const user = me(); Object.assign(user,profile); if (user.status === 'no') user.status = 'wait'; saveDb(); return; }
    const user = {...profile,...secret,id:crypto.randomUUID(),role,status:role === 'buyer' ? 'ok' : 'wait',at:Date.now()};
    db.users.push(user); saveDb(); signIn(user);
    later(next || (() => go(role === 'buyer' ? 'market' : 'account')));
  },editing ? 'ذخیره' : 'ثبت‌نام');
}
const roleCard = (role, title, style = 'outline') => `<article class="card"><div class="row card-top">${brandIcon(roleIcons[role])}<h3>${title}</h3></div>${button(me()?.role === role ? 'ویرایش پروفایل' : 'ثبت‌نام','register-role',Object.keys(accountRoles).indexOf(role),style)}</article>`;
function renderPartners() {
  return heading('همکاری با پیام‌آوران','ثبت‌نام و ساخت پروفایل رایگان است. کارمزد فقط از سفارش تکمیل‌شده کم می‌شود.',me() ? '' : button('قبلاً ثبت‌نام کرده‌ام','login-owner')) + '<div class="grid account-grid">' + roleCard('owner','صاحب پیج و کانال','primary') + roleCard('influencer','اینفلوئنسر','primary') + roleCard('voice','گوینده','primary') + roleCard('presenter','مجری','primary') + '</div>';
}
function renderInfluencers() {
  return heading('همکاری با اینفلوئنسرها','برای حضور در ویدیوی تبلیغاتی، از میان پروفایل‌های نمونه انتخاب کنید.') + '<div class="grid">' + people.influencer.map((name,i) => `<article class="card"><div class="row card-top">${brandIcon(roleIcons.presenter)}<h3>${safe(name)}</h3></div><p class="meta">${accountByLabel[name] ? 'عضو تأییدشده' : 'پروفایل نمونه'}</p>${button('انتخاب برای سفارش','pick-influencer',i,'primary')}</article>`).join('') + '</div>';
}
const renderSupport = () => heading('تماس با پشتیبانی','برای پیگیری درخواست، شناسهٔ سفارش را همراه پیام خود بفرستید.') + '<div class="box"><a href="https://ir.linkedin.com/company/payamavaran" target="_blank" rel="noopener noreferrer">صفحهٔ مؤسسهٔ پیام‌آوران در لینکدین</a></div>';

/* ---------- account page ---------- */
function profileDetails(user) {
  const stats = [['زنان',user.women,'٪'],['مردان',user.men,'٪'],['بازدید ماهانه',user.views,''],['دنبال‌کننده',user.followers,'']].filter(([,value]) => value !== '' && value !== undefined);
  return `<p>${safe(user.city)}${user.genre ? ' · ' + safe(user.genre) : ''}${user.business ? ' · ' + safe(user.business) : ''}${user.specialty ? ' · ' + safe(user.specialty) : ''}${user.language ? ' · ' + safe(user.language) : ''}</p>
    ${stats.length ? `<div class="actions profile-stats">${stats.map(([label,value,suffix]) => `<span>${label} · ${fmt.format(Number(value))}${suffix}</span>`).join('')}</div>` : ''}
    <div class="actions">${user.instagram ? `<a href="${safe(user.instagram)}" target="_blank" rel="noopener noreferrer">اینستاگرام</a>` : ''}${Object.entries(user.networks || {}).map(([name,url]) => `<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('')}${user.portfolio ? `<a href="${safe(user.portfolio)}" target="_blank" rel="noopener noreferrer">نمونه‌کار مجری</a>` : ''}</div>
    ${user.tariffs?.length ? tariffTable(user.tariffs) : ''}${Object.entries(user.samples || {}).map(([name,id]) => `<p>${sampleStyles[name]}</p><audio class="voice-audio" controls data-voice-file="${safe(id)}" aria-label="${sampleStyles[name]}"></audio>`).join('')}`;
}
function renderAccount() {
  const user = me();
  const mine = db.orders.filter(order => order.status === 'complete' && (!user || user.role === 'admin' || order.buyer === user.id || order.to === user.id));
  const fee = mine.reduce((sum,order) => sum + feeOf(order),0), income = mine.reduce((sum,order) => sum + orderValue(order),0) - fee;
  const top = user ? heading('حساب من','مشخصات، رمز و ورود و خروج.') + `<article class="box"><div class="row"><h3>${safe(user.display)} · ${user.role === 'admin' ? adminPerms[user.perm] : accountRoles[user.role]}</h3><strong class="owner-status">${userStates[user.status]}</strong></div>${user.role === 'admin' ? '' : profileDetails(user)}
      <div class="actions">${user.role === 'admin' ? button('باز کردن پیشخوان مالک','tab-owner',0,'primary') : button('سفارش‌ها','tab-orders',0,'primary') + button('ویرایش پروفایل','register-role',Object.keys(accountRoles).indexOf(user.role))}${user.hash ? button('تغییر رمز','password') : ''}${button('خروج','logout')}</div></article>`
    : `<section class="box"><h2>امتحان سایت بدون رمز</h2><p>یک نقش را انتخاب کنید تا با حساب نمونه وارد شوید.</p>${demoButtons(['admin','buyer','owner'])}</section><section class="box"><h2>ورود با حساب خودم</h2><div class="actions">${button('ورود کاربران','login')}${button('ورود مالک پلتفرم','owner-login')}</div></section>` +
      heading('ثبت‌نام','نوع همکاری خود را انتخاب کنید. اطلاعات در همین مرورگر ذخیره می‌شوند.') + `<div class="grid account-grid">${Object.entries(accountRoles).map(([role,label]) => roleCard(role,label)).join('')}</div>`;
  return top + heading('پنل سفارش و تسویه','برای بررسی گردش سفارش، نقش آزمایشی را تغییر دهید.') + `<div class="grid">
    <article class="card"><h3>حساب آزمایشی</h3><p class="meta">${user && Object.values(DEMO).includes(user.id) ? demoLabels[user.role] : 'بدون ثبت‌نام، سایت را از نگاه هر نقش ببینید.'}</p><div class="row">${button('تنظیم حساب و نقش','profile')}</div></article>
    <article class="card"><h3>کیف پول مشتری</h3><strong>${cash(state.balance)}</strong><p class="meta">افزایش موجودی شبیه‌سازی می‌شود.</p><div class="row">${button('شارژ آزمایشی','topup')}</div></article>
    <article class="card"><h3>تسویهٔ آزمایشی</h3><p>سهم مجریان · ${cash(income)}</p><p>پورسانت پلتفرم · ${cash(fee)}</p><p class="meta">نرخ نمونه · ۱۰ درصد، فقط از سفارش‌های تکمیل‌شده</p></article></div>`;
}

/* ---------- owner desk ---------- */
let ownerFilter = 'all', ownerSearch = '', ownerView = '';
const ownerViews = () => [['orders','سفارش‌ها',can('orders') || can('money')],['applications','درخواست‌های همکاری',can('members')],['users','کاربران',can('members')],['admins','مدیران',can('all')]].filter(view => view[2]);
const normal = value => decimalDigits(value).toLocaleLowerCase('fa').replace(/[يى]/g,'ی').replace(/ك/g,'ک');
function memberCard(user, actions) {
  return `<article class="box"><div class="row"><h3>${safe(user.display)} · ${accountRoles[user.role] || adminPerms[user.perm]}</h3><strong class="owner-status">${userStates[user.status]}</strong></div><p><bdi>${safe(user.mobile)}</bdi>${user.email ? ` · ${safe(user.email)}` : ''} · عضویت ${dateTime.format(new Date(user.at))}</p>${user.role === 'admin' ? '' : profileDetails(user)}${user.reason && user.status === 'no' ? `<p>دلیل رد · ${safe(user.reason)}</p>` : ''}<div class="actions">${actions}</div></article>`;
}
function ownerDashboard() {
  if (!isAdmin()) return `<section class="box"><h1>پیشخوان مالک پیام‌آوران</h1><div class="actions">${button('ورود با مدیر نمونه، بدون رمز','demo-admin',0,'primary')}${button('ورود با موبایل و رمز','owner-login')}</div></section>`;
  const views = ownerViews();
  if (!views.some(view => view[0] === ownerView)) ownerView = views[0][0];
  const waiting = db.users.filter(user => user.status === 'wait');
  const tabs = `<div class="filters">${views.map(([name,label]) => `<button data-owner-view="${name}" aria-pressed="${ownerView === name}">${label}${name === 'applications' && waiting.length ? ` (${fmt.format(waiting.length)})` : ''}</button>`).join('')}${button('حساب من','tab-account')}${button('خروج','logout')}</div>`;
  const at = user => db.users.indexOf(user);
  if (ownerView === 'applications') return heading('پیشخوان مالک','درخواست‌های همکاری در انتظار بررسی.',tabs) + (waiting.map(user => memberCard(user,button('تأیید عضویت','member-ok',at(user),'primary') + button('رد درخواست','member-no',at(user)))).join('') || '<p class="box">درخواست همکاری در انتظار نیست.</p>');
  if (ownerView === 'users') return heading('پیشخوان مالک','همهٔ سفارش‌دهنده‌ها و ناشران ثبت‌شده.',tabs) + (db.users.filter(user => user.role !== 'admin').map(user => memberCard(user,(user.status === 'off' ? button('رفع مسدودی','member-ok',at(user)) : button('مسدود کردن','member-off',at(user))) + (user.hash ? button('ساخت رمز تازه','member-reset',at(user)) : ''))).join('') || '<p class="box">هنوز کسی ثبت‌نام نکرده است.</p>');
  if (ownerView === 'admins') return heading('پیشخوان مالک','هر مدیر فقط بخش مربوط به کار خود را می‌بیند.',tabs) + `<div class="actions" style="margin-bottom:14px">${button('افزودن مدیر','admin-add',0,'primary')}</div>` + db.users.filter(user => user.role === 'admin').map(user => memberCard(user,user.id === me().id ? '' : (user.status === 'off' ? button('رفع مسدودی','member-ok',at(user)) : button('مسدود کردن','member-off',at(user))) + (user.hash ? button('ساخت رمز تازه','member-reset',at(user)) : ''))).join('');
  const query = normal(ownerSearch.trim());
  const steps = order => ({review:[['pending','تأیید و ارجاع'],['rejected','رد درخواست']],pending:[...(orderValue(order) ? [['accepted','ثبت شروع اجرا']] : [['quoted','اعلام هزینه']]),['rejected','رد درخواست']],accepted:[['delivered','ثبت تحویل']],delivered:[['complete','بستن سفارش']]}[order.status] || []);
  const cards = db.orders.map((order,index) => ({order,index})).filter(({order}) => (ownerFilter === 'all' || order.status === ownerFilter) && [order.title,order.id,order.supplier,order.contactMobile].some(value => normal(value).includes(query))).map(({order,index}) => {
    const stage = ownerStages[order.status], buyer = userOf(order.buyer), to = userOf(order.to), value = orderValue(order);
    const actions = (can('orders') ? steps(order).map(([status,label]) => `<button data-owner-step="${status}" data-index="${index}" class="${status === 'rejected' ? 'outline' : 'primary'}">${label}</button>`).join('') : '') +
      (can('money') && value && !order.paid && ['accepted','delivered','complete'].includes(order.status) ? button('ثبت دریافت وجه','paid',index) : '') + (can('money') && order.paid && order.to && !order.settled && order.status === 'complete' ? button('ثبت تسویه با ناشر','settled',index) : '');
    return `<article class="box"><div class="row"><h3>${safe(order.title)}</h3><strong class="owner-status">${stage[0]}</strong></div><p class="meta">شناسه <bdi>${safe(order.id)}</bdi> · ثبت ${dateTime.format(new Date(order.created))}</p>
      <p>سفارش‌دهنده · ${safe(buyer?.display)} · تماس <bdi>${safe(order.contactMobile)}</bdi></p><p>مسیر سفارش · ${safe(order.supplier || 'در انتظار تعیین مجری')}${to ? ` · ناشر ${safe(to.display)} <bdi>${safe(to.mobile)}</bdi>` : ' · بدون حساب ناشر، هماهنگی با مدیر'}</p>
      <p>${value ? `پرداختی مشتری ${cash(value)} · سهم ناشر ${cash(value - feeOf(order))} · پورسانت ${cash(feeOf(order))}` : 'هزینه اعلام نشده'}${order.settled ? ' · تسویه شده' : ''}</p>${['accepted','delivered','complete'].includes(order.status) ? paidLine(order) : ''}
      <p>اقدام بعدی · ${stage[1]}</p>${orderBody(order)}${orderHistory(order,true)}<div class="actions owner-actions">${actions}${attachments(order)}</div></article>`;
  }).join('');
  const counts = [['all','همهٔ سفارش‌ها'],...Object.entries(ownerStages).map(([name,value]) => [name,value[0]])].map(([name,label]) => `<button class="outline" data-owner-filter="${name}" aria-pressed="${ownerFilter === name}"><strong>${fmt.format(name === 'all' ? db.orders.length : db.orders.filter(order => order.status === name).length)}</strong><span>${label}</span></button>`).join('');
  return heading('پیشخوان مالک پیام‌آوران','مدیریت سفارش‌ها و پیگیری مسیر اجرا.',tabs) + `<div class="owner-counts">${counts}</div><form id="owner-search" class="owner-search"><label>جست‌وجو با نام سفارش، شناسه، مجری یا موبایل<input name="query" value="${safe(ownerSearch)}" maxlength="200"></label><button class="outline">جست‌وجو</button></form>` + (cards || '<p class="box">سفارشی با این مشخصات پیدا نشد.</p>');
}
function ownerStep(order, status) {
  const from = order.status, reject = status === 'rejected';
  const publishers = db.users.filter(user => isPublisher(user) && user.status === 'ok');
  const extra = status === 'pending' ? `<label>ارجاع به<select name="to"><option value="">بدون حساب ناشر، هماهنگی با مدیر</option>${publishers.map(user => `<option value="${user.id}" ${user.id === order.to ? 'selected' : ''}>${safe(user.display)} · ${accountRoles[user.role]}</option>`).join('')}</select></label>`
    : status === 'quoted' ? numericInput('هزینه به تومان','quote','','required') : status === 'delivered' ? '<label>لینک تحویل یا انتشار (اختیاری)<input name="url" type="url" dir="ltr"></label>' : '';
  openForm(ownerStages[status][0],extra + `<label>${reject ? 'دلیل رد (قابل مشاهده برای سفارش‌دهنده)' : 'یادداشت داخلی (اختیاری)'}<textarea rows="3" name="note" maxlength="500" ${reject ? 'required' : ''}></textarea></label>`,data => {
    const live = db.orders.find(item => item.id === order.id), note = data.get('note').trim();
    if (!live || live.status !== from) throw new Error('وضعیت این سفارش عوض شده است. صفحه را دوباره باز کنید.');
    if (reject) { if (!note) throw new Error('دلیل رد را وارد کنید.'); live.rejection = note; }
    if (status === 'pending') live.to = data.get('to') || null;
    if (status === 'quoted') { live.quote = groupedValue(data,'quote',1000,10000000000); if (!live.quote) throw new Error('مبلغ را وارد کنید.'); }
    if (status === 'delivered' && data.get('url')) live.deliveryUrl = httpsLink(data.get('url'),'لینک باید با HTTPS آغاز شود.');
    transition(live,status,note,reject);
  });
}
function addAdmin() {
  openForm('افزودن مدیر',field('نام','display','','required maxlength="80"') + field('موبایل','mobile','','type="tel" dir="ltr" required maxlength="16"') + `<label>حوزهٔ کار<select name="perm">${Object.entries(adminPerms).map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>` + newPassword,async data => {
    const mobile = mobileOf(data.get('mobile')); uniqueAccount('admin',mobile);
    const secret = await secretOf(readPassword(data));
    db.users.push({...secret,id:crypto.randomUUID(),role:'admin',perm:data.get('perm'),display:data.get('display').trim(),city:'',mobile,email:'',status:'ok',at:Date.now()}); saveDb();
  });
}

/* ---------- shell ---------- */
const pages = {market:renderMarket, services:renderServices, orders:renderOrders, owner:ownerDashboard, account:renderAccount, voices:renderVoices, support:renderSupport, partners:renderPartners, influencers:renderInfluencers};
function render() {
  syncCatalog();
  panel.innerHTML = pages[tab]();
  void loadVoiceAttachments();
  document.body.classList.toggle('owner-page',tab === 'owner');
  document.body.classList.toggle('inner-page',tab !== 'market');
  $('#owner-link').hidden = !isAdmin();
  $('#account-link').textContent = me() ? me().display : 'حساب کاربری';
  document.querySelectorAll('nav [data-tab]').forEach(control => { if (control.dataset.tab === tab) control.setAttribute('aria-current','page'); else control.removeAttribute('aria-current'); });
}
function go(page) { tab = page; render(); panel.focus({preventScroll:true}); if (page === 'market') panel.scrollIntoView({block:'start'}); else scrollTo(0,0); }
function openForm(title, content, handler, label = 'ثبت') {
  fields.innerHTML = `<h2>${title}</h2>${content}`; error.textContent = ''; submit = handler;
  form.querySelector('[type=submit]').textContent = label;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
form.addEventListener('change',event => { if (event.target.name === 'tariff') form.querySelector('[data-ad-media]').innerHTML = adUploadFields({key:event.target.selectedOptions[0].dataset.format}); });
form.addEventListener('input',event => {
  if (!event.target.matches('[data-grouped]')) return;
  const digits = decimalDigits(event.target.value).replace(/[٬،,\s]/g,'');
  if (/^\d{1,12}$/.test(digits)) event.target.value = fmt.format(Number(digits));
});
const actions = {
  login:() => openLogin(), 'login-owner':() => openLogin('owner'), 'owner-login':() => openLogin('admin'),
  logout:() => { signIn(null); go('account'); },
  'buyer-signup':() => openRegistration('buyer',resume),
  'tab-account':() => go('account'), 'tab-orders':() => go('orders'), 'tab-owner':() => go('owner'),
  'demo-admin':() => demoLogin('admin'), 'demo-buyer':() => demoLogin('buyer'), 'demo-owner':() => demoLogin('owner'),
  'register-role':index => { const role = Object.keys(accountRoles)[index]; if (me() && me().role !== role) openForm('ثبت‌نام ' + accountRoles[role],'<p>الان با حساب دیگری وارد شده‌اید. برای ساخت حساب تازه از آن خارج می‌شوید.</p>',() => { signIn(null); later(() => openRegistration(role)); },'خروج و ادامه'); else openRegistration(role); },
  password:() => openForm('تغییر رمز',field('رمز فعلی','current','','type="password" autocomplete="current-password" required dir="ltr"') + newPassword,async data => { const user = me(); if (user.hash !== await hashOf(data.get('current'),user.salt)) throw new Error('رمز فعلی درست نیست.'); Object.assign(user,await secretOf(readPassword(data))); saveDb(); }),
  profile:() => openForm('حساب آزمایشی',`<p class="meta">با این حساب‌ها و یک سفارش نمونه، گردش کار را از نگاه هر سه نقش امتحان کنید.</p><label>نقش<select name="role">${Object.entries(demoLabels).map(([value,label]) => `<option value="${value}" ${me()?.id === DEMO[value] ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`,data => { demoSeed(); const role = data.get('role'); signIn(userOf(DEMO[role])); later(() => go(role === 'admin' ? 'owner' : 'orders')); },'ورود'),
  topup:() => openForm('افزایش موجودی آزمایشی',numericInput('مبلغ به تومان','amount','','required'),data => { state.balance += groupedValue(data,'amount',1000,1000000000) || 0; }),
  ad:index => requireOrderSession(() => createAdOrder(index)), voice:index => requireOrderSession(() => openVoiceOrder(index)), collab:openCollab,
  'pick-influencer':index => { productionKind = 'talent'; productionDraft = {influencer:people.influencer[index],service:'ساخت ویدیوی اختصاصی'}; productionReview = null; go('services'); },
  'production-edit':() => { productionReview = null; go('services'); },
  'production-confirm':() => requireOrderSession(() => { if (!productionReview) return; postOrders([productionReview]); productionReview = null; productionDraft = {}; go('orders'); }),
  'admin-add':() => { if (can('all')) addAdmin(); }
};
const buyerSteps = {
  approve:order => openForm('تأیید هزینهٔ سفارش',`<p>هزینهٔ اعلام‌شده · ${cash(order.quote)}</p>`,() => { order.amount = order.quote; transition(order,'accepted'); },'تأیید'),
  finish:order => openForm('تأیید تحویل','<p>با تأیید، سفارش بسته می‌شود.</p>',() => transition(order,'complete'),'تأیید'),
  revise:order => openForm('درخواست اصلاح','<label>اصلاح مورد نظر<textarea name="revision" required maxlength="1500" rows="4"></textarea></label>',data => { const text = data.get('revision').trim(); if (!text) throw new Error('توضیح اصلاح را وارد کنید.'); order.revision = text; transition(order,'accepted','درخواست اصلاح · ' + text,true); }),
  cancel:order => openForm('لغو سفارش','<p>این سفارش لغو شود؟ پس از لغو باید سفارش تازه ثبت کنید.</p>',() => transition(order,'cancelled'),'لغو سفارش')
};
const publisherSteps = {
  accept:order => orderValue(order) ? openForm('پذیرش سفارش',`<p>مبلغ سفارش · ${cash(orderValue(order))}</p><p>سهم شما پس از کارمزد نمونهٔ ۱۰ درصد · ${cash(orderValue(order) - feeOf(order))}</p>`,() => transition(order,'accepted'),'پذیرش') : openForm('پذیرش و اعلام هزینه',numericInput('هزینهٔ پیشنهادی به تومان','quote','','required'),data => { const quote = groupedValue(data,'quote',1000,1000000000); if (!quote) throw new Error('مبلغ را وارد کنید.'); order.quote = quote; transition(order,'quoted'); }),
  decline:order => openForm('نپذیرفتن سفارش','<p>سفارش بسته می‌شود و کارمزدی ندارد. دلیل را سفارش‌دهنده می‌بیند.</p><label>دلیل<textarea name="reason" required maxlength="500" rows="3"></textarea></label>',data => { const reason = data.get('reason').trim(); if (!reason) throw new Error('دلیل را بنویسید.'); order.rejection = reason; transition(order,'rejected',reason,true); }),
  deliver:order => openForm('ثبت لینک تحویل','<label>لینک انتشار یا فایل خروجی<input name="url" type="url" required placeholder="https://" dir="ltr"></label>',data => { order.deliveryUrl = httpsLink(data.get('url'),'لینک باید با HTTPS آغاز شود.'); transition(order,'delivered'); }),
  'voice-deliver':order => openForm('تحویل فایل ' + safe(order.output),`<label>فایل ضبط‌شده<input name="audio" type="file" accept=".${safe(order.output.toLowerCase())}" required></label><p class="meta">حداکثر ۲۵ مگابایت در این پیش‌نمایش.</p>`,async data => {
    const file = data.get('audio');
    if (!file.size || file.size > 25*1024*1024 || !file.name.toLowerCase().endsWith('.' + order.output.toLowerCase())) throw new Error('فایل را با فرمت درخواستی و حداکثر ۲۵ مگابایت بارگذاری کنید.');
    await voiceFile(order.id + '-delivery',file); order.deliveryKey = order.id + '-delivery'; transition(order,'delivered');
  })
};
const allowedFrom = {approve:['quoted'],finish:['delivered'],revise:['delivered'],cancel:['review','pending','quoted'],accept:['pending'],decline:['pending'],deliver:['accepted'],'voice-deliver':['accepted']};
const moneySteps = {paid:'ثبت دریافت وجه', settled:'ثبت تسویه با ناشر'};
function memberAction(action, user) {
  if (!user || !can(user.role === 'admin' ? 'all' : 'members') || user.id === me().id) return;
  if (action === 'member-ok') { user.status = 'ok'; saveDb(); render(); }
  if (action === 'member-off') openForm('مسدود کردن حساب',`<p>${safe(user.display)} دیگر نمی‌تواند وارد شود و از فهرست‌ها برداشته می‌شود.</p>`,() => { user.status = 'off'; saveDb(); },'مسدود کردن');
  if (action === 'member-no') openForm('رد درخواست همکاری','<label>دلیل رد (قابل مشاهده برای متقاضی)<textarea name="reason" required maxlength="500"></textarea></label>',data => { user.status = 'no'; user.reason = data.get('reason').trim(); saveDb(); });
  if (action === 'member-reset') openForm('ساخت رمز تازه',`<p>رمز تازهٔ ${safe(user.display)} را وارد کنید و خودتان به او برسانید.</p>` + newPassword,async data => { Object.assign(user,await secretOf(readPassword(data))); saveDb(); });
}
document.addEventListener('click',event => {
  const control = event.target.closest('button');
  if (!control) return;
  const data = control.dataset;
  if (data.tab) return go(data.tab);
  if (data.saved) {
    const kind = data.saved, id = Number(data.id);
    state[kind] = state[kind].includes(id) ? state[kind].filter(item => item !== id) : [...state[kind],id]; save();
    return (panel.querySelector(`[data-saved="${kind}"][data-id="${id}"]`) || panel.querySelector(`[data-saved-filter="${kind}"]`))?.focus();
  }
  if (data.savedFilter) { if (data.savedFilter === 'savedMedia') savedMediaOnly = !savedMediaOnly; else savedVoicesOnly = !savedVoicesOnly; render(); return panel.querySelector(`[data-saved-filter="${data.savedFilter}"]`)?.focus(); }
  if (data.productionKind) { productionDraft = {brief:$('#production-form')?.elements.brief.value || ''}; productionKind = data.productionKind; render(); return panel.querySelector(`[data-production-kind="${productionKind}"]`)?.focus(); }
  if (data.voiceFormat) { voiceFormat = data.voiceFormat; render(); return panel.querySelector(`[data-voice-format="${voiceFormat}"]`)?.focus(); }
  if (data.assist) {
    const brief = form.elements.brief, guide = data.assist === 'text' ? 'نام کسب‌وکار، مخاطب، پیشنهاد اصلی و اقدام مورد انتظار را بنویسید.' : 'سوژهٔ تصویر، سبک بصری، رنگ‌ها، ابعاد و متن روی تصویر را بنویسید.';
    brief.value = brief.value ? brief.value + '\n' + guide : guide; return brief.focus();
  }
  if (data.ownerView) { ownerView = data.ownerView; return render(); }
  if (data.ownerFilter) { ownerFilter = data.ownerFilter; return render(); }
  const index = Number(data.index), action = data.action, order = db.orders[index];
  if (data.ownerStep) { if (can('orders')) ownerStep(order,data.ownerStep); return; }
  if (actions[action]) return actions[action](index);
  if (action?.startsWith('member-')) return memberAction(action,db.users[index]);
  if (moneySteps[action] && can('money')) return openForm(moneySteps[action],`<p>${safe(order.title)} · ${cash(action === 'paid' ? orderValue(order) : orderValue(order) - feeOf(order))}</p>` + field('شمارهٔ پیگیری یا توضیح (اختیاری)','ref','','maxlength="120"'),form => { const live = db.orders.find(item => item.id === order.id); live[action] = true; transition(live,live.status,[moneySteps[action],form.get('ref').trim()].filter(Boolean).join(' · ')); });
  const mine = order && (order.buyer === me()?.id ? buyerSteps : order.to === me()?.id && me()?.status === 'ok' ? publisherSteps : null);
  if (mine?.[action] && allowedFrom[action].includes(order.status)) mine[action](order);
});
form.addEventListener('submit',async event => {
  event.preventDefault();
  const control = form.querySelector('[type=submit]'), cancel = $('#close');
  if (control.disabled) return;
  control.disabled = cancel.disabled = true; error.textContent = '';
  try { await submit(new FormData(form)); save(); modal.close(); } catch (exception) { error.textContent = exception.message; } finally { control.disabled = cancel.disabled = false; }
});
modal.addEventListener('cancel',event => { if (form.querySelector('[type=submit]').disabled) event.preventDefault(); });
$('#close').addEventListener('click',() => modal.close());
panel.addEventListener('submit',event => {
  event.preventDefault();
  if (event.target.id === 'owner-search') { ownerSearch = new FormData(event.target).get('query'); render(); return panel.querySelector('#owner-search input')?.focus(); }
  if (event.target.id === 'production-form') try { reviewProduction(new FormData(event.target)); } catch (exception) { event.target.querySelector('.production-error').textContent = exception.message; }
});
panel.addEventListener('change',event => {
  const control = event.target;
  if (control.name === 'period' && control.form?.id === 'production-form') { const label = control.form.querySelector('[data-hours]'), hours = control.form.elements.hours; label.hidden = control.value !== 'hour'; hours.disabled = label.hidden; hours.required = !label.hidden; return; }
  if (control.id === 'voice-code' || control.id === 'voice-tone') { if (control.id === 'voice-tone') voiceTone = control.value; else voiceCode = decimalDigits(control.value.trim()); render(); return panel.querySelector('#' + control.id)?.focus(); }
  let selector;
  if (control.dataset.filter) { filters[control.dataset.filter] = control.value; selector = `[data-filter="${control.dataset.filter}"]`; }
  else if (control.dataset.pick !== undefined) { const index = Number(control.dataset.pick); if (control.checked) selected.add(index); else selected.delete(index); selector = `[data-pick="${index}"]`; }
  else return;
  render(); panel.querySelector(selector)?.focus();
});
/* Another tab changed accounts or orders. An open form keeps its place: it is closed so it cannot save over newer data. */
addEventListener('storage',event => {
  if (event.key !== DB_KEY) return;
  db = readDb();
  if (modal.open) { error.textContent = 'اطلاعات در زبانهٔ دیگری عوض شد. پنجره را ببندید و دوباره باز کنید.'; submit = () => { throw new Error('پنجره را ببندید و دوباره باز کنید.'); }; return; }
  if (!panel.contains(document.activeElement) || !document.activeElement.form) render();
});
modal.addEventListener('close',render);
const section = new URLSearchParams(location.search).get('section') || {desk:'owner',production:'services',rules:'support'}[location.hash.slice(1)] || location.hash.slice(1);
if (pages[section] && section !== 'market') go(section); else render();
