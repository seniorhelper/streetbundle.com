/* "Add to your phone": installs this site as an app. No tracking, no pop-ups, nothing cached. */
(function () {
  "use strict";
  var nav = window.navigator;
  function standalone() { return nav.standalone === true || (window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches)); }
  var es = /^es/i.test(document.documentElement.lang || "");
  var ua = nav.userAgent || "";
  var ios = /iPhone|iPad|iPod/i.test(ua) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
  var phone = ios || /Android/i.test(ua);
  var T = es ? {
    btn: "Añadir a tu teléfono", head: "Añádelo a tu pantalla de inicio", close: "Cerrar",
    ios: ["Toca el botón Compartir de tu navegador.", "Elige \"Añadir a pantalla de inicio\".", "Toca \"Añadir\". Se abre como una app."],
    other: ["Abre el menú de tu navegador (⋮).", "Elige \"Instalar app\" o \"Añadir a pantalla de inicio\".", "Confirma. Se abre como una app."]
  } : {
    btn: "Add to your phone", head: "Put this on your home screen", close: "Close",
    ios: ["Tap the Share button in your browser.", "Choose \"Add to Home Screen\".", "Tap \"Add\". It opens like an app."],
    other: ["Open your browser menu (⋮).", "Choose \"Install app\" or \"Add to Home screen\".", "Confirm. It opens like an app."]
  };
  var prompt = null, btn = null;

  function css(el, rules) { for (var k in rules) { el.style.setProperty(k, rules[k]); } return el; }
  function make(tag, text) { var e = document.createElement(tag); if (text) { e.textContent = text; } return e; }

  function steps() {
    if (typeof HTMLDialogElement !== "function") { window.alert(T.head + "\n\n" + (ios ? T.ios : T.other).map(function (s, i) { return (i + 1) + ". " + s; }).join("\n")); return; }
    var d = css(make("dialog"), { "max-width": "340px", "width": "calc(100% - 32px)", "box-sizing": "border-box", "border": "0", "border-radius": "12px", "padding": "22px", "margin": "auto", "background": "#ffffff", "color": "#1f2937", "font": "16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif", "text-align": "left", "box-shadow": "0 12px 40px rgba(0,0,0,.35)" });
    var h = css(make("h2", T.head), { "font": "700 19px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif", "margin": "0 0 10px", "color": "#111827" });
    h.id = "a2p-title"; d.setAttribute("aria-labelledby", h.id);
    var ol = css(make("ol"), { "margin": "0 0 16px", "padding": "0 0 0 22px", "list-style": "decimal", "color": "#1f2937" });
    (ios ? T.ios : T.other).forEach(function (s) { ol.appendChild(css(make("li", s), { "margin": "0 0 6px", "color": "#1f2937" })); });
    var x = css(make("button", T.close), { "font": "600 16px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif", "min-height": "44px", "width": "100%", "border": "0", "border-radius": "8px", "background": "#1f2937", "color": "#ffffff", "cursor": "pointer" });
    x.type = "button"; x.addEventListener("click", function () { d.close(); });
    d.addEventListener("close", function () { d.remove(); if (btn) { btn.focus(); } });
    d.appendChild(h); d.appendChild(ol); d.appendChild(x); document.body.appendChild(d); d.showModal();
  }

  /* The strip sits at the end of the footer, above the "Need a website?" line where a page has one. */
  function strip() {
    var s = document.querySelector(".site-util"), feet = document.querySelectorAll("footer"), foot = feet[feet.length - 1];
    if (!s) {
      if (!foot || !phone && !prompt) { return null; }
      s = make("div"); s.className = "site-util"; foot.appendChild(s);
    }
    css(s, { "text-align": "center", "padding": "12px 16px", "font-size": "14px", "line-height": "1.6", "flex-basis": "100%", "width": "100%", "box-sizing": "border-box", "grid-column": "1 / -1", "clear": "both" });
    Array.prototype.forEach.call(s.querySelectorAll("a"), function (a) { a.style.setProperty("color", "inherit", "important"); css(a, { "text-decoration": "underline", "display": "inline-block", "padding": "8px 6px" }); });
    var heart = null, len = function (e) { return e.textContent.replace(/\s+/g, " ").trim().length; };
    Array.prototype.forEach.call(document.querySelectorAll("a"), function (a) { if (/Need a website|Necesita un sitio/i.test((a.parentElement || a).textContent) && len(a.parentElement || a) < 90) { heart = a; } });
    if (heart && !s.contains(heart) && foot && foot.contains(heart)) {
      var n = heart;
      while (n.parentElement && n.parentElement !== document.body && n.parentElement !== foot && !n.parentElement.contains(s) && len(n.parentElement) < 90) { n = n.parentElement; }
      while (n.parentElement && n.parentElement !== document.body && n.parentElement !== foot) {
        var g = getComputedStyle(n.parentElement);
        if (/flex/.test(g.display) && g.flexWrap === "nowrap" && /row/.test(g.flexDirection) || /inline/.test(g.display) || n.parentElement.tagName === "P") { n = n.parentElement; } else { break; }
      }
      if (n.contains(s)) { return s; }
      n.parentElement.insertBefore(s, n);
    }
    return s;
  }
  /* Keep the small print readable on any background. */
  function rgb(s) { var m = /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)(?:[,/ ]+([\d.]+))?/.exec(s || ""); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }
  function lum(c) { return [0, 1, 2].reduce(function (t, i) { var v = c[i] / 255; v = v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); return t + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function readable(el) {
    var n = el, bg = null;
    while (n && !bg) {
      var g = getComputedStyle(n), c = rgb(g.backgroundColor), i = rgb(g.backgroundImage);
      if (c && c[3] > 0.6) { bg = c; } else if (i && i[3] > 0.6) { bg = i; } else if (/url\(/.test(g.backgroundImage)) { return; }
      n = n.parentElement;
    }
    bg = bg || [255, 255, 255];
    var f = rgb(getComputedStyle(el).color); if (!f) { return; }
    var a = lum(bg), b = lum(f), r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (r < 4.6 || f[3] < 0.8) { el.style.setProperty("color", a > 0.4 ? "#1f2937" : "#ffffff", "important"); }
  }
  function fixText() { Array.prototype.forEach.call(document.querySelectorAll(".site-util, .form-legal"), readable); }

  function place() { if (document.querySelector(".site-util")) { strip(); } fixText(); }

  function show() {
    if (btn || standalone() || window.top !== window.self) { return; }
    var s = strip(); if (!s) { return; }
    btn = css(make("button", T.btn), { "display": "inline-block", "min-height": "44px", "margin": "6px", "padding": "10px 18px", "border": "2px solid #1f2937", "border-radius": "8px", "background": "#ffffff", "color": "#1f2937", "font": "600 15px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif", "text-transform": "none", "letter-spacing": "normal", "width": "auto", "cursor": "pointer" });
    btn.type = "button";
    btn.addEventListener("click", function () {
      if (!prompt) { steps(); return; }
      var p = prompt; prompt = null; p.prompt();
      if (p.userChoice) { p.userChoice.then(function (c) { if (c && c.outcome === "accepted") { btn.hidden = true; btn.style.display = "none"; } }); }
    });
    s.appendChild(btn); fixText();
  }

  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); prompt = e; if (document.readyState !== "loading") { show(); } else { document.addEventListener("DOMContentLoaded", show); } });
  window.addEventListener("appinstalled", function () { if (btn) { btn.style.display = "none"; } });
  if (document.readyState !== "loading") { place(); } else { document.addEventListener("DOMContentLoaded", place); }
  if (standalone() || window.top !== window.self) { return; }
  if (phone) { if (document.readyState !== "loading") { show(); } else { document.addEventListener("DOMContentLoaded", show); } }
})();
