/* زنگولهٔ تازه‌ها: شمار خبرهای ندیده فقط در مرورگر خود بازدیدکننده می‌ماند؛ چیزی جایی فرستاده نمی‌شود. */
(function () {
  "use strict";
  var KEY = "nimania-seen", root = document.querySelector(".bell");
  if (!root) return;
  var link = root.querySelector("a"), badge = root.querySelector(".bn"), box = null, items = [], fresh = {};
  var fa = function (n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); };
  var load = function () { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(items.map(function (x) { return x.id; }))); } catch (e) { } badge.hidden = true; link.setAttribute("aria-label", "تازه‌های نیمانیا"); };
  var ago = function (at) {
    var m = Math.max(0, Math.floor((Date.now() - new Date(at)) / 6e4));
    return m < 60 ? fa(Math.max(1, m)) + " دقیقه پیش" : m < 1440 ? fa(Math.floor(m / 60)) + " ساعت پیش" : fa(Math.floor(m / 1440)) + " روز پیش";
  };
  var close = function () { if (box) { box.remove(); box = null; link.setAttribute("aria-expanded", "false"); } };
  var open = function () {
    box = document.createElement("div"); box.className = "bell-box"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "تازه‌های نیمانیا");
    var h = document.createElement("p"); h.textContent = "تازه‌های نیمانیا"; box.appendChild(h);
    items.slice(0, 8).forEach(function (x) {
      var a = document.createElement("a"), s = document.createElement("small");
      a.href = x.url; [["span", x.k, "k"], ["b", x.t, ""], ["span", x.x, "x"]].forEach(function (y) { if (!y[1]) return; var n = document.createElement(y[0]); n.className = y[2]; n.textContent = y[1]; a.appendChild(n); });
      if (/^https:/.test(x.url)) { a.target = "_blank"; a.rel = "noopener"; }
      if (fresh[x.id]) a.className = "new";
      s.textContent = ago(x.at); a.appendChild(s); box.appendChild(a);
    });
    var all = document.createElement("a"); all.className = "all"; all.href = "/tazeha/"; all.textContent = "همهٔ تازه‌ها"; box.appendChild(all);
    root.appendChild(box); link.setAttribute("aria-expanded", "true"); save();
  };
  fetch("/tazeha/feed.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    items = d.items; if (!items.length) return;
    var seen = load(), n = 0;
    items.forEach(function (x) { if (Array.isArray(seen) ? seen.indexOf(x.id) < 0 : Date.now() - new Date(x.at) < 864e5) { fresh[x.id] = 1; n++; } });
    if (location.pathname === "/tazeha/") {
      document.querySelectorAll(".tz li").forEach(function (l) { if (fresh[l.dataset.id]) l.classList.add("new"); });
      return save();
    }
    if (n) { badge.textContent = n > 99 ? "۹۹+" : fa(n); badge.hidden = false; link.setAttribute("aria-label", "تازه‌های نیمانیا، " + fa(n) + " خبر ندیده"); }
    link.setAttribute("aria-expanded", "false");
    link.addEventListener("click", function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (box) close(); else open(); });
    document.addEventListener("click", function (e) { if (box && !root.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box) { close(); link.focus(); } });
  }).catch(function () { });
})();
