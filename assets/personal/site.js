/* جدول آنلاین و فرم‌ها. فرم فقط وقتی data-endpoint دارد جایی ثبت می‌شود؛ وگرنه متنش را خود بازدیدکننده در تلگرام می‌فرستد. */
(function () {
  "use strict";
  var base = document.currentScript.src.replace(/[^\/]*$/, "");
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); };
  var norm = function (c) { return c.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[آأإ]/g, "ا").replace(/ة/g, "ه"); };

  var latin = function (v) { return v.replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); };
  // لینک صفحه به نام کاربری کوتاه می‌شود؛ «وب‌سایت یا صفحهٔ دیگر» همان‌طور که هست می‌ماند.
  var handle = function (el) {
    var v = el.value.trim();
    if (el.dataset.key === "site") return v;
    return v.replace(/^(https?:\/\/)?((www|m|web|mobile)\.)?(instagram|t|telegram|x|twitter|youtube|facebook|fb|linkedin)\.(com|me)\//i, "").replace(/[?#].*$/, function (q) { return /^\?id=/.test(q) ? q : ""; }).replace(/\/+$/, "").replace(/^@/, "");
  };

  document.querySelectorAll("[data-mini]").forEach(function (box) {
    var rows = box.dataset.mini.split("|"), n = rows.length, cells = {}, down = false;
    var grid = box.querySelector(".mini-grid"), msg = box.querySelector("[role=status]");
    var key = function (r, c) { return r + "-" + c; };
    rows.forEach(function (row, r) {
      Array.from(row).forEach(function (ch, c) {
        if (ch === "#") { var b = document.createElement("span"); b.className = "blk"; grid.appendChild(b); return; }
        var i = document.createElement("input");
        i.type = "text"; i.autocomplete = "off"; i.setAttribute("autocapitalize", "off"); i.spellcheck = false;
        i.setAttribute("aria-label", "سطر " + fa(r + 1) + "، ستون " + fa(c + 1));
        i.dataset.a = ch; cells[key(r, c)] = i; grid.appendChild(i);
        var go = function (dr, dc) { var t = cells[key(r + dr, c + dc)]; if (t) { t.focus(); t.select(); } };
        i.addEventListener("focus", function () { i.select(); });
        i.addEventListener("click", function () { if (box.dataset.last === key(r, c)) down = !down; box.dataset.last = key(r, c); });
        i.addEventListener("input", function () {
          var v = i.value.replace(/[^\u0621-\u06CC]/g, ""); i.value = v ? Array.from(v).pop() : ""; i.classList.remove("bad", "ok"); msg.textContent = "";
          if (i.value) { if (down) go(1, 0); else go(0, 1); }
        });
        i.addEventListener("keydown", function (e) {
          var m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, 1], ArrowRight: [0, -1] }[e.key];
          if (m) { e.preventDefault(); down = m[0] !== 0; go(m[0], m[1]); }
          else if (e.key === "Backspace" && !i.value) { e.preventDefault(); if (down) go(-1, 0); else go(0, -1); }
        });
      });
    });
    var all = Object.keys(cells).map(function (k) { return cells[k]; });
    box.querySelector("[data-check]").addEventListener("click", function () {
      var empty = 0, bad = 0;
      all.forEach(function (i) {
        i.classList.remove("bad", "ok");
        if (!i.value) { empty++; return; }
        var ok = norm(i.value) === norm(i.dataset.a); i.classList.add(ok ? "ok" : "bad"); if (!ok) bad++;
      });
      msg.textContent = !empty && !bad ? "درست حل شد." : (bad ? fa(bad) + " خانه درست نیست. " : "") + (empty ? fa(empty) + " خانه خالی است." : "");
    });
    box.querySelector("[data-show]").addEventListener("click", function () {
      all.forEach(function (i) { i.value = i.dataset.a; i.classList.remove("bad"); i.classList.add("ok"); }); msg.textContent = "پاسخ نشان داده شد.";
    });
    box.querySelector("[data-clear]").addEventListener("click", function () {
      all.forEach(function (i) { i.value = ""; i.classList.remove("bad", "ok"); }); msg.textContent = "";
    });
    box.classList.add("ready");
  });

  document.querySelectorAll("form[data-telegram]").forEach(function (f) {
    var paper = f.querySelector("[data-paper]"), extra = f.querySelector("[data-paper-fields]");
    var prov = f.querySelector("#n-prov"), syncPaper = function () {};
    if (paper) {
      var city = f.querySelector("#n-city"), city2 = f.querySelector("#n-city2"), listBox = f.querySelector("[data-city-list]"), textBox = f.querySelector("[data-city-text]");
      var name = f.querySelector("#n-name"), nameHint = f.querySelector("[data-optional]"), zip = f.querySelector("#n-zip"), cities = null, OTHER = "شهر دیگر";
      syncPaper = function () {
        extra.hidden = !paper.checked;
        name.required = paper.checked; nameHint.textContent = paper.checked ? "برای نامهٔ کاغذی لازم است" : "اختیاری";
        extra.querySelectorAll("[data-need]").forEach(function (el) { el.required = paper.checked && !el.closest("[hidden]"); });
        if (!paper.checked) zip.setCustomValidity("");
      };
      var fill = function (names) {
        city.innerHTML = ""; city.add(new Option(names ? "انتخاب کنید" : "اول استان را انتخاب کنید", ""));
        (names || []).forEach(function (n) { city.add(new Option(n)); });
        if (names) city.add(new Option(OTHER));
        city.disabled = !names;
      };
      var showText = function (only) { listBox.hidden = only; textBox.hidden = !only && city.value !== OTHER; if (textBox.hidden) city2.value = ""; syncPaper(); };
      var pick = function () {
        city2.value = "";
        if (!prov.value) { fill(null); showText(false); return; }
        if (prov.value === "خارج از ایران") { fill(null); f.querySelector('label[for="n-city2"]').textContent = "کشور و شهر"; showText(true); return; }
        f.querySelector('label[for="n-city2"]').textContent = "نام شهر";
        if (cities) { fill(cities[prov.value]); showText(false); return; }
        // اگر فهرست شهرها بار نشود، شهر دستی نوشته می‌شود.
        fetch(base + "iran-cities.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { cities = j; pick(); }).catch(function () { showText(true); });
      };
      prov.addEventListener("change", pick);
      city.addEventListener("change", function () { showText(false); if (city.value === OTHER) city2.focus(); });
      zip.addEventListener("input", function () {
        var v = latin(zip.value).replace(/[\s-]/g, "");
        zip.setCustomValidity(!v || prov.value === "خارج از ایران" || /^\d{10}$/.test(v) ? "" : "کد پستی باید ۱۰ رقم باشد.");
      });
      prov.addEventListener("change", function () { zip.dispatchEvent(new Event("input")); });
      paper.addEventListener("change", syncPaper); fill(null); pick();
      f.addEventListener("reset", function () { setTimeout(pick); });
    }
    var out = f.querySelector(".result"), ta = f.querySelector("textarea[readonly]"), st = f.querySelector(".result [role=status]");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var need = f.querySelector("[data-min-one]"), err = f.querySelector(".err");
      if (need && !need.querySelector("input:checked")) { err.textContent = "دست‌کم یک موضوع را انتخاب کنید."; need.querySelector("input").focus(); return; }
      if (err) err.textContent = "";
      var lines = [f.dataset.title], seen = {};
      Array.from(f.elements).forEach(function (el) {
        if (!el.name || seen[el.name] || el.closest("[hidden]") || el.closest(".trap")) return;
        seen[el.name] = 1;
        var v = el.type === "checkbox" || el.type === "radio"
          ? Array.from(f.querySelectorAll('[name="' + el.name + '"]:checked')).map(function (x) { return x.value; }).join("، ")
          : el.dataset.social !== undefined ? handle(el) : el.value.trim();
        if (v) lines.push(el.name + ": " + v);
      });
      ta.value = lines.join("\n");
      var telegram = function () { out.hidden = false; st.textContent = ""; out.scrollIntoView({ block: "nearest" }); out.querySelector("[data-copy]").focus(); };
      if (!f.dataset.endpoint) { telegram(); return; }
      var btn = f.querySelector("button.dark"), done = f.querySelector(".done"), data = new URLSearchParams();
      var join = function (n) { return Array.from(f.querySelectorAll('[name="' + n + '"]:checked')).map(function (x) { return x.value; }).join("، "); };
      data.set("who", join("دربارهٔ من")); data.set("topics", join("موضوع‌ها")); data.set("website", f.elements.website.value);
      f.querySelectorAll("[data-key]").forEach(function (el) {
        if (el.closest("[hidden]")) return;
        var v = el.type === "checkbox" ? (el.checked ? "yes" : "") : el.dataset.social !== undefined ? handle(el) : el.value.trim();
        data.set(el.dataset.key, el.type === "tel" || el.id === "n-zip" ? latin(v) : v);
      });
      if (prov) {
        // social و address نسخهٔ یک‌تکه‌اند: برای شیت فعلی و برای چاپ روی پاکت.
        data.set("social", Array.from(f.querySelectorAll("[data-social]")).filter(function (el) { return el.value.trim(); }).map(function (el) { return el.dataset.key + ": " + handle(el); }).join(" | "));
        if (paper.checked) {
          var c = textBox.hidden ? city.value : city2.value.trim(), code = data.get("postal_code");
          data.set("city", c);
          data.set("address", [prov.value, c, data.get("street")].join("، ") + (code ? "، کد پستی " + code : ""));
        }
      }
      btn.disabled = true; out.hidden = true; done.textContent = "در حال ثبت…";
      var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 25000);
      fetch(f.dataset.endpoint, { method: "POST", body: data, signal: ctl.signal })
        .then(function (res) { return res.json(); })
        .then(function (res) { if (!res.ok) throw new Error(res.code); f.reset(); done.textContent = "ثبت شد. هر وقت نامه‌ها شروع شد، برایتان می‌فرستم."; })
        .catch(function () { done.textContent = "ثبت نشد. می‌توانید همین متن را در تلگرام برایم بفرستید."; telegram(); })
        .then(function () { clearTimeout(timer); btn.disabled = false; });
    });
    f.querySelector("[data-copy]").addEventListener("click", function () {
      var ok = function () { st.textContent = "کپی شد. حالا تلگرام را باز کنید و متن را بفرستید."; };
      var manual = function () { ta.focus(); ta.select(); st.textContent = "متن انتخاب شد؛ خودتان کپی کنید."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, manual); else manual();
    });
  });

  // دسته‌بندی ویدئوها و نوشته‌ها؛ انتخاب در نشانی صفحه می‌ماند.
  document.querySelectorAll("[data-list]").forEach(function (box) {
    var bar = box.querySelector(".filters"), btns = Array.from(bar.querySelectorAll("[data-filter]")), items = box.querySelectorAll("li[data-k]");
    var show = function (k) {
      if (!btns.some(function (b) { return b.dataset.filter === k; })) k = "";
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === k)); });
      items.forEach(function (li) { li.hidden = !!k && li.dataset.k !== k; });
      box.querySelectorAll("[data-about]").forEach(function (p) { p.hidden = p.dataset.about !== k; });
    };
    bar.hidden = false;
    btns.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.filter); history.replaceState(null, "", b.dataset.filter ? "#" + b.dataset.filter : location.pathname); }); });
    window.addEventListener("hashchange", function () { show(location.hash.slice(1)); });
    show(location.hash.slice(1));
  });

  // جست‌وجو؛ املای عربی و فارسی، نیم‌فاصله، اعراب و رقم‌ها یکی حساب می‌شوند.
  var norm = function (t) {
    return t.toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[أإآٱ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ی").replace(/[ةۀ]/g, "ه").replace(/[\u064b-\u065f\u0670ٔ]/g, "")
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[\u200c\u200f\s\-ـ]+/g, " ").trim();
  };
  document.querySelectorAll("[data-search]").forEach(function (box) {
    var q = box.querySelector("#q"), list = box.querySelector("ul"), st = box.querySelector("[role=status]"), dl = box.querySelector(".diner-find a"), base = dl.getAttribute("href");
    var rows = Array.from(list.children).map(function (li, i) {
      var t = norm(li.querySelector("h2").textContent), all = t + " " + norm(li.textContent + " " + li.dataset.t);
      return { li: li, i: i, t: t, tj: t.replace(/ /g, ""), all: all, aj: all.replace(/ /g, "") };
    });
    var run = function () {
      var raw = q.value.trim(), words = norm(raw).split(" ").filter(Boolean), hits = [];
      rows.forEach(function (r) {
        var ok = words.length && (words.every(function (w) { return r.all.indexOf(w) > -1; }) || r.aj.indexOf(words.join("")) > -1);
        r.li.hidden = !ok;
        if (ok) hits.push({ r: r, s: r.tj.indexOf(words.join("")) > -1 ? 2 : words.every(function (w) { return r.t.indexOf(w) > -1; }) ? 1 : 0 });
      });
      hits.sort(function (a, b) { return b.s - a.s || a.r.i - b.r.i; }).forEach(function (h) { list.appendChild(h.r.li); });
      st.textContent = !words.length ? "" : hits.length ? hits.length.toLocaleString("fa-IR") + " نتیجه" : "چیزی پیدا نشد. واژهٔ کوتاه‌تری بنویسید یا در نیما داینر بگردید.";
      dl.href = base + (raw ? "?q=" + encodeURIComponent(raw) : "");
      history.replaceState(null, "", raw ? "?q=" + encodeURIComponent(raw) : location.pathname);
    };
    q.value = new URLSearchParams(location.search).get("q") || "";
    q.addEventListener("input", run);
    q.form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    run(); q.focus();
  });

  // پخش ویدئو در همین صفحه. بدون جاوااسکریپت، یا با کلیک در برگهٔ تازه، لینک خود یوتیوب باز می‌شود.
  var links = document.querySelectorAll("a[data-video]");
  if (links.length && window.HTMLDialogElement) {
    var dlg = document.createElement("dialog"); dlg.className = "player"; dlg.setAttribute("aria-labelledby", "player-title");
    dlg.innerHTML = '<div class="frame"></div><div class="bar"><h2 id="player-title"></h2><p>ویدئو از یوتیوب پخش می‌شود و به دسترسی به یوتیوب نیاز دارد.</p><div class="actions"><button type="button" class="btn">بستن</button><a class="btn line" target="_blank" rel="noopener">باز کردن در یوتیوب</a></div></div>';
    document.body.appendChild(dlg);
    var frame = dlg.querySelector(".frame");
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        var title = a.dataset.title || a.textContent.trim(), f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + a.dataset.video + "?autoplay=1&rel=0&hl=fa";
        f.title = title; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin";
        frame.replaceChildren(f); dlg.querySelector("h2").textContent = title; dlg.querySelector("a").href = a.href; dlg.showModal(); dlg.querySelector("button").focus();
      });
    });
    dlg.querySelector("button").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { frame.replaceChildren(); });
  }
})();
