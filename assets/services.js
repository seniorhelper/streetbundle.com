/* Copy-checklist buttons on /services/ pages */
(function () {
  "use strict";
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.className = "sr";
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-copy]") : null;
    if (!b) return;
    var list = document.getElementById(b.getAttribute("data-copy"));
    if (!list) return;
    var lines = [b.getAttribute("data-head") || "Scope"];
    Array.prototype.forEach.call(list.querySelectorAll("li"), function (li) { lines.push("[ ] " + li.textContent.trim()); });
    var text = lines.join("\n");
    var msg = b.parentNode.querySelector(".svc-copied");
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(function () { return fallback(text); }) : fallback(text);
    p.then(function () { if (msg) msg.textContent = "Copied. Paste it into your bundle notes or group chat."; },
           function () { if (msg) msg.textContent = "Copy didn't work here. Select the list and copy it by hand."; });
  });
})();
