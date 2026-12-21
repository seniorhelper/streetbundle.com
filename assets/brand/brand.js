/* StreetBundle brand kit: click-to-copy for hex values and boilerplate. */
(function () {
  "use strict";
  var status = document.getElementById("bk-status");

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "sr";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return fallbackCopy(text);
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest(".bk-copy") : null;
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    var from = btn.getAttribute("data-copy-from");
    if (!text && from) {
      var el = document.getElementById(from);
      text = el ? el.textContent.trim() : "";
    }
    if (!text) return;
    var label = btn.getAttribute("data-label") || btn.textContent;
    btn.setAttribute("data-label", label);
    copy(text).then(function () {
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      if (status) status.textContent = "Copied " + (from ? "boilerplate" : text) + " to clipboard.";
    }, function () {
      btn.textContent = "Press Ctrl+C";
      if (status) status.textContent = "Copy was blocked by the browser.";
    }).then(function () {
      setTimeout(function () { btn.textContent = label; btn.classList.remove("is-copied"); }, 1600);
    });
  });
})();
