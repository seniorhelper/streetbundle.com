/* StreetBundle guides: copy buttons, readiness checklist, print sheet, per-home quote comparison.
   Everything runs in the page. Nothing is sent or stored. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* copy-ready templates */
  function selectText(el) {
    var range = document.createRange(); range.selectNodeContents(el);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
  }
  $$("[data-copy]").forEach(function (btn) {
    var src = document.getElementById(btn.getAttribute("data-copy"));
    var msg = btn.parentNode.querySelector(".copy-msg");
    if (!src) { return; }
    src.setAttribute("tabindex", "0");
    function fallback() {
      selectText(src);
      if (msg) { msg.className = "copy-msg warn"; msg.textContent = "Text selected. Press Ctrl+C (Cmd+C on Mac), or long-press to copy."; }
    }
    btn.addEventListener("click", function () {
      var text = src.innerText.replace(/\u00a0/g, " ").trim();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          if (msg) { msg.className = "copy-msg"; msg.textContent = "Copied. Fill in the [brackets] before sending."; }
        }, fallback);
      } else { fallback(); }
    });
  });

  /* street readiness checklist (state lives only in the page) */
  var ready = $("#ready"), out = $("#ready-out");
  if (ready && out) {
    var boxes = $$("input[type=checkbox]", ready);
    var paint = function () {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      var next = boxes.filter(function (b) { return !b.checked; })[0];
      out.textContent = "";
      if (!next) {
        out.className = "ready-out done";
        out.appendChild(document.createTextNode("All " + boxes.length + " done. Your street is ready to ask for a group quote. Next: "));
        var a = document.createElement("a"); a.href = "/guides/ask-contractor-for-group-rate/"; a.textContent = "how to ask a contractor for a group rate";
        out.appendChild(a); out.appendChild(document.createTextNode("."));
      } else {
        out.className = "ready-out";
        out.textContent = done + " of " + boxes.length + " done. Next up: " + next.getAttribute("data-hint");
      }
    };
    boxes.forEach(function (b) { b.checked = false; b.addEventListener("change", paint); });
    paint();
  }

  /* print only the sign-up sheet */
  var pbtn = $("#print-sheet");
  if (pbtn) {
    var root = document.documentElement;
    pbtn.addEventListener("click", function () { root.classList.add("print-sheet"); window.print(); });
    window.addEventListener("afterprint", function () { root.classList.remove("print-sheet"); });
  }

  /* per-home quote comparison: arithmetic on the visitor's own numbers */
  var cmp = $("#cmp"), cout = $("#cmp-out");
  if (cmp && cout) {
    var val = function (id) { var e = document.getElementById(id); var n = parseFloat(e && e.value); return isFinite(n) && n >= 0 ? n : null; };
    var fmt = function (n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var perHome = function (k) {
      var price = val(k + "-price"), homes = val(k + "-homes");
      if (price === null || homes === null || homes < 1) { return null; }
      homes = Math.floor(homes);
      return price + (val(k + "-fee") || 0) / homes + (val(k + "-extra") || 0);
    };
    var line = function (text, cls) { var p = document.createElement("span"); if (cls) { p.className = cls; } p.textContent = text; cout.appendChild(p); };
    var calc = function () {
      var a = perHome("a"), b = perHome("b"), solo = val("solo");
      cout.textContent = "";
      if (a === null && b === null) { line("Enter a price per home and the number of homes for at least one quote."); return; }
      if (a !== null) { line("Quote A: " + fmt(a) + " per home", "big"); }
      if (b !== null) { line("Quote B: " + fmt(b) + " per home", "big"); }
      if (a !== null && b !== null) {
        var d = Math.abs(a - b);
        line(d < 0.005 ? "Same per-home cost. Compare scope, warranty and the headcount clause." : (a < b ? "Quote A" : "Quote B") + " is " + fmt(d) + " less per home. Check that both cover the same scope.");
      }
      if (solo !== null && solo > 0) {
        [["A", a], ["B", b]].forEach(function (q) {
          if (q[1] === null) { return; }
          var diff = solo - q[1];
          line("Quote " + q[0] + " vs your solo quote: " + (diff >= 0 ? fmt(diff) + " less" : fmt(-diff) + " more") + " per home.");
        });
      }
    };
    cmp.addEventListener("input", calc);
    calc();
  }
})();
