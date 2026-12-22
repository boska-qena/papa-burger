/* بابا برجر — الموقع (قالب الطلب الجديد). بدون مكتبات، غير خريطة Leaflet المحلية. */
(function () {
  "use strict";

  var API = "";
  var PHONE = "+201050625036";
  var WA = "201050625036";
  var REST = { lat: 26.1564, lon: 32.7168 };
  var RATE = 0; /* ج.م لكل كيلو، خط مستقيم */

  var BRANCHES = [
    { id: "60m", name: "بابا برجر — 60M", addr: "60M، قسم قنا، قنا 83721", hours: "يومياً من 12 الظهر إلى 3 ص" }
  ];

  var FALLBACK = {
    cats: [
      { id: "smash", label: "سماش برجر" },
      { id: "classic", label: "ساندوتشات برجر" },
      { id: "lowcarb", label: "لوكارب" },
      { id: "fried", label: "فرايد تشيكن" },
      { id: "grilled", label: "جريلد تشيكن" },
      { id: "appetizer", label: "أبتايزر" },
      { id: "torta", label: "تورتا" },
      { id: "meals", label: "ميلز" },
      { id: "kari", label: "كاري كاري" },
      { id: "ticko", label: "تيكو تيكو" },
      { id: "juice", label: "فريش جوس" },
      { id: "smoothie", label: "سموذي" },
      { id: "milkshake", label: "ميلك شيك" },
      { id: "soda", label: "صودا" },
      { id: "soft", label: "سوفت درينك" },
      { id: "matcha", label: "ماتشا" },
      { id: "frappe", label: "فرابيه" },
      { id: "avocado", label: "أفوكادو" },
      { id: "mixfruit", label: "ميكس فروت" },
      { id: "salad", label: "فروت سلاد" },
      { id: "dessert", label: "حلويات" },
      { id: "breakfast", label: "فطار" }
    ],
    items: [
      { c: "smash", n: "تشيزي سماش — S", p: 150 },
      { c: "smash", n: "تشيزي سماش — D", p: 250 },
      { c: "smash", n: "تشيزي سماش — T", p: 270 },
      { c: "smash", n: "ماش سماش — S", p: 175 },
      { c: "smash", n: "ماش سماش — D", p: 245 },
      { c: "smash", n: "ماش سماش — T", p: 285 },
      { c: "smash", n: "بيكون سماش — S", p: 168 },
      { c: "smash", n: "بيكون سماش — D", p: 245 },
      { c: "smash", n: "بيكون سماش — T", p: 285 },
      { c: "smash", n: "هالبينو سماش — S", p: 170 },
      { c: "smash", n: "هالبينو سماش — D", p: 247 },
      { c: "smash", n: "هالبينو سماش — T", p: 288 },
      { c: "smash", n: "بسطرمة سماش — S", p: 175 },
      { c: "smash", n: "بسطرمة سماش — D", p: 250 },
      { c: "smash", n: "بسطرمة سماش — T", p: 290 },
      { c: "classic", n: "أولد سكول — S", p: 185 },
      { c: "classic", n: "أولد سكول — D", p: 205 },
      { c: "classic", n: "أولد سكول — T", p: 245 },
      { c: "classic", n: "ماتشو ناتشو — S", p: 145 },
      { c: "classic", n: "ماتشو ناتشو — D", p: 220 },
      { c: "classic", n: "ماتشو ناتشو — T", p: 260 },
      { c: "classic", n: "بولونيزا — S", p: 150 },
      { c: "classic", n: "بولونيزا — D", p: 230 },
      { c: "classic", n: "بولونيزا — T", p: 265 },
      { c: "classic", n: "بيكون — S", p: 160 },
      { c: "classic", n: "بيكون — D", p: 240 },
      { c: "classic", n: "بيكون — T", p: 285 },
      { c: "classic", n: "مارشملو — S", p: 165 },
      { c: "classic", n: "مارشملو — D", p: 240 },
      { c: "classic", n: "مارشملو — T", p: 280 },
      { c: "classic", n: "شيك شاك — S", p: 170 },
      { c: "classic", n: "شيك شاك — D", p: 245 },
      { c: "classic", n: "شيك شاك — T", p: 285 },
      { c: "classic", n: "أون فاير (حار) — S", p: 180 },
      { c: "classic", n: "أون فاير (حار) — D", p: 250 },
      { c: "classic", n: "أون فاير (حار) — T", p: 290 },
      { c: "classic", n: "باز — S", p: 170 },
      { c: "classic", n: "باز — D", p: 240 },
      { c: "classic", n: "باز — T", p: 285 },
      { c: "classic", n: "بريك فاست — S", p: 155 },
      { c: "classic", n: "بريك فاست — D", p: 235 },
      { c: "classic", n: "بريك فاست — T", p: 280 },
      { c: "classic", n: "كيري بيري — S", p: 160 },
      { c: "classic", n: "كيري بيري — D", p: 245 },
      { c: "classic", n: "كيري بيري — T", p: 285 },
      { c: "classic", n: "دوجي — S", p: 160 },
      { c: "classic", n: "دوجي — D", p: 245 },
      { c: "classic", n: "دوجي — T", p: 280 },
      { c: "classic", n: "بلوبيزا — S", p: 170 },
      { c: "classic", n: "بلوبيزا — D", p: 250 },
      { c: "classic", n: "بلوبيزا — T", p: 290 },
      { c: "classic", n: "ماك اند تشيز — S", p: 160 },
      { c: "classic", n: "ماك اند تشيز — D", p: 245 },
      { c: "classic", n: "ماك اند تشيز — T", p: 285 },
      { c: "lowcarb", n: "لوكارب (بدون خبز)", p: 230 },
      { c: "fried", n: "يامي — S", p: 135 },
      { c: "fried", n: "يامي — D", p: 225 },
      { c: "fried", n: "مكسيكو — S", p: 165 },
      { c: "fried", n: "مكسيكو — D", p: 245 },
      { c: "fried", n: "هافانا — S", p: 165 },
      { c: "fried", n: "هافانا — D", p: 245 },
      { c: "fried", n: "كرانش — S", p: 175 },
      { c: "fried", n: "كرانش — D", p: 250 },
      { c: "fried", n: "ديب ماش — S", p: 165 },
      { c: "fried", n: "ديب ماش — D", p: 245 },
      { c: "fried", n: "توسكانا — S", p: 160 },
      { c: "fried", n: "توسكانا — D", p: 245 },
      { c: "fried", n: "تشيلي بينو — S", p: 170 },
      { c: "fried", n: "تشيلي بينو — D", p: 250 },
      { c: "fried", n: "ديبس تشيكس — S", p: 165 },
      { c: "fried", n: "ديبس تشيكس — D", p: 245 },
      { c: "appetizer", n: "بطاطس — S", p: 35 },
      { c: "appetizer", n: "بطاطس — L", p: 50 },
      { c: "appetizer", n: "فرايز بولوجنيز — S", p: 90 },
      { c: "appetizer", n: "فرايز بولوجنيز — L", p: 120 },
      { c: "appetizer", n: "فرايز بايتس — S", p: 100 },
      { c: "appetizer", n: "فرايز بايتس — L", p: 150 },
      { c: "appetizer", n: "تشيز بيكون فرايز — S", p: 100 },
      { c: "appetizer", n: "تشيز بيكون فرايز — L", p: 125 },
      { c: "appetizer", n: "تشيز تشيكن فرايز — S", p: 100 },
      { c: "appetizer", n: "تشيز تشيكن فرايز — L", p: 135 },
      { c: "appetizer", n: "فرايز شروومز — S", p: 105 },
      { c: "appetizer", n: "فرايز شروومز — L", p: 145 },
      { c: "appetizer", n: "فاهيتا فرايز — S", p: 105 },
      { c: "appetizer", n: "فاهيتا فرايز — L", p: 140 },
      { c: "appetizer", n: "دوج فرايز — S", p: 105 },
      { c: "appetizer", n: "دوج فرايز — L", p: 140 },
      { c: "appetizer", n: "تشيز ستيكس", p: 85 },
      { c: "appetizer", n: "بابا بوكس", p: 85 },
      { c: "torta", n: "تورتا برجر", p: 130 },
      { c: "torta", n: "تورتا فرايد تشيكن", p: 95 },
      { c: "torta", n: "تورتا جريلد تشيكن", p: 95 },
      { c: "meals", n: "تشيكن ميل (٣ قطع)", p: 225 },
      { c: "meals", n: "تشيكن ميل (٥ قطع)", p: 290 },
      { c: "meals", n: "باشا باستا", p: 150 },
      { c: "meals", n: "ماما ميا", p: 200 },
      { c: "kari", n: "كاري كاك ٤ قطع", p: 215 },
      { c: "kari", n: "كاري كاك ٦ قطع", p: 260 },
      { c: "ticko", n: "تيكو كاك", p: 155 },
      { c: "ticko", n: "تيكو سماش", p: 160 },
      { c: "juice", n: "ليمون", p: 60 },
      { c: "juice", n: "ليمون نعناع", p: 65 },
      { c: "juice", n: "موز", p: 65 },
      { c: "juice", n: "موز حليب", p: 75 },
      { c: "juice", n: "جوافة", p: 65 },
      { c: "juice", n: "جوافة حليب", p: 75 },
      { c: "juice", n: "مانجو", p: 75 },
      { c: "juice", n: "فراولة", p: 75 },
      { c: "juice", n: "كوكتيل", p: 70 },
      { c: "juice", n: "كوكتيل حليب", p: 80 },
      { c: "juice", n: "برتقان", p: 70 },
      { c: "juice", n: "بطيخ", p: 70 },
      { c: "juice", n: "مانجو ونعناع", p: 80 },
      { c: "juice", n: "أناناس", p: 85 },
      { c: "juice", n: "كيوي", p: 95 },
      { c: "juice", n: "زبادي عسل", p: 60 },
      { c: "juice", n: "زبادي عصير فاكهة", p: 80 },
      { c: "smoothie", n: "سموذي فروت", p: 85 },
      { c: "smoothie", n: "سموذي باشون فروت", p: 95 },
      { c: "smoothie", n: "بطيخ نعناع", p: 85 },
      { c: "smoothie", n: "كيوي نعناع", p: 95 },
      { c: "smoothie", n: "مانجو نعناع", p: 90 },
      { c: "smoothie", n: "فراولة نعناع", p: 90 },
      { c: "smoothie", n: "مانجو جوز هند", p: 95 },
      { c: "smoothie", n: "مانجو وخوخ", p: 95 },
      { c: "smoothie", n: "سموذي زبادي فروت", p: 110 },
      { c: "milkshake", n: "ميلك شيك فانيليا", p: 80 },
      { c: "milkshake", n: "ميلك شيك بلوبيري", p: 90 },
      { c: "milkshake", n: "ميلك شيك شوكولاتة", p: 80 },
      { c: "milkshake", n: "ميلك شيك فراولة", p: 95 },
      { c: "milkshake", n: "ميلك شيك موكا", p: 90 },
      { c: "milkshake", n: "ميلك شيك مانجو", p: 95 },
      { c: "milkshake", n: "ميلك شيك كراميل", p: 85 },
      { c: "milkshake", n: "ميلك شيك كيك أوي", p: 110 },
      { c: "milkshake", n: "ميلك شيك جوز كراميل", p: 90 },
      { c: "milkshake", n: "ميلك شيك فستق", p: 110 },
      { c: "milkshake", n: "ميلك شيك أوريو براونيز", p: 120 },
      { c: "milkshake", n: "ميلك شيك أوريو", p: 90 },
      { c: "milkshake", n: "ميلك شيك ليمون نعناع", p: 90 },
      { c: "soda", n: "موهيتو كلاسيك", p: 75 },
      { c: "soda", n: "موهيتو فروت", p: 85 },
      { c: "soda", n: "بينا كولادا", p: 90 },
      { c: "soda", n: "شيري كولا", p: 80 },
      { c: "soda", n: "صن شاين", p: 80 },
      { c: "soda", n: "صن رايز", p: 80 },
      { c: "soda", n: "صن بلو", p: 85 },
      { c: "soda", n: "لاجونا", p: 100 },
      { c: "soda", n: "مينياتورا", p: 95 },
      { c: "soda", n: "رامبو بارادايس", p: 95 },
      { c: "soda", n: "صن سيت", p: 95 },
      { c: "soda", n: "كركديه شيري", p: 95 },
      { c: "soda", n: "سانجريا", p: 250 },
      { c: "soda", n: "طارح", p: 80 },
      { c: "soft", n: "سوفت درينك", p: 40 },
      { c: "soft", n: "في كولا", p: 50 },
      { c: "soft", n: "مياه صغير", p: 20 },
      { c: "soft", n: "عصير أطفل", p: 20 },
      { c: "matcha", n: "آيس ماتشا كلاسيك", p: 90 },
      { c: "matcha", n: "آيس ماتشا سبشيال", p: 110 },
      { c: "matcha", n: "آيس ماتشا بستاشيو", p: 120 },
      { c: "matcha", n: "آيس ماتشا فروت", p: 120 },
      { c: "frappe", n: "فرابيه فانيليا", p: 80 },
      { c: "frappe", n: "فرابيه فليفر", p: 85 },
      { c: "frappe", n: "فرابيه موكا", p: 95 },
      { c: "frappe", n: "فرابيتشينو", p: 95 },
      { c: "frappe", n: "فرابيه بستاشيو", p: 110 },
      { c: "frappe", n: "فرابيتشينو فليفر", p: 120 },
      { c: "avocado", n: "أفوكادو كلاسيك", p: 110 },
      { c: "avocado", n: "أفوكادو موز عسل", p: 125 },
      { c: "avocado", n: "أفوكادو مانجو", p: 125 },
      { c: "avocado", n: "أفوكادو فراولة", p: 125 },
      { c: "avocado", n: "أفوكادو نوت ميكس", p: 130 },
      { c: "avocado", n: "أفوكادو كيوي", p: 140 },
      { c: "mixfruit", n: "ميكس فريش", p: 85 },
      { c: "mixfruit", n: "بينك بارادايس", p: 85 },
      { c: "mixfruit", n: "تروبيكال", p: 110 },
      { c: "mixfruit", n: "رويال ميكس", p: 145 },
      { c: "mixfruit", n: "آيس باور", p: 150 },
      { c: "salad", n: "فروت سلاد", p: 85 },
      { c: "salad", n: "فروت سلاد زبادي", p: 90 },
      { c: "salad", n: "فروت سلاد آيس", p: 95 },
      { c: "salad", n: "أفوكادو سلاد", p: 95 },
      { c: "salad", n: "آيس كريم سلاد", p: 40 },
      { c: "dessert", n: "كريم كلاسيك", p: 85 },
      { c: "dessert", n: "كريم فيتوتشيني", p: 85 },
      { c: "dessert", n: "كريم ميكس", p: 95 },
      { c: "dessert", n: "كريم كاتاكيتو", p: 110 },
      { c: "dessert", n: "تشيز كيك ليمون", p: 85 },
      { c: "dessert", n: "تشيز كيك", p: 95 },
      { c: "dessert", n: "تشيز كيك بستاشيو", p: 110 },
      { c: "dessert", n: "مولتن كيك", p: 95 },
      { c: "dessert", n: "مولتن كيك آيس كريم", p: 110 },
      { c: "dessert", n: "مولتن كيك كراميل", p: 120 },
      { c: "dessert", n: "تريليتشيز كلاسيك", p: 100 },
      { c: "dessert", n: "تريليتشيز فراولة", p: 125 },
      { c: "dessert", n: "تريليتشيز بستاشيو", p: 130 },
      { c: "dessert", n: "وافل", p: 100 },
      { c: "dessert", n: "وافل نوتيلا", p: 75 },
      { c: "dessert", n: "سينابون كلاسيك", p: 95 },
      { c: "dessert", n: "سينابون سينابول", p: 110 },
      { c: "dessert", n: "سينابون نوتيلا", p: 125 },
      { c: "dessert", n: "أم علي", p: 90 },
      { c: "dessert", n: "كيكة العسل", p: 120 },
      { c: "dessert", n: "كيكة اللوتس", p: 155 },
      { c: "dessert", n: "شجرة المانجو", p: 75 },
      { c: "dessert", n: "المانجو", p: 95 },
      { c: "dessert", n: "تيراميسو", p: 90 },
      { c: "dessert", n: "ميني بان كيك ١٢ قطعة", p: 90 },
      { c: "dessert", n: "دولتشي", p: 100 },
      { c: "breakfast", n: "ميكس تشيز", p: 85 },
      { c: "breakfast", n: "فيتا تشيز", p: 85 },
      { c: "breakfast", n: "تشيز أومليت", p: 95 },
      { c: "breakfast", n: "أومليت بسطرمة", p: 100 },
      { c: "breakfast", n: "كيري بسطرمة", p: 100 },
      { c: "breakfast", n: "تركي", p: 100 },
      { c: "breakfast", n: "سموك بيف", p: 100 },
      { c: "breakfast", n: "تشيكن جريل", p: 135 },
      { c: "breakfast", n: "تشيكن بانيه", p: 135 },
      { c: "breakfast", n: "كرواسون سكلانس", p: 80 },
      { c: "breakfast", n: "إضافة مشروب للفطار - قهوة/شاي", p: 30 },
      { c: "breakfast", n: "إضافة مشروب للفطار - فرابيه", p: 45 }
    ]
  };

  var ORDER = ["smash", "classic", "lowcarb", "fried", "grilled", "appetizer", "torta", "meals", "kari", "ticko", "juice", "smoothie", "milkshake", "soda", "soft", "matcha", "frappe", "avocado", "mixfruit", "salad", "dessert", "breakfast"];

  /* الأصناف اللي تظهر في «الأكثر مبيعاً». قابلة للتعديل من مكان واحد. */
  var TOP = [
    "تشيزي سماش — D",
    "أولد سكول — D",
    "كرانش — D",
    "تورتا برجر",
    "تشيكن ميل (٣ قطع)",
    "كاري كاك ٤ قطع",
    "ميلك شيك أوريو"
  ];

  var REPO = {};

  function normName(s) {
    return String(s || "").replace(/[\u064B-\u0652\u0670]/g, "").replace(/\s+/g, " ").trim();
  }
  var REPO_NORM = {};
  Object.keys(REPO).forEach(function (k) { REPO_NORM[normName(k)] = REPO[k]; });

  /* ---------- state ---------- */
  var CACHE = "teta-pub-menu-v1";
  var MENU = { cats: FALLBACK.cats.slice(), items: FALLBACK.items.slice() };
  var PHOTOS = {};
  var activeCat = null;
  var query = "";
  var user = null;
  try { user = JSON.parse(localStorage.getItem("teta-user") || "null"); } catch (e) { user = null; }
  var branch = null;
  try { branch = JSON.parse(localStorage.getItem("teta-branch") || "null"); } catch (e) { branch = null; }

  var view = document.getElementById("view");
  var topbar = document.getElementById("topbar");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return String(Math.round(Number(n) || 0)); }
  function catLabel(id) {
    var c = MENU.cats.filter(function (x) { return x.id === id; })[0];
    return c ? c.label : "";
  }
  function items() { return MENU.items; }
  function findItem(name) {
    var t = normName(name);
    return MENU.items.filter(function (it) { return normName(it.n) === t; })[0] || null;
  }
  function photoOf(it) {
    if (it.img) return PHOTOS[it.id + ":" + it.img] || "";
    return REPO_NORM[normName(it.n)] || "";
  }
  function offerItems() { return MENU.items.filter(function (it) { return it.offer; }); }

  function call(action, body) {
    var payload = JSON.stringify(Object.assign({ action: action }, body || {}));
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: payload,
      redirect: "follow",
      credentials: "omit",
      keepalive: true
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || "server_error");
      return j.data;
    });
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE);
      if (!raw) return null;
      var c = JSON.parse(raw);
      if (!c || !c.menu || !c.menu.items || !c.menu.items.length) return null;
      return c.menu;
    } catch (e) { return null; }
  }
  function writeCache(menu) {
    try { localStorage.setItem(CACHE, JSON.stringify({ at: Date.now(), menu: menu })); } catch (e) {}
  }
  var cached = readCache();
  if (cached) MENU = cached;

  function sortCats() {
    var rank = {};
    ORDER.forEach(function (id, i) { rank[id] = i; });
    MENU.cats = MENU.cats.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) {
      var ra = rank[a.c.id] === undefined ? ORDER.length + a.i : rank[a.c.id];
      var rb = rank[b.c.id] === undefined ? ORDER.length + b.i : rank[b.c.id];
      return ra - rb;
    }).map(function (x) { return x.c; });
  }
  sortCats();

  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ---------- icons ---------- */
  var IC = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 2.6 10.4l1.2 1.5L12 5.1l8.2 6.8 1.2-1.5zM5.2 12v8.4h5.2v-5h3.2v5h5.2V12L12 6.3z"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.6h16v2.6H4zM5.3 12.2h13.4V21H5.3zM12 9.6V21" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 9.6C10.6 6.7 9.4 5 7.6 5a2.4 2.4 0 0 0 0 4.6zM12 9.6C13.4 6.7 14.6 5 16.4 5a2.4 2.4 0 0 1 0 4.6z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    login: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h4.5A2.5 2.5 0 0 1 21 5.5v13A2.5 2.5 0 0 1 18.5 21H14v-2h4.5a.5.5 0 0 0 .5-.5v-13a.5.5 0 0 0-.5-.5H14zM9.6 7.4 14.2 12l-4.6 4.6-1.4-1.4 2.2-2.2H3v-2h7.4L8.2 8.8z"/></svg>',
    plate: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a7 7 0 0 0-7 7c0 5.2 7 12.6 7 12.6s7-7.4 7-12.6a7 7 0 0 0-7-7Zm0 9.4a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8Z" fill="currentColor"/></svg>',
    gift2: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.6h16v2.6H4zM5.3 12.2h13.4V21H5.3zM12 9.6V21" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 9.6C10.6 6.7 9.4 5 7.6 5a2.4 2.4 0 0 0 0 4.6zM12 9.6C13.4 6.7 14.6 5 16.4 5a2.4 2.4 0 0 1 0 4.6z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  };

  /* ---------- shared cards ---------- */
  function dishCard(it) {
    var ph = photoOf(it);
    return '' +
      '<article class="dish" data-act="item" data-n="' + esc(it.n) + '" tabindex="0" role="button" aria-label="' + esc(it.n) + '">' +
        '<div class="thumb">' + (ph ? '<img src="' + ph + '" alt="' + esc(it.n) + '" loading="lazy" decoding="async">' : '<span class="thumb-ph">صور الأصناف قريباً</span>') + '</div>' +
        '<div class="dish-body">' +
          '<h3>' + esc(it.n) + '</h3>' +
          '<div class="dish-foot"><span class="price">' + money(it.p) + ' <small>ج.م</small></span>' +
          '<button class="add-circle" type="button" data-act="add" data-n="' + esc(it.n) + '" aria-label="أضف ' + esc(it.n) + ' للسلة">+</button></div>' +
        '</div>' +
      '</article>';
  }

  function bestCard(it) {
    var ph = photoOf(it);
    return '' +
      '<article class="best-card" data-act="item" data-n="' + esc(it.n) + '" tabindex="0" role="button" aria-label="' + esc(it.n) + '">' +
        '<div class="best-art">' + (ph ? '<img src="' + ph + '" alt="' + esc(it.n) + '" loading="lazy" decoding="async">' : '<span class="ph" style="color:#b7a894">' + IC.plate + '</span>') + '</div>' +
        '<div class="best-body">' +
          '<h3>' + esc(it.n) + '</h3>' +
          '<p class="best-cat">' + esc(catLabel(it.c)) + '</p>' +
          '<div class="best-foot"><span class="price">' + money(it.p) + ' <small>ج.م</small></span>' +
          '<button class="add-circle" type="button" data-act="add" data-n="' + esc(it.n) + '" aria-label="أضف ' + esc(it.n) + ' للسلة">+</button></div>' +
        '</div>' +
      '</article>';
  }

  function catCircle(c) {
    var first = MENU.items.filter(function (it) { return it.c === c.id && photoOf(it); })[0];
    var ph = first ? photoOf(first) : "";
    return '<a class="cat" href="#/cat/' + esc(c.id) + '">' +
      '<span class="cat-img">' + (ph ? '<img src="' + ph + '" alt="" loading="lazy">' : '<span class="cat-ph" style="color:#b7a894">' + IC.plate + '</span>') + '</span>' +
      '<span class="cat-lbl">' + esc(c.label) + '</span></a>';
  }

  function offersCircle() {
    return '<a class="cat" href="#/offers">' +
      '<span class="cat-img"><span class="cat-badge">عرض</span><span class="cat-ph" style="color:var(--accent)">' + IC.gift2 + '</span></span>' +
      '<span class="cat-lbl">العروض</span></a>';
  }

  /* ---------- views ---------- */
  function bannerHtml() {
    var off = offerItems()[0];
    var ph1 = '', ph2 = '', ph3 = '';
    var art = '<div class="banner-art"><img src="assets/images/hero-burger.webp" alt="" loading="lazy"></div>';
    if (off) {
      return '<a class="banner" href="#/offers">' +
        '<div class="banner-txt"><span class="banner-chip">عرض</span>' +
        '<h1>' + esc(off.n) + '</h1><p>' + money(off.p) + ' ج.م · من عروض بابا برجر</p>' +
        '<span class="banner-cta">شوف العروض ‹</span></div>' + art + '</a>';
    }
    return '<a class="banner" href="#/menu">' +
      '<div class="banner-txt"><span class="banner-chip">بابا برجر</span>' +
      '<h1>برجر طازة على النار</h1><p>60M — قنا · من 12 الظهر لـ 3 الفجر</p>' +
      '<span class="banner-cta">اطلب دلوقتي ‹</span></div>' + art + '</a>';
  }

  function renderHome() {
    var tops = TOP.map(findItem).filter(Boolean);
    var grid = MENU.items.map(dishCard).join("");
    return '' +
      '<section>' + bannerHtml() + '</section>' +
      '<div class="sec-head"><h2>' + IC.menu + ' منيو بابا برجر</h2><a class="more" href="#/menu">عرض الكل</a></div>' +
      '<div class="cats-row">' + offersCircle() + MENU.cats.map(catCircle).join("") + '</div>' +
      '<div class="sec-head"><h2>' + IC.star + ' الأكثر مبيعاً</h2><a class="more" href="#/menu">المنيو</a></div>' +
      '<div class="best-row">' + tops.map(bestCard).join("") + '</div>' +
      '<div class="sec-head" style="margin-top:24px"><h2>كل الأصناف</h2></div>' +
      '<div class="menu-grid">' + grid + '</div>' +
      '<p class="note">الصور توضيحية للأصناف وليست صورًا فعلية من المطعم.</p>';
  }

  function chipsHtml(activeId) {
    return MENU.cats.map(function (c) {
      return '<button class="chip" type="button" data-act="chip" data-cat="' + esc(c.id) + '" aria-pressed="' + (c.id === activeId) + '">' + esc(c.label) + '</button>';
    }).join("");
  }

  function renderMenu(catId) {
    if (!activeCat) activeCat = (MENU.cats[0] || {}).id;
    if (catId) activeCat = catId;
    var list = MENU.items.filter(function (it) { return it.c === activeCat; });
    return '' +
      '<div class="sec-head" style="margin-top:6px"><h2>' + IC.menu + ' المنيو</h2><a class="more" href="#/">الرئيسية</a></div>' +
      '<div class="chips">' + chipsHtml(activeCat) + '</div>' +
      '<div class="menu-grid" aria-live="polite">' + (list.length ? list.map(dishCard).join("") : '<p class="empty">مفيش أصناف في القسم ده دلوقتي.</p>') + '</div>' +
      '<p class="note">الصور توضيحية للأصناف وليست صورًا فعلية من المطعم.</p>';
  }

  function renderOffers() {
    var head = '<div class="page-head"><h1>' + IC.gift + ' العروض</h1><p>الكوبونات والعروض والهدايا المتاحة لك</p></div>';
    if (!user) {
      return head +
        '<div class="gate">' +
          '<div class="gate-ico">' + IC.login + '</div>' +
          '<h2>سجّل دخولك لعرض عروضك</h2>' +
          '<p>العروض والكوبونات تظهر حسب حسابك</p>' +
          '<a class="btn btn-solid" href="#/login">تسجيل الدخول</a>' +
        '</div>';
    }
    var offs = offerItems();
    if (!offs.length) {
      return head +
        '<div class="gate">' +
          '<div class="gate-ico">' + IC.gift + '</div>' +
          '<h2>مفيش عروض متاحة دلوقتي</h2>' +
          '<p>أول ما المطعم ينزّل عرض جديد هيظهر هنا على حسابك.</p>' +
          '<a class="btn btn-ghost" href="#/menu">اتفرج على المنيو</a>' +
        '</div>';
    }
    return head + '<div class="menu-grid">' + offs.map(dishCard).join("") + '</div>';
  }

  function renderLogin() {
    if (user) {
      return '<div class="page-head"><h1>حسابك</h1><p>انت داخل برقم ' + esc(user.phone) + '</p></div>' +
        '<div class="gate"><div class="gate-ico">' + IC.login + '</div>' +
        '<h2>أهلاً بيك</h2><p>العروض والطلبات بتظهر على حسابك.</p>' +
        '<a class="btn btn-solid" href="#/offers">شوف عروضي</a>' +
        '<p style="margin-top:14px"><button class="linkish" type="button" data-act="logout">تسجيل خروج</button></p></div>';
    }
    return '<div class="page-head"><h1>تسجيل <span style="color:var(--accent)">الدخول</span></h1></div>' +
      '<form class="login-card" id="loginForm" novalidate>' +
        '<p class="lg-sub">تسجيل الدخول باستخدام رقم الهاتف</p>' +
        '<div class="phone-fld"><span class="flag"><svg viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#fff"/><rect width="24" height="5.33" fill="#ce1126"/><rect y="10.67" width="24" height="5.33" fill="#111"/><path d="M12 6.4l.9 1.9 2-.3-1.5 1.5.4 2-1.8-1-1.8 1 .4-2L9.1 8l2 .3z" fill="#c9a227"/></svg></span><input id="lgPhone" type="tel" inputmode="tel" maxlength="11" placeholder="010 01234567" autocomplete="tel" aria-label="رقم الموبايل"></div>' +
        '<label class="remember"><input type="checkbox" id="lgRemember" checked> تذكرني</label>' +
        '<button class="btn btn-solid" type="submit">تسجيل الدخول</button>' +
        '<p class="lg-fine">بالضغط فوق تسجيل الدخول، فإنك توافق على <a href="#/terms">شروط الخدمة</a> و<a href="#/terms">سياسة الخصوصية</a>.<br>الدخول محفوظ على الجهاز ده ومحتاجش رسالة تحقق.</p>' +
      '</form>';
  }

  function renderSearch() {
    var q = normName(query);
    var list = q ? MENU.items.filter(function (it) { return normName(it.n).indexOf(q) > -1; }) : [];
    return '<div class="sec-head" style="margin-top:6px"><h2>نتائج البحث</h2><a class="more" href="#/">رجوع</a></div>' +
      (q ? '<p class="sec-sub">' + list.length + ' نتيجة عن «' + esc(query) + '»</p>' : '<p class="sec-sub">اكتب اسم الصنف في خانة البحث فوق.</p>') +
      (list.length ? '<div class="menu-grid">' + list.map(dishCard).join("") + '</div>'
        : (q ? '<div class="gate"><h2>مفيش نتائج</h2><p>جرّب كلمة تانية، أو اتفرج على المنيو كله.</p><a class="btn btn-ghost" href="#/menu">المنيو</a></div>' : ''));
  }

  function renderAbout() {
    return '<div class="sec-head" style="margin-top:6px"><h2>عن بابا برجر</h2><a class="more" href="#/">الرئيسية</a></div>' +
      '<div class="prose">' +
        '<h2>بابا برجر — قنا</h2>' +
        '<p>بابا برجر مطعم برجر في قنا (60M). مكونات طازة يومياً وأطباق بتتحضر في لحظتها.</p>' +
        '<div class="facts">' +
          '<div class="fact"><b>60M</b><span>قسم قنا، قنا 83721</span></div>' +
          '<div class="fact"><b>من 12 الظهر إلى 3 الفجر</b><span>كل يوم</span></div>' +
      '<div class="fact"><b><bdi dir="ltr">010 50625036</bdi></b><span>للتوصيل والاستفسار</span></div>' +
        '</div>' +
        '<h3>التوصيل</h3>' +
        '<p>التوصيل لكل مناطق قنا — كلّم المطعم على 01050625036 واتفق معاه على مكانك.</p>' +
        '<h3>مكاننا</h3>' +
        '<div class="map-embed"><iframe src="https://maps.google.com/maps?q=' + REST.lat + ',' + REST.lon + '&amp;z=16&amp;hl=ar&amp;output=embed" title="خريطة موقع بابا برجر" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
      '</div>';
  }

  function renderTerms() {
    return '<div class="sec-head" style="margin-top:6px"><h2>الشروط والأحكام</h2><a class="more" href="#/">الرئيسية</a></div>' +
      '<div class="prose">' +
        '<h3>الطلبات</h3><p>الطلب بيتسجل عند الكاشير أول ما تبعت النموذج، والمطعم بيكلمك على الرقم اللي كتبته لو محتاج يعدّل حاجة.</p>' +
        '<h3>الأسعار</h3><p>الأسعار بالجنيه المصري وبتتأكد مع المطعم قبل التحضير. المطعم من حقه يعدّل السعر أو يوقف صنف، والسعر المعروض وقت الطلب هو المعتمد.</p>' +
        '<h3>التوصيل</h3><p>التوصيل ' + RATE + ' ج.م لكل كيلو بالمسافة المستقيمة من الفرع، وبيتأكد مع الكاشير حسب المكان. الطلب بيطلع بعد تأكيد المطعم على السعر والتوصيل.</p>' +
        '<h3>الصور</h3><p>صور الأصناف توضيحية، والصور الفعلية بتتحدّث من إدارة المطعم.</p>' +
        '<h3>الحساب</h3><p>تسجيل الدخول على الموقع بيحفظ رقم الموبايل على جهازك عشان تشوف عروضك، من غير رسالة تحقق.</p>' +
        '<h3>الخصوصية</h3><p>بنستخدم اسمك ورقمك ومكانك لتوصيل الطلب بس. مفيش بيانات بتتباع لأي جهة تانية.</p>' +
      '</div>';
  }

  function renderEn() {
    return '<div class="sec-head" style="margin-top:6px"><h2>English</h2><a class="more" href="#/">العربية</a></div>' +
      '<div class="prose" dir="ltr" style="text-align:left">' +
        '<h2>Papa Burger — Qena</h2>' +
        '<p>Burger restaurant in Qena (60M). Fresh ingredients daily, cooked to order. Call us for delivery and the current menu.</p>' +
        '<div class="facts">' +
          '<div class="fact"><b>60M</b><span>Qena, Egypt</span></div>' +
          '<div class="fact"><b>12:00 – 03:00</b><span>Every day</span></div>' +
          '<div class="fact"><b>010 34044969</b><span>Call or WhatsApp</span></div>' +
        '</div>' +
        '<h3>Menu</h3>' +
        '<p>Dish names are shown in Arabic exactly as printed on the restaurant menu. Prices are in Egyptian pounds.</p>' +
        '<p style="margin-top:12px"><a class="btn btn-solid" href="#/menu">Open the menu</a></p>' +
      '</div>';
  }

  /* ---------- router ---------- */
  function route() {
    var h = location.hash || "#/";
    var parts = h.replace(/^#\/?/, "").split("/");
    var page = parts[0] || "";
    var html;
    if (page === "menu") html = renderMenu();
    else if (page === "cat") html = renderMenu(decodeURIComponent(parts[1] || ""));
    else if (page === "offers") html = renderOffers();
    else if (page === "login") html = renderLogin();
    else if (page === "search") html = renderSearch();
    else if (page === "about") html = renderAbout();
    else if (page === "terms") html = renderTerms();
    else if (page === "en") html = renderEn();
    else html = renderHome();
    view.innerHTML = html;
    paintTabs(page);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    if (page === "login") {
      var f = document.getElementById("loginForm");
      if (f) f.addEventListener("submit", onLogin);
    }
    document.getElementById("year").textContent = String(new Date().getFullYear());
  }

  function paintTabs(page) {
    var map = { "": "home", menu: "home", cat: "home", search: "home", about: "home", terms: "home", en: "home", offers: "offers", login: "login" };
    var cur = map[page] || "home";
    Array.prototype.forEach.call(document.querySelectorAll(".tab[data-tab]"), function (el) {
      if (el.dataset.tab === cur) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    var tl = document.getElementById("tabLogin");
    if (tl) tl.textContent = user ? "حسابي" : "دخول";
    var lo = document.getElementById("drLogoutWrap");
    if (lo) lo.hidden = !user;
  }

  /* ---------- login ---------- */
  function onLogin(ev) {
    ev.preventDefault();
    var inp = document.getElementById("lgPhone");
    var raw = String(inp.value || "").replace(/[^\d]/g, "");
    if (!/^01[0125]\d{8}$/.test(raw)) {
      inp.focus();
      inp.style.borderColor = "#c0392b";
      toast("اكتب رقم موبايل مصري صحيح (11 رقم)");
      return;
    }
    var remember = document.getElementById("lgRemember");
    user = { phone: raw };
    try {
      if (!remember || remember.checked) localStorage.setItem("teta-user", JSON.stringify(user));
    } catch (e) {}
    paintTabs("login");
    location.hash = "#/offers";
  }

  function logout() {
    user = null;
    try { localStorage.removeItem("teta-user"); } catch (e) {}
    paintTabs(location.hash.replace(/^#\/?/, "").split("/")[0] || "");
    toast("تم تسجيل الخروج");
    if (location.hash.indexOf("offers") > -1 || location.hash.indexOf("login") > -1) route();
  }

  /* ---------- dish dialog ---------- */
  var dv = document.getElementById("dishView");
  var dvItem = null;
  function openDish(it) {
    if (!it || !dv) return;
    dvItem = it;
    document.getElementById("dvName").textContent = it.n;
    document.getElementById("dvCat").textContent = catLabel(it.c) || "";
    document.getElementById("dvPrice").textContent = money(it.p);
    var d = String(it.d || it.desc || "").trim();
    var dEl = document.getElementById("dvDesc");
    dEl.textContent = d;
    dEl.hidden = !d;
    var box = document.getElementById("dvPhoto");
    box.textContent = "";
    var src = photoOf(it);
    if (src) {
      var im = document.createElement("img");
      im.src = src; im.alt = it.n; im.decoding = "async";
      box.appendChild(im);
    }
    if (it.img && !src) {
      call("pubPhoto", { id: it.id, ref: it.img }).then(function (r) {
        if (r && r.data) { PHOTOS[it.id + ":" + it.img] = r.data; if (dvItem === it) openDish(it); }
      }).catch(function () {});
    }
    if (dv.showModal) { if (!dv.open) dv.showModal(); }
  }
  var dvAdd = document.getElementById("dvAdd");
  if (dvAdd) dvAdd.addEventListener("click", function () {
    if (dvItem) addToCart(dvItem);
    if (dv.close) dv.close();
  });

  /* ---------- cart ---------- */
  var KEY = "teta-cart-v2";
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function keyOf(it) { return it.id || ("n:" + it.n); }
  function cartRows() {
    return Object.keys(cart).map(function (k) { return cart[k]; }).filter(function (r) { return r.q > 0; });
  }
  function cartCount() { return cartRows().reduce(function (s, r) { return s + r.q; }, 0); }
  function cartTotal() { return cartRows().reduce(function (s, r) { return s + r.q * r.p; }, 0); }

  function addToCart(it) {
    var k = keyOf(it);
    cart[k] = cart[k] || { id: it.id || "", n: it.n, p: it.p, q: 0 };
    cart[k].q += 1;
    save(); paintCart();
    openCart();
  }

  function paintCart() {
    var box = document.getElementById("cartItems");
    var rows = cartRows();
    box.textContent = "";
    if (!rows.length) {
      var p = document.createElement("p");
      p.className = "empty";
      p.textContent = "السلة فاضية. اختار من المنيو.";
      box.appendChild(p);
    } else {
      rows.forEach(function (r) {
        var d = document.createElement("div");
        d.className = "ci";
        d.innerHTML = '<span class="ci-name"></span><span class="ci-q"><button type="button" data-act="q-" aria-label="قلل">−</button><b></b><button type="button" data-act="q+" aria-label="زود">+</button></span>';
        d.querySelector(".ci-name").textContent = r.n + " · " + r.p + " ج.م";
        d.querySelector("b").textContent = r.q;
        var k = Object.keys(cart).filter(function (x) { return cart[x] === r; })[0];
        d.querySelector('[data-act="q+"]').addEventListener("click", function () { r.q += 1; save(); paintCart(); });
        d.querySelector('[data-act="q-"]').addEventListener("click", function () { r.q -= 1; if (r.q <= 0) delete cart[k]; save(); paintCart(); });
        box.appendChild(d);
      });
    }
    document.getElementById("cartTotal").textContent = money(cartTotal());
    document.getElementById("cartCount").textContent = String(cartCount());
    refreshSend();
  }

  /* ---------- drawers ---------- */
  var scrim = document.getElementById("scrim");
  var menuDrawer = document.getElementById("menuDrawer");
  var cartDrawer = document.getElementById("cartDrawer");
  var locDrawer = document.getElementById("locDrawer");

  function openPanel(el) {
    el.classList.add("open");
    el.removeAttribute("inert");
    el.setAttribute("aria-hidden", "false");
    scrim.hidden = false;
    document.body.style.overflow = "hidden";
    var x = el.querySelector(".x");
    if (x) setTimeout(function () { x.focus(); }, 60);
  }
  function closePanels() {
    [menuDrawer, cartDrawer, locDrawer].forEach(function (el) {
      if (!el) return;
      el.classList.remove("open");
      el.setAttribute("inert", "");
      el.setAttribute("aria-hidden", "true");
    });
    scrim.hidden = true;
    document.body.style.overflow = "";
  }
  function openCart() { paintCart(); openPanel(cartDrawer); }
  function openMenuDrawer() { openPanel(menuDrawer); }
  function openLoc() { paintBranches(); openPanel(locDrawer); }

  function paintBranches() {
    var box = document.getElementById("branchList");
    if (!box) return;
    box.innerHTML = BRANCHES.map(function (b) {
      var on = branch && branch.id === b.id;
      return '<button type="button" class="dr-row" data-act="pick-branch" data-id="' + esc(b.id) + '" style="' + (on ? "border-color:var(--accent)" : "") + '">' +
        '<span class="dr-ico" style="color:var(--accent)">' + IC.pin + '</span><span class="dr-txt"><b style="display:block;font-size:13.5px">' + esc(b.name) + '</b><small style="color:var(--ink2);font-size:11px;display:block">' + esc(b.addr) + '</small><small style="color:var(--ink2);font-size:11px;display:block">' + esc(b.hours) + '</small></span>' +
        '<span class="dr-chev">' + (on ? "✓" : "‹") + '</span></button>';
    }).join("");
  }
  function pickBranch(id) {
    branch = BRANCHES.filter(function (b) { return b.id === id; })[0] || null;
    try { localStorage.setItem("teta-branch", JSON.stringify(branch)); } catch (e) {}
    document.getElementById("locName").textContent = branch ? branch.name : "اختر الموقع...";
    paintBranches();
    closePanels();
    toast("تم اختيار الفرع: " + (branch ? branch.name : ""));
  }

  /* ---------- checkout ---------- */
  var sendBtn = document.getElementById("waSend");
  var nameIn = document.getElementById("coName");
  var phoneIn = document.getElementById("coPhone");
  var addrIn = document.getElementById("coAddr");
  var hint = document.getElementById("coHint");
  var pin = null;

  function phoneOk(v) { return /^[0-9+\s-]{5,20}$/.test(String(v || "").trim()); }
  function refreshSend() {
    if (!sendBtn) return;
    var ok = cartRows().length > 0 && phoneOk(phoneIn.value);
    sendBtn.disabled = !ok;
    if (hint) {
      hint.textContent = !cartRows().length ? "اختار صنف الأول." :
        !phoneOk(phoneIn.value) ? "اكتب رقم تليفون صحيح عشان المطعم يتواصل معاك." : "";
    }
  }
  if (phoneIn) phoneIn.addEventListener("input", refreshSend);

  function uid() {
    var a = new Uint8Array(9); crypto.getRandomValues(a);
    return "w-" + Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function idForName(n) {
    var hit = MENU.items.filter(function (it) { return it.id && it.n === n; })[0];
    return hit ? hit.id : "";
  }

  if (sendBtn) sendBtn.addEventListener("click", function () {
    var rows = cartRows();
    if (!rows.length || !phoneOk(phoneIn.value)) { refreshSend(); return; }
    var name = String(nameIn.value || "").trim().slice(0, 60);
    var phone = String(phoneIn.value || "").trim();
    var landmark = String(addrIn.value || "").trim().slice(0, 200);
    var address = landmark;
    if (pin) {
      var link = "https://maps.google.com/?q=" + pin.lat.toFixed(6) + "," + pin.lon.toFixed(6);
      address = landmark ? landmark + " · " + link : link;
    }
    var lines = rows.map(function (r) { return { id: r.id || idForName(r.n), q: r.q }; })
                    .filter(function (l) { return l.id; });
    if (!lines.length) {
      hint.textContent = "الصنف مش متاح دلوقتي. حدّث الصفحة وجرّب تاني.";
      return;
    }
    sendBtn.disabled = true;
    hint.textContent = "بنسجل طلبك...";
    call("webOrder", { uid: uid(), lines: lines, name: name, phone: phone, address: address, note: "طلب من الموقع" })
      .then(function (d) {
        var no = d && d.order && d.order.no;
        cart = {}; save(); paintCart();
        hint.textContent = "";
        var ok = document.getElementById("orderOk");
        document.getElementById("orderNo").textContent = no ? "#" + no : "";
        ok.hidden = false;
        var body = document.getElementById("cartBody");
        body.scrollTop = body.scrollHeight;
      })
      .catch(function () {
        sendBtn.disabled = false;
        refreshSend();
        hint.textContent = "مش قادرين نسجل طلبك دلوقتي. جرّب تاني بعد شوية.";
      });
  });

  var okClose = document.getElementById("orderOkClose");
  if (okClose) okClose.addEventListener("click", function () {
    document.getElementById("orderOk").hidden = true;
    closePanels();
    nameIn.value = ""; phoneIn.value = ""; addrIn.value = "";
    pin = null;
    document.getElementById("pinState").textContent = "لسه محددتش موقع";
    refreshSend();
  });

  /* ---------- pin map ---------- */
  var pinMap = null, pinMarker = null, pinChoice = null, pinIcon = null;
  function setPin(lat, lon) {
    pinChoice = { lat: lat, lon: lon };
    document.getElementById("pinUse").disabled = false;
    if (!pinMap) return;
    if (!pinIcon && window.L) pinIcon = window.L.divIcon({ className: "pin-dot", html: "", iconSize: [18, 18] });
    if (pinMarker) pinMarker.setLatLng([lat, lon]);
    else {
      pinMarker = window.L.marker([lat, lon], { icon: pinIcon, draggable: true }).addTo(pinMap);
      pinMarker.on("dragend", function () {
        var p = pinMarker.getLatLng();
        pinChoice = { lat: p.lat, lon: p.lng };
      });
    }
  }
  function openPin() {
    var dlg = document.getElementById("pinView");
    if (!dlg) return;
    if (!pinMap && window.L) {
      pinMap = window.L.map("pinMap", { center: [REST.lat, REST.lon], zoom: 15 });
      window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(pinMap);
      pinMap.on("click", function (e) { setPin(e.latlng.lat, e.latlng.lng); });
      if (pin) setPin(pin.lat, pin.lon);
    }
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); }
    setTimeout(function () { if (pinMap) pinMap.invalidateSize(); }, 150);
  }
  document.getElementById("pinBtn").addEventListener("click", openPin);
  document.getElementById("pinHere").addEventListener("click", function () {
    var b = this;
    if (!navigator.geolocation) { toast("جهازك مش بيدعم تحديد الموقع"); return; }
    b.disabled = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      b.disabled = false;
      setPin(pos.coords.latitude, pos.coords.longitude);
      if (pinMap) pinMap.setView([pos.coords.latitude, pos.coords.longitude], 17);
    }, function () { b.disabled = false; toast("مش قادرين ناخد موقعك. دوس على الخريطة."); }, { enableHighAccuracy: true, timeout: 8000 });
  });
  document.getElementById("pinUse").addEventListener("click", function () {
    if (!pinChoice) return;
    pin = pinChoice;
    document.getElementById("pinState").textContent = "تم تحديد الموقع ✓ (" + pin.lat.toFixed(5) + ", " + pin.lon.toFixed(5) + ")";
    document.getElementById("pinView").close();
    refreshSend();
  });

  /* ---------- global click delegation ---------- */
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]");
    if (!el) return;
    var act = el.dataset.act;
    if (act === "add") {
      ev.preventDefault(); ev.stopPropagation();
      var it = findItem(el.dataset.n);
      if (it) addToCart(it);
      return;
    }
    if (act === "item") {
      var it2 = findItem(el.dataset.n);
      if (it2) openDish(it2);
      return;
    }
    if (act === "chip") {
      activeCat = el.dataset.cat;
      view.innerHTML = renderMenu(activeCat);
      return;
    }
    if (act === "open-menu") { openMenuDrawer(); return; }
    if (act === "close-menu" || act === "close-cart" || act === "close-loc") { closePanels(); return; }
    if (act === "open-loc") { closePanels(); openLoc(); return; }
    if (act === "pick-branch") { pickBranch(el.dataset.id); return; }
    if (act === "logout") { logout(); return; }
    if (act === "close-dish") { document.getElementById("dishView").close(); return; }
    if (act === "close-pin") { document.getElementById("pinView").close(); return; }
    if (act === "lang") { closePanels(); location.hash = "#/en"; return; }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closePanels();
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.dataset && ev.target.dataset.act === "item") {
      ev.preventDefault();
      var it = findItem(ev.target.dataset.n);
      if (it) openDish(it);
    }
  });

  document.getElementById("tabCart").addEventListener("click", openCart);
  document.getElementById("locBtn").addEventListener("click", openLoc);
  scrim.addEventListener("click", closePanels);

  /* ---------- search ---------- */
  var qIn = document.getElementById("q");
  var qClear = document.getElementById("qClear");
  var qTimer = null;
  qIn.addEventListener("input", function () {
    query = qIn.value;
    qClear.hidden = !query;
    clearTimeout(qTimer);
    qTimer = setTimeout(function () {
      if (String(query).trim()) { if (location.hash.indexOf("#/search") !== 0) location.hash = "#/search"; else route(); }
      else if (location.hash.indexOf("#/search") === 0) location.hash = "#/";
    }, 200);
  });
  qClear.addEventListener("click", function () {
    qIn.value = ""; query = ""; qClear.hidden = true;
    if (location.hash.indexOf("#/search") === 0) location.hash = "#/";
    qIn.focus();
  });
  document.getElementById("searchForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    query = qIn.value;
    if (String(query).trim()) location.hash = "#/search";
    else location.hash = "#/";
  });

  /* ---------- PWA ---------- */
  var installEvt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvt = e;
  });
  var installBtn = document.getElementById("installBtn");
  if (installBtn) installBtn.addEventListener("click", function () {
    if (installEvt) {
      installEvt.prompt();
      installEvt.userChoice.then(function () { installEvt = null; });
    } else {
      toast("من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»");
    }
  });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  /* ---------- WhatsApp menu link ---------- */
  var wa = document.getElementById("waMenu");
  if (wa) wa.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent("عايز منيو بابا برجر");

  /* ---------- boot ---------- */
  function syncTopbarHeight() {
    if (topbar) document.documentElement.style.setProperty("--tb-h", topbar.offsetHeight + "px");
  }
  syncTopbarHeight();
  window.addEventListener("resize", syncTopbarHeight);
  document.getElementById("locName").textContent = branch ? branch.name : "اختر الموقع...";
  paintCart();
  window.addEventListener("hashchange", route);
  route();

  /* live menu from the restaurant's backend, cached first paint above */
  if (!API) return;
  call("pubMenu").then(function (d) {
    var m = d && d.menu;
    if (!m || !m.items || !m.items.length) return;
    MENU = { cats: m.cats || [], items: m.items || [] };
    writeCache(MENU);
    sortCats();
    var page = (location.hash.replace(/^#\/?/, "").split("/")[0] || "");
    if (page === "") route();
    else if (page === "menu" || page === "cat") view.innerHTML = renderMenu(activeCat);
  }).catch(function () {});
})();
