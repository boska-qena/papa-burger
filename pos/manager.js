/* Manager: gate, menu/category editing, settings, saved addresses, orders, backup. All writes go through the server, which re-validates. */
(function () {
  "use strict";
  var T = Teta, h = T.h, $ = T.$;
  var TOK_KEY = "teta_manager_tok";
  var menu = null, tab = "items", editing = null, orders = null, busy = false;
  var TABS = [["items", "الأصناف"], ["cats", "الأقسام"], ["settings", "الإعدادات"], ["orders", "الطلبات"], ["devices", "الأجهزة"], ["backup", "نسخ احتياطي"]];
  var HOT = /شاي|قهوة|كرك|زردة|نسكافيه|كابتشينو|لاتيه|اسبريسو/;

  function tok() { return T.getTok(TOK_KEY); }
  function setSync(t, bad) { var s = $("sync"); s.textContent = t; s.className = "pill" + (bad ? " bad" : ""); }

  /* ---------- gate ---------- */
  function showGate(mode, msg) { /* mode: "login" | "setup" — the PIN is the only gate, there is no setup code */
    $("gate").hidden = false; $("app").hidden = true; $("logout").hidden = true;
    $("gateTitle").textContent = mode === "setup" ? "تجهيز النظام لأول مرة" : "دخول المدير";
    $("gpin2Box").hidden = mode !== "setup"; $("gpin2").required = mode === "setup";
    $("gpin").required = true;
    if ($("gpinLabel")) $("gpinLabel").textContent = mode === "setup" ? "اختار رقم سري للمدير" : "الرقم السري للمدير";
    $("gateForm").dataset.mode = mode; $("gateMsg").textContent = msg || "";
  }
  function boot() {
    T.call("status").then(function (st) {
      if (!st.setup) { showGate("setup"); setSync("جديد"); return; }
      if (tok()) return resume(); showGate("login"); setSync("غير مسجّل", true);
    }).catch(function (e) { showGate("login", T.errText(e)); setSync("مفيش اتصال", true); });
  }
  function toApp() {
    return T.call("menu", { token: tok() }).then(function (d) {
      menu = d.menu; $("gate").hidden = true; $("app").hidden = false; $("logout").hidden = false; setSync("متصل"); buildTabs(); render();
    });
  }
  function resume() {
    return T.call("auth", { token: tok() }).then(function (r) {
      if (r.role !== "manager") throw "forbidden"; return toApp();
    }).catch(function (e) { T.clearTok(TOK_KEY); showGate("login", e === "bad_token" ? "الجلسة انتهت. ادخل بالرقم السري." : T.errText(e)); setSync("غير مسجّل", true); });
  }
  function enter(p) {
    return T.call("login", { pin: p, device: T.getDev() }).then(function (r) {
      if (r.role !== "manager") { T.call("logout", { token: r.token }).catch(function () {}); throw "forbidden"; }
      T.setTok(TOK_KEY, r.token); return toApp();
    }).catch(function (e) {
      if (e === "device_unknown") { T.clearDev(); showGate("pair", T.errText(e)); setSync("جهاز غير مربوط", true); return; }
      showGate("login", e === "forbidden" ? "ده رقم الكاشير. محتاج رقم المدير." : T.errText(e)); setSync("غير مسجّل", true);
    });
  }
  $("gateForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var mode = $("gateForm").dataset.mode, p = $("gpin").value;
    if (mode === "setup") {
      if (p !== $("gpin2").value) { $("gateMsg").textContent = "الرقمين مش متطابقين"; return; }
      T.call("setup", { pin: p, menu: window.TETA_SEED, deviceName: "جهاز المدير" })
        .then(function (d) { T.setDev(d.device); return enter(p); }).catch(function (e) { $("gateMsg").textContent = T.errText(e); });
    } else enter(p);
    $("gpin").value = ""; $("gpin2").value = "";
  });
  $("logout").addEventListener("click", function () { var t = tok(); T.clearTok(TOK_KEY); T.call("logout", { token: t }).then(function () { location.reload(); }, function () { location.reload(); }); });

  /* ---------- plumbing ---------- */
  function commit(mutator, okMsg) {
    if (busy) return Promise.resolve(false);
    busy = true;
    var m = JSON.parse(JSON.stringify(menu));
    try { mutator(m); } catch (e) { busy = false; T.toast(String(e && e.message || e), true); return Promise.resolve(false); }
    return T.call("saveMenu", { token: tok(), menu: m, baseRev: menu.rev }).then(function (d) {
      menu = d.menu; busy = false; if (okMsg) T.toast(okMsg); render(); return true;
    }).catch(function (e) {
      busy = false; T.toast(T.errText(e), true);
      if (e === "conflict") T.call("menu", { token: tok() }).then(function (d) { menu = d.menu; render(); });
      if (e === "bad_token") { T.clearTok(TOK_KEY); location.reload(); }
      return false;
    });
  }
  function catLabel(id) { for (var i = 0; i < menu.cats.length; i++) if (menu.cats[i].id === id) return menu.cats[i].label; return "؟"; }
  function num(id) { return T.parseNum($(id).value); }

  function buildTabs() {
    var box = $("tabs"); T.clear(box);
    TABS.forEach(function (t) {
      box.appendChild(h("button", { class: "chip", type: "button", role: "tab", "aria-selected": String(t[0] === tab), text: t[1], onclick: function () { tab = t[0]; buildTabs(); render(); } }));
    });
  }
  function render() {
    TABS.forEach(function (t) { $("tab-" + t[0]).hidden = t[0] !== tab; });
    ({ items: renderItems, cats: renderCats, settings: renderSettings, orders: renderOrders, devices: renderDevices, backup: renderBackup })[tab]();
  }

  /* ---------- items ---------- */
  var filterCat = "";
  function renderItems() {
    var box = $("tab-items"); T.clear(box);
    var sel = h("select", { "aria-label": "فلتر القسم", onchange: function () { filterCat = this.value; renderItems(); } }, [h("option", { value: "", text: "كل الأقسام" })]);
    menu.cats.forEach(function (c) { var o = h("option", { value: c.id, text: c.label }); if (c.id === filterCat) o.selected = true; sel.appendChild(o); });
    box.appendChild(h("div", { class: "row" }, [sel, h("button", { class: "btn", type: "button", text: "+ صنف جديد", onclick: function () { openItem(null); } })]));
    menu.items.filter(function (i) { return !filterCat || i.c === filterCat; }).forEach(function (it) {
      box.appendChild(h("div", { class: "mrow" + (it.hidden ? " off" : "") }, [
        h("div", { class: "nm" }, [h("div", { text: it.n }), h("div", { class: "note", text: catLabel(it.c) + " · " + T.money(it.p) + (it.offer ? " · عرض" : "") + (it.pub ? " · منشور" : "") + (it.hidden ? " · مخفي" : "") })]),
        h("button", { class: "sm", type: "button", text: it.hidden ? "إظهار" : "إخفاء", onclick: function () { commit(function (m) { m.items.forEach(function (x) { if (x.id === it.id) x.hidden = !x.hidden; }); }); } }),
        h("button", { class: "sm", type: "button", text: "تعديل", onclick: function () { openItem(it); } }),
        h("button", { class: "sm danger", type: "button", "aria-label": "حذف " + it.n, text: "حذف", onclick: function () { if (confirm("حذف «" + it.n + "» نهائياً؟ (الطلبات القديمة مش هتتأثر)")) commit(function (m) { m.items = m.items.filter(function (x) { return x.id !== it.id; }); }, "اتحذف"); } })
      ]));
    });
  }
  /* ---------- item photo: shrunk on the phone, stored inside our own system ---------- */
  var pendingPhoto = null; /* {data:"data:image/jpeg;base64,..."} or {clear:true} or null = unchanged */
  function setPhotoMsg(t) { $("iPhotoMsg").textContent = t || ""; }
  function showPhoto(src) { var im = $("iPrev"); if (src) { im.src = src; im.hidden = false; $("iImgClear").hidden = false; } else { im.removeAttribute("src"); im.hidden = true; $("iImgClear").hidden = true; } }
  function shrinkToDataUrl(file, cb) {
    var rd = new FileReader();
    rd.onerror = function () { cb("bad"); };
    rd.onload = function () {
      var img = new Image();
      img.onerror = function () { cb("bad"); };
      img.onload = function () {
        var tries = [[480, 0.72], [400, 0.62], [320, 0.55], [240, 0.5]];
        for (var i = 0; i < tries.length; i++) {
          var max = tries[i][0], q = tries[i][1];
          var sc = Math.min(1, max / Math.max(img.width, img.height));
          var w = Math.max(1, Math.round(img.width * sc)), hh = Math.max(1, Math.round(img.height * sc));
          var cv = document.createElement("canvas"); cv.width = w; cv.height = hh;
          cv.getContext("2d").drawImage(img, 0, 0, w, hh);
          var d = cv.toDataURL("image/jpeg", q); /* always JPEG: no SVG, no other type */
          var bytes = Math.floor((d.length - d.indexOf(",") - 1) * 3 / 4);
          if (bytes <= 33000) { cb(null, d, bytes); return; }
        }
        cb("big");
      };
      img.src = rd.result; /* a data: URL, which the page's own policy allows */
    };
    rd.readAsDataURL(file);
  }
  $("iPhoto").addEventListener("change", function () {
    var f = this.files && this.files[0];
    if (!f) return;
    setPhotoMsg("بنجهّز الصورة...");
    shrinkToDataUrl(f, function (err, data, bytes) {
      if (err) { setPhotoMsg(err === "big" ? "الصورة كبيرة أوي. جرّب صورة تانية" : "الملف مش صورة مقبولة"); this.value = ""; return; }
      pendingPhoto = { data: data }; showPhoto(data);
      setPhotoMsg("جاهزة للرفع (" + Math.round(bytes / 1024) + " كيلوبايت). هتتحفظ لما تضغط «حفظ».");
    }.bind(this));
  });
  $("iImgClear").addEventListener("click", function () { pendingPhoto = { clear: true }; showPhoto(""); setPhotoMsg("هتتشال لما تحفظ."); });
  function openItem(it) {
    editing = it; pendingPhoto = null; $("iPhoto").value = ""; setPhotoMsg("");
    $("itemTitle").textContent = it ? "تعديل صنف" : "صنف جديد";
    $("iName").value = it ? it.n : ""; $("iPrice").value = it ? String(it.p) : ""; $("iHidden").checked = it ? !!it.hidden : false;
    $("iOffer").checked = it ? !!it.offer : false;
    $("iPub").checked = it ? it.pub === true : false;
    $("iAi").checked = it ? it.ai === true : false;
    showPhoto("");
    if (it && it.img) T.call("photo", { token: tok(), id: it.id, ref: it.img }).then(function (d) { if (d && d.data) showPhoto(d.data); }).catch(function () {});
    var s = $("iCat"); T.clear(s);
    menu.cats.forEach(function (c) { var o = h("option", { value: c.id, text: c.label }); if ((it ? it.c : filterCat) === c.id) o.selected = true; s.appendChild(o); });
    $("itemMsg").textContent = ""; $("itemDlg").showModal();
  }
  $("itemCancel").addEventListener("click", function () { $("itemDlg").close(); });
  $("itemForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var n = $("iName").value.trim(), p = num("iPrice"), c = $("iCat").value, hid = $("iHidden").checked, off = $("iOffer").checked, pub = $("iPub").checked, aiOn = $("iAi").checked;
    if (!n) { $("itemMsg").textContent = "اكتب الاسم"; return; }
    if (!isFinite(p) || p < 0 || p > 100000) { $("itemMsg").textContent = "السعر لازم يكون رقم بين ٠ و ١٠٠٠٠٠"; return; }
    if (HOT.test(n) && !confirm("الاسم فيه مشروب سخن (شاي/قهوة...). المنيو الرسمي مفيهوش مشروبات سخنة. تكمّل؟")) return;
    var cur = editing, id = cur ? cur.id : T.newId("i");
    function saveItem(ref) {
      commit(function (m) {
        function apply(x) { x.n = n; x.p = p; x.c = c; x.hidden = hid; if (ref) x.img = ref; else delete x.img; if (ref && aiOn) x.ai = true; else delete x.ai; if (off) x.offer = true; else delete x.offer; if (pub) x.pub = true; else delete x.pub; }
        if (cur) m.items.forEach(function (x) { if (x.id === cur.id) apply(x); });
        else { var nx = { id: id, c: c, n: n, p: p, hidden: hid }; apply(nx); m.items.push(nx); }
      }, "اتحفظ").then(function (ok) { if (ok) $("itemDlg").close(); });
    }
    if (pendingPhoto) {
      var btn = $("itemForm").querySelector("button[type=submit]"); btn.disabled = true;
      T.call("savePhoto", { token: tok(), id: id, data: pendingPhoto.clear ? "" : pendingPhoto.data })
        .then(function (d) { btn.disabled = false; saveItem(d && d.ref ? d.ref : ""); })
        .catch(function (e) { btn.disabled = false; $("itemMsg").textContent = T.errText(e); });
      return;
    }
    saveItem(cur && cur.img ? cur.img : "");
  });

  /* ---------- categories ---------- */
  function renderCats() {
    var box = $("tab-cats"); T.clear(box);
    var inp = h("input", { type: "text", maxlength: "40", placeholder: "اسم قسم جديد", "aria-label": "اسم قسم جديد" });
    box.appendChild(h("div", { class: "row" }, [inp, h("button", { class: "btn", type: "button", text: "+ إضافة", onclick: function () {
      var v = inp.value.trim(); if (!v) return;
      commit(function (m) { m.cats.push({ id: T.newId("c"), label: v, hidden: false }); }, "اتضاف");
    } })]));
    menu.cats.forEach(function (c, idx) {
      var count = menu.items.filter(function (i) { return i.c === c.id; }).length;
      box.appendChild(h("div", { class: "mrow" + (c.hidden ? " off" : "") }, [
        h("div", { class: "nm" }, [h("div", { text: c.label }), h("div", { class: "note", text: count.toLocaleString("ar-EG") + " صنف" + (c.hidden ? " · مخفي" : "") })]),
        h("button", { class: "sm", type: "button", "aria-label": "فوق", text: "↑", onclick: function () { move(idx, -1); } }),
        h("button", { class: "sm", type: "button", "aria-label": "تحت", text: "↓", onclick: function () { move(idx, 1); } }),
        h("button", { class: "sm", type: "button", text: c.hidden ? "إظهار" : "إخفاء", onclick: function () { commit(function (m) { m.cats[idx].hidden = !m.cats[idx].hidden; }); } }),
        h("button", { class: "sm", type: "button", text: "اسم", onclick: function () { var v = prompt("الاسم الجديد", c.label); if (v && v.trim()) commit(function (m) { m.cats[idx].label = v.trim(); }, "اتحفظ"); } }),
        h("button", { class: "sm danger", type: "button", text: "حذف", onclick: function () {
          if (count) { T.toast("انقل أو احذف أصناف القسم الأول", true); return; }
          if (confirm("حذف القسم «" + c.label + "»؟")) commit(function (m) { m.cats.splice(idx, 1); }, "اتحذف");
        } })
      ]));
    });
  }
  function move(i, d) { commit(function (m) { var j = i + d; if (j < 0 || j >= m.cats.length) return; var t = m.cats[i]; m.cats[i] = m.cats[j]; m.cats[j] = t; }); }

  /* ---------- settings + saved addresses + PINs ---------- */
  function field(label, id, val, attrs) {
    return [h("label", { for: id, text: label }), h("input", Object.assign({ id: id, type: "text", autocomplete: "off", value: val }, attrs || {}))];
  }
  function renderSettings() {
    var box = $("tab-settings"); T.clear(box);
    var s = menu.settings;
    var p1 = h("section", { class: "panel" }, [h("h2", { text: "التوصيل والمطعم" })]
      .concat(field("اسم المطعم", "sName", s.name, { maxlength: "60" }))
      .concat(field("سعر الكيلو (ج.م)", "sRate", String(s.rate), { inputmode: "decimal" }))
      .concat(field("خط العرض (lat) للمطعم", "sLat", String(s.lat), { inputmode: "decimal" }))
      .concat(field("خط الطول (lon) للمطعم", "sLon", String(s.lon), { inputmode: "decimal" }))
      .concat([h("p", { class: "note", text: "المسافة بتتحسب بخط مستقيم بين المطعم والعميل، مش مسافة الطريق." }),
        h("div", { class: "row" }, [
          h("button", { class: "btn alt", type: "button", text: "📍 استخدم موقعي الحالي", onclick: function () {
            if (!navigator.geolocation) { T.toast("المتصفح مفيهوش تحديد موقع", true); return; }
            navigator.geolocation.getCurrentPosition(function (p) { $("sLat").value = String(Math.round(p.coords.latitude * 1e6) / 1e6); $("sLon").value = String(Math.round(p.coords.longitude * 1e6) / 1e6); T.toast("اتعبّى. اضغط حفظ"); },
              function () { T.toast("الإذن مرفوض أو الموقع مش متاح", true); }, { enableHighAccuracy: true, timeout: 15000 });
          } }),
          h("button", { class: "btn", type: "button", text: "حفظ", onclick: function () {
            var rate = num("sRate"), lat = num("sLat"), lon = num("sLon"), name = $("sName").value.trim();
            if (!isFinite(rate) || rate < 0 || rate > 1000) { T.toast("سعر الكيلو غلط", true); return; }
            if (!isFinite(lat) || lat < -90 || lat > 90 || !isFinite(lon) || lon < -180 || lon > 180) { T.toast("الإحداثيات غلط", true); return; }
            commit(function (m) { m.settings = { name: name || "بابا برجر", rate: rate, lat: lat, lon: lon }; }, "اتحفظ");
          } })
        ])]));
    box.appendChild(p1);

    var list = h("section", { class: "panel" }, [h("h2", { text: "عناوين محفوظة (للكاشير)" })]);
    (menu.saved || []).forEach(function (a, idx) {
      list.appendChild(h("div", { class: "mrow" }, [
        h("div", { class: "nm" }, [h("div", { text: a.name }), h("div", { class: "note", text: a.km != null ? T.km(a.km) : "من الإحداثيات" })]),
        h("button", { class: "sm danger", type: "button", text: "حذف", onclick: function () { commit(function (m) { m.saved.splice(idx, 1); }, "اتحذف"); } })
      ]));
    });
    list.appendChild(h("label", { for: "aName", text: "اسم العنوان" })); list.appendChild(h("input", { id: "aName", type: "text", maxlength: "60", autocomplete: "off" }));
    list.appendChild(h("label", { for: "aKm", text: "المسافة بالكيلو (أو سيبها فاضية واكتب إحداثيات)" })); list.appendChild(h("input", { id: "aKm", type: "text", inputmode: "decimal", autocomplete: "off" }));
    list.appendChild(h("div", { class: "row" }, [h("input", { id: "aLat", type: "text", inputmode: "decimal", placeholder: "lat", "aria-label": "lat" }), h("input", { id: "aLon", type: "text", inputmode: "decimal", placeholder: "lon", "aria-label": "lon" })]));
    list.appendChild(h("button", { class: "btn mt", type: "button", text: "+ إضافة عنوان", onclick: function () {
      var name = $("aName").value.trim(), km = num("aKm"), lat = num("aLat"), lon = num("aLon"), o = { id: T.newId("a"), name: name };
      if (!name) { T.toast("اكتب اسم العنوان", true); return; }
      if (isFinite(km)) { if (km <= 0 || km > 100) { T.toast("المسافة بين ٠ و ١٠٠", true); return; } o.km = km; }
      else if (isFinite(lat) && isFinite(lon)) { if (Math.abs(lat) > 90 || Math.abs(lon) > 180) { T.toast("الإحداثيات غلط", true); return; } o.lat = lat; o.lon = lon; }
      else { T.toast("اكتب مسافة أو إحداثيات", true); return; }
      commit(function (m) { m.saved = m.saved || []; m.saved.push(o); }, "اتضاف");
    } }));
    box.appendChild(list);

    var pins = h("section", { class: "panel" }, [h("h2", { text: "الأرقام السرية" }),
      h("p", { class: "note", text: "كل رقم بيتخزن على السيرفر مشفّر (salted hash). لو نسيت رقم المدير هتحتاج تعيد ضبط السكربت من حساب جوجل بتاع المطعم." })]);
    pins.appendChild(h("label", { for: "pCash", text: "رقم سري جديد للكاشير" })); pins.appendChild(h("input", { id: "pCash", type: "password", autocomplete: "new-password", maxlength: "32" }));
    pins.appendChild(h("button", { class: "btn mt", type: "button", text: "حفظ رقم الكاشير", onclick: function () { setPin("cashier", $("pCash").value, "pCash"); } }));
    pins.appendChild(h("label", { for: "pMgr", text: "رقم سري جديد للمدير" })); pins.appendChild(h("input", { id: "pMgr", type: "password", autocomplete: "new-password", maxlength: "32" }));
    pins.appendChild(h("button", { class: "btn alt mt", type: "button", text: "تغيير رقم المدير", onclick: function () { setPin("manager", $("pMgr").value, "pMgr"); } }));
    pins.appendChild(h("button", { class: "btn danger mt", type: "button", text: "خروج كل الأجهزة (إلغاء كل الجلسات)", onclick: function () {
      if (!confirm("كل الأجهزة (الكاشير وإنت) هتتفصل وتحتاج تدخل تاني. تكمّل؟")) return;
      T.call("revokeAll", { token: tok() }).then(function () { T.clearTok(TOK_KEY); location.reload(); }).catch(function (e) { T.toast(T.errText(e), true); });
    } }));
    box.appendChild(pins);
  }
  function setPin(which, v, fieldId) {
    if (v.length < 6) { T.toast("الرقم من ٦ حروف على الأقل", true); return; }
    T.call("setPin", { token: tok(), which: which, newPin: v }).then(function () {
      $(fieldId).value = ""; T.toast("اتحفظ");
      if (which === "manager") { T.clearTok(TOK_KEY); setTimeout(function () { location.reload(); }, 1200); }
    }).catch(function (e) { T.toast(T.errText(e), true); });
  }

  /* ---------- orders ---------- */
  function renderOrders() {
    var box = $("tab-orders"); T.clear(box);
    box.appendChild(h("div", { class: "row" }, [h("button", { class: "btn", type: "button", text: "تحديث", onclick: loadOrders }),
      h("button", { class: "btn alt", type: "button", text: "تنزيل CSV", onclick: exportCsv })]));
    box.appendChild(h("div", { id: "ordBody" }));
    if (orders) drawOrders(); else loadOrders();
  }
  function loadOrders() {
    var b = $("ordBody"); if (b) { T.clear(b); b.appendChild(h("p", { class: "note", text: "بنحمّل..." })); }
    T.call("listOrders", { token: tok() }).then(function (d) { orders = d.orders; drawOrders(); }).catch(function (e) { if (b) { T.clear(b); b.appendChild(h("p", { class: "err", text: T.errText(e) })); } });
  }
  function drawOrders() {
    var b = $("ordBody"); if (!b) return; T.clear(b);
    var today = T.cairoDay(new Date().toISOString());
    var td = orders.filter(function (o) { return T.cairoDay(o.time) === today; });
    var sum = td.reduce(function (s, o) { return s + Number(o.total || 0); }, 0);
    b.appendChild(h("p", { class: "panel", text: "النهاردة: " + td.length.toLocaleString("ar-EG") + " طلب، الإجمالي " + T.money(sum) + " (آخر " + orders.length.toLocaleString("ar-EG") + " طلب متحمّل)" }));
    orders.forEach(function (o) {
      var det = h("div", null, [
        h("div", { text: [o.name, o.phone, o.address].filter(Boolean).join(" · ") || "—" }),
        h("div", { class: "note", text: o.lines.map(function (l) { return l.n + " ×" + l.q; }).join("، ") }),
        h("div", { text: "أصناف " + T.money(o.subtotal) + (o.mode === "delivery" ? " + توصيل " + T.km(o.km) + " = " + T.money(o.fee) : "") + " ← " + T.money(o.total) }),
        o.note ? h("div", { class: "note", text: "ملاحظة: " + o.note }) : null,
        h("button", { class: "sm danger mt", type: "button", text: "حذف الطلب", onclick: function () {
          if (confirm("حذف الطلب #" + o.no + " نهائياً؟")) T.call("deleteOrder", { token: tok(), uid: o.uid }).then(function () { orders = orders.filter(function (x) { return x.uid !== o.uid; }); drawOrders(); }).catch(function (e) { T.toast(T.errText(e), true); });
        } })
      ]);
      b.appendChild(h("details", { class: "ord" }, [h("summary", null, [h("b", { text: "#" + o.no }), h("span", { text: T.money(o.total) }), h("span", { class: "tag", text: o.mode === "delivery" ? "توصيل" : "استلام" }), h("span", { class: "note", text: T.dateTime(o.time) })]), det]));
    });
  }
  function csvCell(v) { v = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function exportCsv() {
    if (!orders || !orders.length) { T.toast("مفيش طلبات", true); return; }
    var rows = [["no", "time", "mode", "name", "phone", "address", "km", "fee", "subtotal", "total", "items", "note"].join(",")];
    orders.forEach(function (o) { rows.push([o.no, o.time, o.mode, o.name, o.phone, o.address, o.km, o.fee, o.subtotal, o.total, o.lines.map(function (l) { return l.n + " x" + l.q; }).join(" | "), o.note].map(csvCell).join(",")); });
    download("beit-teta-orders.csv", "\ufeff" + rows.join("\r\n"), "text/csv");
  }
  function download(name, text, type) {
    var a = h("a", { href: URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })), download: name });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- devices ---------- */
  function renderDevices() {
    var box = $("tab-devices"); T.clear(box);
    var codeBox = h("p", { class: "note", role: "status" });
    box.appendChild(h("section", { class: "panel" }, [
      h("h2", { text: "ربط جهاز جديد" }),
      h("p", { class: "note", text: "كل جهاز لازم يتربط مرة واحدة قبل ما يقدر يدخل. بدون الربط، حد غريب يعرف اللينك مش هيقدر يجرب أرقام سرية ولا يقفل الدخول على الكل. الكود بيشتغل مرة واحدة ١٠ دقايق." }),
      h("button", { class: "btn", type: "button", text: "كود ربط جديد", onclick: function () {
        T.call("createPairCode", { token: tok() }).then(function (d) { codeBox.className = "okc"; codeBox.textContent = "الكود: " + d.code + " (صالح " + d.expiresInMin + " دقيقة، مرة واحدة). اكتبه على الجهاز الجديد في خانة «ربط الجهاز»."; })
          .catch(function (e) { codeBox.className = "err"; codeBox.textContent = T.errText(e); });
      } }), codeBox ]));
    var list = h("section", { class: "panel" }, [h("h2", { text: "الأجهزة المربوطة" })]);
    box.appendChild(list);
    T.call("listDevices", { token: tok() }).then(function (d) {
      d.devices.forEach(function (x) {
        list.appendChild(h("div", { class: "mrow" }, [
          h("div", { class: "nm" }, [h("div", { text: x.name }), h("div", { class: "note", text: "اتربط " + T.dateTime(new Date(x.created).toISOString()) })]),
          h("button", { class: "sm danger", type: "button", text: "فصل", onclick: function () {
            if (confirm("فصل «" + x.name + "»؟ الجهاز ده هيتفصل فوراً. لو ده الجهاز اللي إنت عليه هتحتاج كود ربط تاني.")) T.call("revokeDevice", { token: tok(), id: x.id }).then(renderDevices).catch(function (e) { T.toast(T.errText(e), true); });
          } })
        ]));
      });
      if (!d.devices.length) list.appendChild(h("p", { class: "note", text: "مفيش أجهزة." }));
    }).catch(function (e) { list.appendChild(h("p", { class: "err", text: T.errText(e) })); });
  }

  /* ---------- backup ---------- */
  function renderBackup() {
    var box = $("tab-backup"); T.clear(box);
    box.appendChild(h("section", { class: "panel" }, [
      h("h2", { text: "نسخة احتياطية من المنيو والإعدادات" }),
      h("p", { class: "note", text: "البيانات أصلاً على Google Sheet المطعم. دي نسخة إضافية على جهازك." }),
      h("button", { class: "btn", type: "button", text: "تنزيل المنيو (JSON)", onclick: function () { download("beit-teta-menu.json", JSON.stringify(menu, null, 1), "application/json"); } }),
      h("label", { for: "impTxt", text: "استرجاع من نسخة (الصق محتوى الملف)" }),
      h("textarea", { id: "impTxt", rows: "4", dir: "ltr" }),
      h("button", { class: "btn alt mt", type: "button", text: "استرجاع", onclick: function () {
        var j; try { j = JSON.parse($("impTxt").value); } catch (e) { T.toast("الملف مش JSON صحيح", true); return; }
        if (!confirm("ده هيستبدل المنيو والإعدادات الحالية. تكمّل؟")) return;
        commit(function (m) { m.cats = j.cats; m.items = j.items; m.settings = j.settings; m.saved = j.saved || []; }, "اتسترجع");
      } })
    ]));
    box.appendChild(h("section", { class: "panel" }, [
      h("h2", { text: "رجوع للمنيو الرسمي" }),
      h("p", { class: "note", text: "بيرجّع الـ٥١ صنف بأسعارهم من المنيو المطبوع (من غير مشروبات سخنة). الطلبات القديمة مش بتتمس." }),
      h("button", { class: "btn danger", type: "button", text: "رجّع المنيو الرسمي", onclick: function () {
        if (!confirm("كل تعديلاتك على الأصناف والأقسام هتتمسح. تكمّل؟")) return;
        commit(function (m) { var s = window.TETA_SEED; m.cats = s.cats; m.items = s.items; }, "رجع المنيو الرسمي");
      } })
    ]));
    box.appendChild(h("p", { class: "note", text: "كل البيانات على Google Sheet بتاع المطعم. أي حد معاه رقم المدير يقدر يعدّل المنيو." }));
  }
  boot();
})();
