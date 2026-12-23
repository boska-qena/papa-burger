/* Cashier: menu -> cart -> delivery fee (GPS or typed km) -> saved order + receipt. */
(function () {
  "use strict";
  var T = Teta, h = T.h, $ = T.$;
  var TOK_KEY = "teta_cashier_tok", LEGACY_KEY = "teta_pending_orders_v1"; /* v2 offline queue: read-only now, never written again */
  var menu = null, cart = {}, cat = "", query = "", mode = "delivery";
  var geo = null, kmSource = "", lastOrder = null, pollTimer = null, attempt = null;
  var SRC_TXT = { gps: "GPS الموبايل ده", pasted: "موقع العميل اللي اتلصق", manual: "مسافة مكتوبة يدوي", saved: "عنوان محفوظ", web: "الموقع (دبوس العميل)" };

  /* ---------- legacy queue (left by the previous version) ----------
     This version never stores customer data offline. If an older version left unsent orders on this device, nothing is sent
     or deleted automatically: the cashier sees them and decides, order by order. */
  function legacy() { try { var a = JSON.parse(localStorage.getItem(LEGACY_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function legacyWrite(a) { try { if (a.length) localStorage.setItem(LEGACY_KEY, JSON.stringify(a)); else localStorage.removeItem(LEGACY_KEY); } catch (e) {} }
  function legacyValid(o) { return o && typeof o === "object" && Array.isArray(o.lines) && o.lines.length && typeof o.uid === "string"; }
  function legacyText(o) {
    if (!legacyValid(o)) return "طلب تالف";
    return [o.mode === "delivery" ? "توصيل" : "استلام", o.name, o.phone, o.address].filter(Boolean).join(" · ") + "\n" +
      o.lines.map(function (l) { return (l.id || "?") + " ×" + l.q; }).join("، ") + (o.km ? "\nمسافة: " + o.km + " كم" : "") + (o.note ? "\nملاحظة: " + o.note : "");
  }
  function showLegacy() {
    var items = legacy(), box = $("lgList"); T.clear(box);
    if (!items.length) { if ($("lg").open) $("lg").close(); return; }
    $("lgCount").textContent = items.length.toLocaleString("ar-EG");
    items.forEach(function (o, i) {
      var msg = h("div", { class: "err", role: "status" });
      var row = h("div", { class: "ord" }, [
        h("pre", { class: "legacy", text: legacyText(o) }), msg,
        h("div", { class: "row" }, [
          h("button", { type: "button", class: "btn olive", text: "إرسال الطلب ده", disabled: !legacyValid(o), onclick: function () {
            this.disabled = true; var btn = this;
            T.call("createOrder", { token: T.getTok(TOK_KEY), order: o }).then(function () {
              legacyWrite(legacy().filter(function (x) { return !(x && x.uid === o.uid); })); T.toast("اتبعت الطلب"); showLegacy();
            }).catch(function (e) {
              btn.disabled = false;
              if (e === "bad_token") { sessionExpired(); return; }
              msg.textContent = "ماتبعتش: " + T.errText(e) + ". الطلب لسه محفوظ هنا. انسخ نصه لو عايز تحتفظ بيه.";
            });
          } }),
          h("button", { type: "button", class: "btn alt", text: "نسخ النص", onclick: function () {
            (navigator.clipboard ? navigator.clipboard.writeText(legacyText(o)) : Promise.reject()).then(function () { T.toast("اتنسخ"); }, function () { msg.textContent = "المتصفح منع النسخ."; });
          } }),
          h("button", { type: "button", class: "btn danger", text: "حذف", onclick: function () {
            if (!confirm("حذف الطلب ده من الجهاز نهائياً؟")) return;
            var rest = legacy(); rest.splice(i, 1); legacyWrite(rest); showLegacy();
          } })
        ])
      ]);
      box.appendChild(row);
    });
    if (!$("lg").open) $("lg").showModal();
  }
  function checkLegacy() { if (legacy().length) showLegacy(); }

  /* session ended while the tab is open: keep the cart in memory, close dialogs, ask for the PIN again (no reload) */
  function sessionExpired() {
    T.clearTok(TOK_KEY); clearInterval(pollTimer);
    ["co", "rc", "od", "lg"].forEach(function (id) { if ($(id).open) $(id).close(); });
    showLogin("الجلسة انتهت. ادخل بالرقم السري تاني. السلة وبيانات الطلب لسه موجودة قدامك.");
  }

  function setSync(txt, bad) { var s = $("sync"); s.textContent = txt; s.className = "pill" + (bad ? " bad" : ""); }

  /* ---------- boot / login ---------- */
  function boot() {
    setSync("...");
    T.call("status").then(function (st) {
      if (!st.setup) { showLogin("النظام لسه متجهزش. المدير لازم يفتح صفحة المدير ويجهزه أول مرة."); $("loginForm").hidden = true; $("pairForm").hidden = true; return; }
      if (!T.getDev()) { showPair(""); return; }
      if (T.getTok(TOK_KEY)) return resume(); else showLogin("");
    }).catch(function (e) { showLogin(T.errText(e)); });
  }
  function showPair(msg) { $("login").hidden = false; $("app").hidden = true; $("bar").hidden = true; $("loginForm").hidden = true; $("pairForm").hidden = false; $("pairMsg").textContent = msg || ""; setSync("غير مربوط", true); }
  $("pairForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    T.call("pair", { code: $("pairCode").value.trim(), name: $("pairName").value.trim() }).then(function (d) {
      T.setDev(d.device); $("pairCode").value = ""; $("pairForm").hidden = true; $("loginForm").hidden = false; $("loginMsg").textContent = "اتربط الجهاز. ادخل بالرقم السري."; setSync("غير متصل", true);
    }).catch(function (e) { $("pairMsg").textContent = T.errText(e); });
  });
  function showLogin(msg) { $("pairForm").hidden = true; $("loginForm").hidden = false; $("login").hidden = false; $("app").hidden = true; $("bar").hidden = true; $("loginMsg").textContent = msg || ""; setSync("غير متصل", true); }

  function enterApp() {
    return T.call("menu", { token: T.getTok(TOK_KEY) }).then(function (d) {
      menu = d.menu;
      $("login").hidden = true; $("app").hidden = false; $("bar").hidden = false; $("ordersBtn").hidden = false; $("logoutBtn").hidden = false;
      setSync("متصل"); buildChips(); renderList(); renderBar(); startPoll(); checkLegacy();
    });
  }
  function resume() {
    return T.call("auth", { token: T.getTok(TOK_KEY) }).then(enterApp).catch(function (e) {
      if (e === "bad_token") { T.clearTok(TOK_KEY); showLogin("الجلسة انتهت. ادخل بالرقم السري."); } else showLogin(T.errText(e));
    });
  }
  function tryLogin(pin) {
    return T.call("login", { pin: pin, device: T.getDev() }).then(function (d) { T.setTok(TOK_KEY, d.token); return enterApp(); })
      .catch(function (e) { if (e === "device_unknown") { T.clearDev(); showPair(T.errText(e)); } else showLogin(T.errText(e)); });
  }
  $("logoutBtn").addEventListener("click", function () {
    var t = T.getTok(TOK_KEY); T.clearTok(TOK_KEY);
    T.call("logout", { token: t }).then(function () { location.reload(); }, function () { location.reload(); });
  });
  $("loginForm").addEventListener("submit", function (ev) { ev.preventDefault(); tryLogin($("pin").value.trim()); $("pin").value = ""; });

  /* Menu refresh every 20 s while the tab is visible, so manager edits show up. Never touches the open checkout. */
  function startPoll() {
    clearInterval(pollTimer);
    pollTimer = setInterval(function () {
      if (document.hidden || $("co").open) return;
      T.call("menu", { token: T.getTok(TOK_KEY) }).then(function (d) {
        if (d.menu.rev !== menu.rev) { menu = d.menu; pruneCart(); buildChips(); renderList(); renderBar(); T.toast("المنيو اتحدّث"); }
        setSync("متصل");
      }).catch(function (e) { if (e === "bad_token") sessionExpired(); else setSync("مفيش اتصال", true); });
    }, 20000);
  }

  /* ---------- menu ---------- */
  function visibleCats() { return menu.cats.filter(function (c) { return !c.hidden; }); }
  function itemById(id) { for (var i = 0; i < menu.items.length; i++) if (menu.items[i].id === id) return menu.items[i]; return null; }
  function pruneCart() {
    Object.keys(cart).forEach(function (id) { var it = itemById(id); if (!it || it.hidden) delete cart[id]; });
  }
  function buildChips() {
    var cs = visibleCats(), box = $("chips"); T.clear(box);
    if (!cs.some(function (c) { return c.id === cat; })) cat = cs.length ? cs[0].id : "";
    cs.forEach(function (c) {
      box.appendChild(h("button", { class: "chip", type: "button", "aria-pressed": String(c.id === cat), text: c.label, onclick: function () { cat = c.id; query = ""; $("q").value = ""; buildChips(); renderList(); } }));
    });
  }
  function norm(s) { return String(s).replace(/[\u064b-\u065f\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase(); }
  $("q").addEventListener("input", function () { query = norm(this.value.trim()); renderList(); });

  /* Photos are stored inside our own spreadsheet and fetched through an authenticated action as data: images.
     Nothing is loaded from an outside host, and each item+version is fetched once per session. */
  var photoCache = {};
  function attachPhoto(it, im) {
    var key = it.id + ":" + it.img;
    if (photoCache[key]) { im.src = photoCache[key]; return; }
    T.call("photo", { token: T.getTok(TOK_KEY), id: it.id, ref: it.img }).then(function (d) {
      if (!d || !d.data) throw "no_photo";
      photoCache[key] = d.data;
      if (document.contains(im)) im.src = d.data;
    }).catch(function () { if (im.parentNode) im.parentNode.removeChild(im); });
  }
  function thumb(it) {
    var im = h("img", { class: "thumb", alt: "", decoding: "async" });
    attachPhoto(it, im);
    return im;
  }
  function itemRow(it, isOffer) {
    var out = h("output", { text: String(cart[it.id] || 0) });
    function set(q) { q = Math.max(0, Math.min(99, q)); if (q) cart[it.id] = q; else delete cart[it.id]; out.textContent = String(q); renderBar(); }
    var kids = [];
    if (it.img) kids.push(thumb(it));
    var nm = [h("div", { text: it.n }), h("div", { class: "pr", text: T.money(it.p) })];
    if (it.ai) nm.push(h("div", { class: "ai", text: "صورة توضيحية" })); /* never presented as a real dish photo */
    kids.push(h("div", { class: "nm" }, nm));
    kids.push(h("div", { class: "step" }, [
      h("button", { type: "button", "aria-label": "إنقاص " + it.n, text: "−", onclick: function () { set((cart[it.id] || 0) - 1); } }),
      out,
      h("button", { type: "button", class: "plus", "aria-label": "زيادة " + it.n, text: "+", onclick: function () { set((cart[it.id] || 0) + 1); } })
    ]));
    return h("li", { class: "item" + (isOffer ? " is-offer" : "") }, kids);
  }
  function renderList() {
    var ul = $("list"); T.clear(ul);
    var hid = {}; menu.cats.forEach(function (c) { hid[c.id] = c.hidden; });
    function shown(it) { return !it.hidden && !hid[it.c]; }
    var n = 0;
    if (query) {
      menu.items.filter(function (it) { return shown(it) && norm(it.n).indexOf(query) !== -1; }).forEach(function (it) {
        ul.appendChild(itemRow(it, !!it.offer)); n++;
      });
    } else {
      var offers = menu.items.filter(function (it) { return it.offer && shown(it); });
      if (offers.length) {
        ul.appendChild(h("li", { class: "sec" }, [h("span", { text: "العروض" })]));
        offers.forEach(function (it) { ul.appendChild(itemRow(it, true)); n++; });
        ul.appendChild(h("li", { class: "sec sub" }, [h("span", { text: "المنيو" })]));
      }
      menu.items.filter(function (it) { return shown(it) && !it.offer && it.c === cat; }).forEach(function (it) {
        ul.appendChild(itemRow(it, false)); n++;
      });
    }
    $("empty").hidden = n > 0;
  }

  /* ---------- totals (display only; the server recomputes everything) ---------- */
  function cartLines() {
    return Object.keys(cart).map(function (id) { var it = itemById(id); return it ? { id: id, n: it.n, p: it.p, q: cart[id] } : null; }).filter(Boolean);
  }
  function subtotal() { return cartLines().reduce(function (s, l) { return s + Math.round(l.p * 100) * l.q; }, 0) / 100; }
  function kmValue() { var v = T.parseNum($("kmIn").value); return isFinite(v) ? v : NaN; }
  function feeFor(km) { return Math.round(km * menu.settings.rate); }
  function renderBar() {
    var n = cartLines().reduce(function (s, l) { return s + l.q; }, 0);
    $("cnt").textContent = n ? "السلة: " + n.toLocaleString("ar-EG") + " قطعة" : "السلة فاضية";
    $("sum").textContent = n ? T.money(subtotal()) : "";
  }
  $("openCheckout").addEventListener("click", function () {
    if (!cartLines().length) { T.toast("اختار صنف الأول", true); return; }
    $("coMsg").textContent = ""; renderCheckout(); $("co").showModal();
    if (attempt && attempt.unknown) unresolved(); else { lockForm(false); retryUi(false); }
  });
  $("coClose").addEventListener("click", function () { $("co").close(); });
  $("clearCart").addEventListener("click", function () { if (confirm("تفريغ السلة؟")) { cart = {}; $("co").close(); renderList(); renderBar(); } });

  function setMode(m) {
    mode = m; $("modeDel").setAttribute("aria-pressed", String(m === "delivery")); $("modePick").setAttribute("aria-pressed", String(m === "pickup"));
    $("delBox").hidden = m !== "delivery"; renderCheckout();
  }
  $("modeDel").addEventListener("click", function () { setMode("delivery"); });
  $("modePick").addEventListener("click", function () { setMode("pickup"); });

  function renderCheckout() {
    var t = $("lines"); T.clear(t);
    cartLines().forEach(function (l) {
      t.appendChild(h("tr", null, [h("td", { text: l.n + " × " + l.q.toLocaleString("ar-EG") }), h("td", { text: T.money(Math.round(l.p * 100) * l.q / 100) })]));
    });
    var sub = subtotal(), tt = $("totals"); T.clear(tt);
    tt.appendChild(h("tr", null, [h("td", { text: "إجمالي الأصناف" }), h("td", { text: T.money(sub) })]));
    var fee = 0, km = kmValue();
    if (mode === "delivery") {
      if (isFinite(km) && km > 0 && km <= 100) {
        fee = feeFor(km);
        tt.appendChild(h("tr", null, [h("td", { text: "التوصيل: " + T.km(km) + " × " + T.money(menu.settings.rate) }), h("td", { text: T.money(fee) })]));
      } else {
        tt.appendChild(h("tr", null, [h("td", { text: "التوصيل" }), h("td", { class: "err", text: "المسافة مطلوبة" })]));
      }
    }
    tt.appendChild(h("tr", { class: "total" }, [h("td", { text: "الإجمالي" }), h("td", { text: T.money(sub + fee) })]));
    $("kmSrc").textContent = kmSource ? "طريقة القياس: " + SRC_TXT[kmSource] + ". (خط مستقيم من المحل، مش مسافة الطريق الفعلية)" : "";
  }
  $("kmIn").addEventListener("input", function () { kmSource = this.value.trim() ? "manual" : ""; renderCheckout(); });

  /* ---------- location ---------- */
  function fillSaved() {
    var s = $("savedSel"); while (s.options.length > 1) s.remove(1);
    (menu.saved || []).forEach(function (a) { var o = document.createElement("option"); o.value = a.id; o.textContent = a.name; s.appendChild(o); });
  }
  $("savedSel").addEventListener("change", function () {
    var a = (menu.saved || []).filter(function (x) { return x.id === $("savedSel").value; })[0];
    if (!a) return;
    $("addr").value = a.name; geo = null;
    var km = a.km != null ? a.km : T.haversineKm(menu.settings.lat, menu.settings.lon, a.lat, a.lon);
    
    $("kmIn").value = String(Math.round(km * 100) / 100); kmSource = "saved"; $("gpsMsg").textContent = ""; renderCheckout();
  });
  $("gpsBtn").addEventListener("click", function () {
    var msg = $("gpsMsg"); msg.className = "note";
    if (!navigator.geolocation) { msg.className = "err"; msg.textContent = "المتصفح ده مفيهوش تحديد موقع. اكتب المسافة بنفسك أو اختار عنوان محفوظ."; return; }
    msg.textContent = "بنحدد الموقع..."; $("gpsBtn").disabled = true;
    navigator.geolocation.getCurrentPosition(function (p) {
      $("gpsBtn").disabled = false;
      var acc = Math.round(p.coords.accuracy || 0);
      applyPoint(p.coords.latitude, p.coords.longitude, "gps", "تم تحديد مكان الموبايل ده (دقة ±" + acc.toLocaleString("ar-EG") + " متر)" + (acc > 500 ? ". الدقة ضعيفة" : "") + ". ده مكانك إنت، مش مكان عميل بعيد");
    }, function (err) {
      $("gpsBtn").disabled = false; msg.className = "err";
      msg.textContent = err.code === 1 ? "الإذن مرفوض. اسمح بالموقع من إعدادات المتصفح، أو اكتب المسافة بنفسك، أو اختار عنوان محفوظ. مفيش توصيل بيتحسب من غير مسافة."
        : err.code === 3 ? "تحديد الموقع اتأخر. جرب تاني أو اكتب المسافة بنفسك." : "مقدرناش نحدد الموقع. اكتب المسافة بنفسك أو اختار عنوان محفوظ.";
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });

  function applyPoint(lat, lon, src, msgText) {
    var km = Math.round(T.haversineKm(menu.settings.lat, menu.settings.lon, lat, lon) * 100) / 100;
    geo = { lat: lat, lon: lon }; $("kmIn").value = String(km); kmSource = src; $("savedSel").value = "";
    var msg = $("gpsMsg"); msg.className = km > 100 ? "err" : "okc";
    msg.textContent = msgText + (km > 100 ? ". المسافة أكبر من ١٠٠ كم، غالباً الموقع غلط." : "");
    renderCheckout();
    if (!$("addr").value.trim()) {
      $("addr").placeholder = "بنجيب اسم العنوان...";
      T.nominatim(lat, lon).then(function (a) { $("addr").placeholder = ""; if (a && !$("addr").value.trim()) $("addr").value = a; });
    }
  }
  $("locBtn").addEventListener("click", function () {
    var r = T.parseLocation($("locPaste").value), msg = $("gpsMsg"); msg.className = "err";
    if (r.error) {
      msg.textContent = r.error === "short" ? "ده رابط مختصر (maps.app.goo.gl) ومينفعش يتفتح من هنا. افتحه في الموبايل وانسخ الرابط الطويل أو الإحداثيات."
        : r.error === "empty" ? "الصق رابط أو إحداثيات الأول." : "مقدرتش أقرأ موقع من النص ده. الصق رابط خرائط جوجل الكامل أو «خط العرض,خط الطول».";
      return;
    }
    applyPoint(r.lat, r.lon, "pasted", "تم أخذ موقع العميل من النص اللي اتلصق");
  });
  $("shareBtn").addEventListener("click", function () {
    var u = location.href.replace(/[^/]*$/, "") + "share.html";
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { T.toast("اتنسخ الرابط. ابعته للعميل"); }, function () { $("gpsMsg").className = "note"; $("gpsMsg").textContent = "انسخ الرابط ده وابعته للعميل: " + u; });
  });

  /* ---------- save order ---------- */
  function validate() {
    if (!cartLines().length) return "السلة فاضية";
    if (mode === "delivery") {
      if (!kmSource) return "اختار طريقة المسافة: الصق موقع العميل، أو GPS، أو اكتب المسافة، أو عنوان محفوظ";
      var km = kmValue();
      if (!isFinite(km)) return "اكتب المسافة بالكيلومتر أو حدد الموقع";
      if (km <= 0) return "المسافة لازم تكون أكبر من صفر. لو العميل في المحل اختار استلام من المحل";
      if (km > 100) return "المسافة أكبر من ١٠٠ كم. راجع الموقع";
      if (!$("addr").value.trim() && !geo) return "اكتب العنوان أو حدد الموقع";
    }
    var ph = $("cPhone").value.trim().replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; });
    if (ph && !/^[0-9+\s-]{5,20}$/.test(ph)) return "رقم التليفون غلط";
    return "";
  }
  function buildOrder() {
    var o = { uid: T.uid(), mode: mode, lines: cartLines().map(function (l) { return { id: l.id, q: l.q }; }),
      name: $("cName").value.trim(), phone: $("cPhone").value.trim().replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; }),
      note: $("note").value.trim(), address: mode === "delivery" ? $("addr").value.trim() : "" };
    if (mode === "delivery") { o.km = kmValue(); o.src = kmSource; if (geo && (kmSource === "gps" || kmSource === "pasted")) { o.lat = geo.lat; o.lon = geo.lon; } }
    return o;
  }
  /* One attempt per distinct order content. While the outcome of a send is UNKNOWN (the request left the device but no
     reply came back) the payload is frozen: retrying sends exactly the same order with the same uid, and the server returns
     the existing order for a known uid. So a lost reply can never become a second order, and an edit can never silently
     become a different order under an old uid. */
  function attemptFor() {
    if (attempt && attempt.unknown) return attempt.payload;
    var o = buildOrder(), sig = JSON.stringify(Object.assign({}, o, { uid: "" }));
    if (!attempt || attempt.sig !== sig) attempt = { sig: sig, uid: T.uid() };
    o.uid = attempt.uid; attempt.payload = o; return o;
  }
  function lockForm(on) {
    ["cName", "cPhone", "addr", "kmIn", "note", "locPaste", "locBtn", "gpsBtn", "savedSel", "modeDel", "modePick", "clearCart"]
      .forEach(function (id) { var e = $(id); if (e) e.disabled = !!on; });
  }
  function retryUi(on) { $("coCheck").hidden = !on; $("coAbort").hidden = !on; }
  function setCoState(txt) { $("coState").textContent = txt || ""; $("coState").hidden = !txt; }
  var MSG_UNKNOWN = "مش قادرين نأكد إن الطلب اتحفظ. الاتصال قطع قبل ما السيرفر يرد، وممكن يكون الطلب وصل واتحفظ فعلًا. " +
    "البيانات مقفولة زي ما هي. اضغط «تحقق وأعد المحاولة بنفس البيانات»: لو الطلب كان اتحفظ هيرجعلك نفس الطلب ومش هيتكرر. " +
    "متعدلش الطلب وتتبعتش واحد تاني قبل ما تتأكد، وإلا ممكن يتسجل مرتين.";
  var MSG_NOT_SENT = "الطلب لسه ما اتبعتش خالص: النت مقطوع على الجهاز، ومفيش حاجة خرجت من الموبايل. الطلب مش محفوظ في أي حتة. " +
    "البيانات قدامك زي ما هي، وتقدر تعدلها أو تحاول تاني لما النت يرجع.";
  function unresolved() {
    attempt.unknown = true; lockForm(true); retryUi(true);
    setCoState(MSG_UNKNOWN);
    var b = $("saveOrder"); b.disabled = false; b.textContent = "تحقق وأعد المحاولة بنفس البيانات";
  }
  function resolved() {
    attempt = null; lockForm(false); retryUi(false); setCoState("");
    var b = $("saveOrder"); b.disabled = false; b.textContent = "تأكيد وحفظ الطلب";
  }
  function send(o) {
    var btn = $("saveOrder");
    if (navigator.onLine === false) { /* nothing left the device: definitely not on the server */
      setCoState(MSG_NOT_SENT); retryUi(false);
      btn.disabled = false; btn.textContent = "إعادة المحاولة"; return;
    }
    btn.disabled = true; btn.textContent = "بنحفظ..."; setCoState("");
    T.call("createOrder", { token: T.getTok(TOK_KEY), order: o }).then(function (d) {
      resolved(); showReceipt(d.order);
    }).catch(function (e) {
      if (e === "network" || e === "timeout") { unresolved(); return; }
      if (e === "bad_token") { resolved(); sessionExpired(); return; } /* server refused before saving: nothing was stored */
      /* the server answered and refused: this order is definitely not saved */
      resolved();
      $("coMsg").textContent = T.errText(e);
      if (e === "unknown_item") T.call("menu", { token: T.getTok(TOK_KEY) }).then(function (d) { menu = d.menu; pruneCart(); renderList(); renderBar(); renderCheckout(); });
    });
  }
  $("saveOrder").addEventListener("click", function () {
    if (attempt && attempt.unknown) { send(attempt.payload); return; } /* same frozen order, same uid */
    var bad = validate(); $("coMsg").textContent = bad; if (bad) return;
    send(attemptFor());
  });
  $("coCheck").addEventListener("click", function () { $("co").close(); $("od").showModal(); loadOrders(); });
  $("coAbort").addEventListener("click", function () {
    if (!confirm("تلغي المحاولة؟ لو الطلب كان اتحفظ فعلًا هيظهر في «آخر الطلبات». راجعه الأول لو مش متأكد. لو ألغيت وعملت طلب جديد ممكن يتسجل مرتين.")) return;
    resolved(); T.toast("اتلغت المحاولة. راجع آخر الطلبات لو عايز تتأكد.");
  });

  /* ---------- receipt ---------- */
  function receiptNode(o, saved) {
    var wrap = h("div", { dir: "rtl" });
    wrap.appendChild(h("h3", { text: (menu.settings.name || "بابا برجر") + (o.no !== "—" ? " — طلب #" + o.no : "") }));
    wrap.appendChild(h("div", { class: "note", text: T.dateTime(o.time) + " · " + (o.mode === "delivery" ? "توصيل" : "استلام من المحل") }));
    if (o.name) wrap.appendChild(h("div", { text: "العميل: " + o.name }));
    if (o.phone) wrap.appendChild(h("div", { text: "تليفون: " + o.phone }));
    if (o.address) wrap.appendChild(h("div", { text: "العنوان: " + o.address }));
    if (o.lat !== "" && o.lon !== "" && o.lat != null && o.lon != null) {
      /* the customer dropped a pin: one tap opens it in Google Maps so the driver can navigate */
      wrap.appendChild(h("div", null, [h("a", {
        class: "btn olive sm", target: "_blank", rel: "noopener",
        href: "https://www.google.com/maps?q=" + encodeURIComponent(o.lat) + "," + encodeURIComponent(o.lon),
        text: "افتح موقع العميل على الخريطة"
      })]));
    }
    var t = h("table", { class: "sum" });
    o.lines.forEach(function (l) { t.appendChild(h("tr", null, [h("td", { text: l.n + " × " + Number(l.q).toLocaleString("ar-EG") }), h("td", { text: T.money(l.p * l.q) })])); });
    t.appendChild(h("tr", null, [h("td", { text: "إجمالي الأصناف" }), h("td", { text: T.money(o.subtotal) })]));
    if (o.mode === "delivery") t.appendChild(h("tr", null, [h("td", { text: "التوصيل " + T.km(o.km) + " × " + T.money(menu.settings.rate) + " (خط مستقيم)" }), h("td", { text: T.money(o.fee) })]));
    if (o.mode === "delivery" && o.src) wrap.appendChild(h("div", { class: "note", text: "قياس المسافة: خط مستقيم من المحل (مش مسافة الطريق) · المصدر: " + SRC_TXT[o.src] }));
    t.appendChild(h("tr", { class: "total" }, [h("td", { text: "الإجمالي" }), h("td", { text: T.money(o.total) })]));
    wrap.appendChild(t);
    if (o.note) wrap.appendChild(h("div", { text: "ملاحظات: " + o.note }));
    if (!saved) wrap.appendChild(h("div", { class: "err", text: "لم يُحفظ على السيرفر بعد" }));
    return wrap;
  }
  function receiptText(o) {
    var L = [(menu.settings.name || "بابا برجر") + (o.no !== "—" ? " - طلب #" + o.no : ""), T.dateTime(o.time)];
    o.lines.forEach(function (l) { L.push(l.n + " x" + l.q + " = " + T.money(l.p * l.q)); });
    L.push("الأصناف: " + T.money(o.subtotal));
    if (o.mode === "delivery") L.push("التوصيل " + T.km(o.km) + ": " + T.money(o.fee));
    L.push("الإجمالي: " + T.money(o.total));
    return L.join("\n");
  }
  function showReceipt(o) {
    var saved = true;
    lastOrder = o; $("co").close();
    T.clear($("rcBody")); $("rcBody").appendChild(receiptNode(o, saved));
    T.clear($("printArea")); $("printArea").appendChild(receiptNode(o, saved));
    $("rcState").textContent = "اتحفظ الطلب على السيرفر ✔"; $("rcState").className = "okc"; $("rc").showModal();
  }
  $("printBtn").addEventListener("click", function () { window.print(); });
  $("copyBtn").addEventListener("click", function () {
    var t = receiptText(lastOrder);
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { T.toast("اتنسخ"); }, function () { T.toast("المتصفح منع النسخ", true); });
  });
  /* customer details must not linger in the page after the receipt is closed */
  function clearReceipt() { T.clear($("rcBody")); T.clear($("printArea")); lastOrder = null; }
  $("rc").addEventListener("close", clearReceipt);
  $("newBtn").addEventListener("click", function () {
    cart = {}; geo = null; kmSource = ""; ["cName", "cPhone", "addr", "kmIn", "note"].forEach(function (id) { $(id).value = ""; });
    $("savedSel").value = ""; $("gpsMsg").textContent = ""; setMode("delivery");
    $("rc").close(); clearReceipt(); resolved(); renderList(); renderBar(); fillSaved();
  });

  /* ---------- recent orders ---------- */
  function loadOrders() {
    var box = $("odList"); T.clear(box); box.appendChild(h("p", { class: "note", text: "بنحمّل..." }));
    T.call("listOrders", { token: T.getTok(TOK_KEY) }).then(function (d) {
      T.clear(box);
      if (legacy().length) box.appendChild(h("button", { type: "button", class: "btn olive", text: legacy().length.toLocaleString("ar-EG") + " طلب قديم متخزن على الجهاز: افتحهم", onclick: function () { $("od").close(); showLegacy(); } }));
      if (!d.orders.length) box.appendChild(h("p", { class: "note", text: "مفيش طلبات." }));
      d.orders.forEach(function (o) {
        box.appendChild(h("details", { class: "ord" }, [
          h("summary", null, [h("b", { text: "#" + o.no }), h("span", { text: T.money(o.total) }), h("span", { class: "tag", text: o.mode === "delivery" ? "توصيل" : "استلام" }), h("span", { class: "note", text: T.dateTime(o.time) })]),
          receiptNode(o, true)
        ]));
      });
    }).catch(function (e) { T.clear(box); box.appendChild(h("p", { class: "err", text: T.errText(e) })); });
  }
  $("ordersBtn").addEventListener("click", function () { $("od").showModal(); loadOrders(); });
  $("odRefresh").addEventListener("click", loadOrders);
  $("lgClose").addEventListener("click", function () { $("lg").close(); });
  $("odClose").addEventListener("click", function () { $("od").close(); });

  ["cName", "cPhone", "addr", "kmIn", "note"].forEach(function (id) { $(id).addEventListener("input", function () { if (attempt && attempt.unknown) return; if ($("coState").textContent) { setCoState(""); $("saveOrder").textContent = "تأكيد وحفظ الطلب"; } }); });
  /* fill saved addresses whenever checkout opens */
  $("openCheckout").addEventListener("click", fillSaved);
  boot();
})();
