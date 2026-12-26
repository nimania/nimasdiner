/* جدول آنلاین و فرم‌ها. فرم فقط وقتی data-endpoint دارد جایی ثبت می‌شود؛ وگرنه متنش را خود بازدیدکننده در تلگرام می‌فرستد. */
(function () {
  "use strict";
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); };
  var norm = function (c) { return c.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[آأإ]/g, "ا").replace(/ة/g, "ه"); };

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
    if (paper) { var t = function () { extra.hidden = !paper.checked; }; paper.addEventListener("change", t); t(); }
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
          : el.value.trim();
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
        data.set(el.dataset.key, el.type === "checkbox" ? (el.checked ? "yes" : "") : el.value.trim());
      });
      btn.disabled = true; out.hidden = true; done.textContent = "در حال ثبت…";
      var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 25000);
      fetch(f.dataset.endpoint, { method: "POST", body: data, signal: ctl.signal })
        .then(function (res) { return res.json(); })
        .then(function (res) { if (!res.ok) throw new Error(res.code); f.reset(); if (extra) extra.hidden = true; done.textContent = "ثبت شد. هر وقت نامه‌ها شروع شد، برایتان می‌فرستم."; })
        .catch(function () { done.textContent = "ثبت نشد. می‌توانید همین متن را در تلگرام برایم بفرستید."; telegram(); })
        .then(function () { clearTimeout(timer); btn.disabled = false; });
    });
    f.querySelector("[data-copy]").addEventListener("click", function () {
      var ok = function () { st.textContent = "کپی شد. حالا تلگرام را باز کنید و متن را بفرستید."; };
      var manual = function () { ta.focus(); ta.select(); st.textContent = "متن انتخاب شد؛ خودتان کپی کنید."; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, manual); else manual();
    });
  });
})();
