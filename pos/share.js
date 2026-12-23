/* Customer location helper: reads this phone's position and shows it as text. Nothing is sent or stored. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  $("go").addEventListener("click", function () {
    var msg = $("msg"); msg.className = "note";
    if (!navigator.geolocation) { msg.className = "err"; msg.textContent = "المتصفح ده مش بيدعم تحديد الموقع. اكتب للمطعم عنوانك."; return; }
    msg.textContent = "بنحدد موقعك..."; $("go").disabled = true;
    navigator.geolocation.getCurrentPosition(function (p) {
      $("go").disabled = false;
      var t = p.coords.latitude.toFixed(6) + "," + p.coords.longitude.toFixed(6);
      $("coords").value = t; $("res").hidden = false; msg.className = "okc";
      msg.textContent = "تم. الدقة حوالي " + Math.round(p.coords.accuracy || 0) + " متر.";
    }, function (e) {
      $("go").disabled = false; msg.className = "err";
      msg.textContent = e.code === 1 ? "الإذن مرفوض. فعّل الموقع للمتصفح وجرب تاني، أو ابعت للمطعم لينك موقعك من خرائط جوجل." : "مقدرناش نحدد موقعك. جرب تاني أو ابعت لينك من خرائط جوجل.";
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });
  $("copy").addEventListener("click", function () {
    var t = $("coords").value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { $("msg").textContent = "اتنسخ. ابعته للمطعم."; }, function () { $("coords").select(); $("msg").textContent = "حدد النص وانسخه يدوي."; });
  });
})();
