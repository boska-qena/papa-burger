/* Shared helpers: server calls, money, distance, DOM. No dependencies. */
(function () {
  "use strict";
  var T = (window.Teta = {});

  T.h = function (tag, props, kids) {
    var el = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === "text") el.textContent = props[k];
      else if (k === "class") el.className = props[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), props[k]);
      else if (props[k] !== false && props[k] != null) el.setAttribute(k, props[k] === true ? "" : props[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  };
  T.$ = function (id) { return document.getElementById(id); };
  T.clear = function (el) { while (el.firstChild) el.removeChild(el.firstChild); };

  /* Arabic-Indic digits and decimal comma -> plain number or NaN */
  T.parseNum = function (s) {
    s = String(s == null ? "" : s).trim()
      .replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[\u06f0-\u06f9]/g, function (d) { return d.charCodeAt(0) - 0x6f0; })
      .replace(/[\u066b,]/g, ".").replace(/\s/g, "");
    if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.$/.test(s)) return NaN;
    return parseFloat(s);
  };
  T.money = function (n) {
    var v = Math.round(Number(n) * 100) / 100;
    return v.toLocaleString("ar-EG", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ج.م";
  };
  T.km = function (n) { return Number(n).toLocaleString("ar-EG", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " كم"; };
  T.dateTime = function (iso) {
    try { return new Date(iso).toLocaleString("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "short", timeStyle: "short" }); }
    catch (e) { return String(iso); }
  };
  T.cairoDay = function (iso) {
    try { return new Date(iso).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }); } catch (e) { return ""; }
  };
  T.haversineKm = function (lat1, lon1, lat2, lon2) {
    var R = 6371.0088, r = Math.PI / 180, dl = (lat2 - lat1) * r, dn = (lon2 - lon1) * r;
    var a = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  T.uid = function () {
    var a = new Uint8Array(12); crypto.getRandomValues(a);
    return "o-" + Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  };
  T.newId = function (prefix) {
    var a = new Uint8Array(6); crypto.getRandomValues(a);
    return prefix + Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  };

  var ERR = {
    bad_pin: "الرقم السري غلط", bad_token: "الجلسة انتهت. ادخل بالرقم السري تاني", device_unknown: "الجهاز ده مش مربوط (أو المدير فصله). اطلب كود ربط من المدير", bad_pair_code: "كود الربط غلط أو منتهي", too_many_devices: "وصلت للحد الأقصى من الأجهزة (٢٠). افصل جهاز الأول", too_many_codes: "في أكواد ربط كتير مفتوحة. استنى تنتهي", bad_src: "مصدر المسافة غير صالح", locked: "محاولات كتير غلط. استنى دقيقة وحاول تاني", forbidden: "الصلاحية دي للمدير بس",
    not_setup: "النظام لسه متجهزش. المدير لازم يجهزه أول مرة", already_setup: "النظام متجهز قبل كده",
    conflict: "حد تاني عدّل المنيو قبلك. اتحدّث، راجع وكرر العملية", bad_pin_length: "الرقم السري من ٦ لـ ٣٢ حرف",
    same_as_manager: "رقم الكاشير لازم يختلف عن رقم المدير", unknown_item: "في صنف في الطلب اتشال أو اتخفى. حدّث المنيو",
    bad_qty: "كمية غلط", empty_cart: "السلة فاضية", need_address: "اكتب العنوان أو حدد الموقع", bad_phone: "رقم التليفون غلط",
    bad_number: "رقم غير صالح", bad_menu: "بيانات المنيو غير صالحة", no_categories: "لازم يفضل قسم واحد على الأقل",
    network: "مفيش اتصال بالسيرفر", timeout: "السيرفر اتأخر في الرد", unconfigured: "عنوان السيرفر لسه متظبطش",
    server_error: "خطأ في السيرفر", setup_closed: "التجهيز مقفول. صاحب حساب جوجل بتاع المطعم لازم يطلّع كود تجهيز جديد", bad_setup_code: "كود التجهيز غلط",
    menu_too_big: "المنيو كبير زيادة. شيل أصناف مش محتاجها", bad_order: "الطلب غير صالح", bad_mode: "نوع الطلب غير صالح", bad_uid: "معرّف الطلب غير صالح",
    bad_photo: "الصورة غير مقبولة. استخدم صورة JPG أو PNG من موبايلك", photo_too_big: "الصورة كبيرة. جرّب صورة أصغر", no_photo: "الصورة دي مش موجودة", bad_item: "الصنف غير صالح", not_public: "ده مش متاح للعرض العام"
  };
  T.errText = function (code) { return ERR[code] || "حصل خطأ (" + String(code).slice(0, 40) + ")"; };

  T.call = function (action, body) {
    var url = (window.TETA_CONFIG || {}).api;
    if (!url) return Promise.reject("unconfigured");
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 20000);
    var payload = JSON.stringify(Object.assign({ action: action }, body || {}));
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload, signal: ctl.signal, redirect: "follow", credentials: "omit" })
      .then(function (r) { clearTimeout(timer); return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw (j && j.error) || "server_error"; return j.data; },
        function (e) { clearTimeout(timer); throw (e && e.name === "AbortError") ? "timeout" : "network"; });
  };


  /* Device secret: given once when the manager enrolls this device (or at first setup). It is not the PIN and cannot log in
     alone. Without it the server refuses to even check a PIN, so strangers can neither guess PINs nor lock anyone out. */
  var DEV_KEY = "teta_device_v1";
  T.getDev = function () { try { return localStorage.getItem(DEV_KEY) || ""; } catch (e) { return ""; } };
  T.setDev = function (v) { try { localStorage.setItem(DEV_KEY, v); } catch (e) {} };
  T.clearDev = function () { try { localStorage.removeItem(DEV_KEY); } catch (e) {} };

  /* Session token (not the PIN) kept in sessionStorage only: gone when the tab closes, expires on the server after 8 h,
     revocable. The PIN itself is never stored. */
  T.getTok = function (k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } };
  T.setTok = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
  T.clearTok = function (k) { try { sessionStorage.removeItem(k); } catch (e) {} };

  /* Pull a lat/lon out of what a customer sends: "26.15,32.71", or a full Google Maps link (q=, ll=, @lat,lon, !3d!4d). */
  T.parseLocation = function (text) {
    var t = String(text || "").trim()
      .replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[\u066b]/g, ".").replace(/\u060c/g, ",");
    if (!t) return { error: "empty" };
    if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl|g\.co)\b/i.test(t)) return { error: "short" };
    var m = t.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/) ||
      t.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/) ||
      t.match(/[?&](?:q|ll|query|destination|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i) ||
      t.match(/^\s*(-?\d{1,3}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
    if (!m) return { error: "nomatch" };
    var lat = parseFloat(m[1]), lon = parseFloat(m[2]);
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return { error: "range" };
    return { lat: lat, lon: lon };
  };

  T.toast = function (msg, bad) {
    var el = T.$("toast"); if (!el) return;
    el.textContent = msg; el.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(T._tt); T._tt = setTimeout(function () { el.className = "toast"; }, 4000);
  };

  T.nominatim = function (lat, lon) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 8000);
    var u = "https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=ar&zoom=18&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon);
    return fetch(u, { signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { clearTimeout(t); return r.json(); })
      .then(function (j) { return j && typeof j.display_name === "string" ? j.display_name.slice(0, 200) : ""; })
      .catch(function () { clearTimeout(t); return ""; });
  };
})();
