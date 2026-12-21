/* StreetBundle forms -> Lead Net (own lead server). v2.1, 2026-12-21.
   Spam defense: two honeypots, js_check token, real-interaction check, 3 s minimum,
   spam-word and link filter (asks the person to edit, never drops a request silently), field validation
   that moves focus to the field at fault, required consent box, consent confirm dialog.
   The endpoint is assembled at submit time and never appears in markup. No email address in this file.
   Contract: <form data-lead data-kind="home|pro|contact" data-form-name="..."> with fields name, phone, email,
   zip, service, message, homes, company, license_no, service_zips (any subset), a consent checkbox + label
   .consent-text, .hp honeypots (_honey, website_url), hidden js_check, button[type=submit][data-label],
   .form-msg, and a sibling .form-done box. Dialog classes .agree-* live in site.css. */
(function () {
  "use strict";
  var TERMS_VERSION = "2026-12-21";
  var CALL = "1-800-481-8638";
  function endpoint() { return ["https://clients", ".eyetoad.com", "/lead/", "send.php"].join(""); }
  var SPAM = ["viagra", "casino", "payday", "backlink", "link building", "guest post", "seo service", "crypto", "bitcoin", "free money", "telegram", "whatsapp group", "click here"];
  function spammy(t) {
    t = String(t || "").toLowerCase();
    for (var i = 0; i < SPAM.length; i++) { if (t.indexOf(SPAM[i]) > -1) { return true; } }
    if (/[\u0400-\u04FF\u4E00-\u9FFF\u0600-\u06FF]/.test(t)) { return true; }
    return (t.match(/https?:\/\/|www\./g) || []).length > 0;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } return e; }

  function lines(kind) {
    var stop = "Reply STOP to any text to opt out, or call " + CALL + " to opt out or have your details deleted.";
    if (kind === "pro") {
      return [
        "A real person at StreetBundle reviews your application.",
        "StreetBundle may call, text or email you about your application and bundles in your area, including by automated means.",
        "Agreeing is not a condition of any purchase. There is no fee to apply.",
        stop
      ];
    }
    if (kind === "contact") {
      return [
        "A real person at StreetBundle reads your message.",
        "StreetBundle may call, text or email you to answer it, including by automated means.",
        "Agreeing is not a condition of any purchase.",
        stop
      ];
    }
    return [
      "A real person at StreetBundle reviews your request.",
      "StreetBundle may call, text or email you about this bundle, including by automated means.",
      "Agreeing is not a condition of any purchase. You never have to hire anyone.",
      stop
    ];
  }

  function confirmTerms(kind) {
    return new Promise(function (resolve) {
      var ls = lines(kind);
      if (typeof HTMLDialogElement !== "function") {
        resolve(window.confirm("Before we send it:\n\n- " + ls.join("\n- ") + "\n\nAgree to the Terms and send?"));
        return;
      }
      var d = el("dialog", "agree-dlg");
      d.setAttribute("aria-labelledby", "agree-h");
      var h = el("h2", "", kind === "pro" ? "Before we send your application" : kind === "contact" ? "Before we send your message" : "Before we send your request"); h.id = "agree-h"; d.appendChild(h);
      var ul = el("ul"); ls.forEach(function (l) { ul.appendChild(el("li", "", l)); }); d.appendChild(ul);
      var p = el("p"); p.appendChild(document.createTextNode("Full details: "));
      var a1 = el("a", "", "Terms"); a1.href = kind === "pro" ? "/pro-terms/" : "/terms/"; a1.target = "_blank"; a1.rel = "noopener";
      var a2 = el("a", "", "Privacy Policy"); a2.href = "/privacy/"; a2.target = "_blank"; a2.rel = "noopener";
      p.appendChild(a1); p.appendChild(document.createTextNode(" and ")); p.appendChild(a2); p.appendChild(document.createTextNode("."));
      d.appendChild(p);
      var row = el("div", "agree-actions");
      var yes = el("button", "agree-yes", "I agree, send it"); yes.type = "button";
      var no = el("button", "agree-no", "Go back"); no.type = "button";
      row.appendChild(yes); row.appendChild(no); d.appendChild(row);
      document.body.appendChild(d);
      function done(v) { d.close(); d.remove(); resolve(v); }
      yes.addEventListener("click", function () { done(true); });
      no.addEventListener("click", function () { done(false); });
      d.addEventListener("cancel", function (e) { e.preventDefault(); done(false); });
      d.showModal(); yes.focus();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("form[data-lead]"), function (form) {
    var started = Date.now(), human = false, busy = false;
    var kind = form.getAttribute("data-kind") || "home";
    var fname = form.getAttribute("data-form-name") || kind;
    var jc = form.querySelector("input[name=js_check]"); if (jc) { jc.value = "human-js-ok"; }
    ["pointerdown", "keydown", "touchstart", "input", "change", "click"].forEach(function (ev) { form.addEventListener(ev, function () { human = true; }, { passive: true }); });
    form.addEventListener("input", function (e) { if (e.target && e.target.removeAttribute) { e.target.removeAttribute("aria-invalid"); } });
    var msg = form.querySelector(".form-msg");
    var btn = form.querySelector("button[type=submit]");
    function say(text, bad, field) {
      msg.textContent = text; msg.className = bad ? "form-msg bad" : "form-msg";
      var f = field && form.elements[field];
      if (f && f.focus) { f.setAttribute("aria-invalid", "true"); f.focus(); } else { msg.focus(); }
    }
    function g(n) { var f = form.elements[n]; return f && typeof f.value === "string" ? f.value.trim() : ""; }
    function has(n) { return !!form.elements[n]; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) { return; }
      if (g("_honey") || g("website_url")) { form.reset(); say("Thanks. We got your request."); return; }
      if (!human || Date.now() - started < 3000) { say("Please take a moment to check your details, then send again.", true); return; }
      var digits = g("phone").replace(/\D+/g, "");
      if (digits.length === 11 && digits.charAt(0) === "1") { digits = digits.slice(1); }
      var phoneOk = /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) && !/^(\d)\1{9}$/.test(digits);
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g("email"));
      if (!g("name") || g("name").length < 2) { say("Please add your name.", true, "name"); return; }
      if (kind === "contact") {
        if (!g("phone") && !g("email")) { say("Please add a phone number or an email so we can answer you.", true, "phone"); return; }
        if (g("phone") && !phoneOk) { say("Please enter a 10-digit phone number, area code first, or leave it blank and use email.", true, "phone"); return; }
      } else if (!phoneOk) { say("Please enter a 10-digit phone number, area code first.", true, "phone"); return; }
      if (g("email") && !emailOk) { say("That email doesn't look right. Fix it or leave it blank.", true, "email"); return; }
      if (has("zip") && (kind === "home" || g("zip")) && !/^\d{5}$/.test(g("zip"))) { say("Please enter a 5-digit ZIP code.", true, "zip"); return; }
      if (g("service_zips") && !/^\s*\d{5}(\s*[, ]\s*\d{5})*\s*$/.test(g("service_zips"))) { say("List 5-digit service ZIPs, separated by commas.", true, "service_zips"); return; }
      if (kind === "pro" && has("service_zips") && !g("service_zips")) { say("Please list the ZIP codes you serve.", true, "service_zips"); return; }
      if (kind === "pro" && has("service") && !g("service")) { say("Please tell us the services you offer.", true, "service"); return; }
      if (g("homes") && !/^\d{1,5}$/.test(g("homes"))) { say("Number of homes should be digits only, like 6. Or leave it blank.", true, "homes"); return; }
      if (kind === "contact" && has("message") && !g("message")) { say("Please add a short message.", true, "message"); return; }
      var flagged = ["name", "company", "message"].filter(function (n) { return spammy(g(n)); })[0] || "";
      if (flagged) { say("Please take web links and promotional wording out of your " + (flagged === "message" ? "notes" : flagged) + ", keep it in plain English, then send again.", true, flagged); return; }
      var consent = form.querySelector("input[name=consent]");
      if (!consent || !consent.checked) { say("Please tick the consent box so we can contact you.", true, "consent"); return; }
      busy = true;
      confirmTerms(kind).then(function (ok) {
        if (!ok) { busy = false; say("Not sent. Nothing was shared.", true); return; }
        var host = location.hostname.replace(/^www\./, "") || "streetbundle.com";
        var ctext = form.querySelector(".consent-text");
        var fd = new FormData();
        fd.append("name", g("name").slice(0, 120));
        fd.append("phone", phoneOk ? digits : "");
        ["email", "zip", "service", "homes", "company", "license_no", "service_zips", "topic"].forEach(function (n) { fd.append(n, g(n).slice(0, n === "service" || n === "service_zips" ? 400 : 120)); });
        fd.append("message", g("message").slice(0, 1200));
        fd.append("notes", g("message").slice(0, 1200));
        fd.append("kind", kind);
        fd.append("consent", "yes");
        fd.append("consent_text", ctext ? ctext.textContent.replace(/\s+/g, " ").trim() : "");
        fd.append("consent_at", new Date().toISOString());
        fd.append("terms_agreed", "popup v" + TERMS_VERSION);
        fd.append("site", host);
        fd.append("page", location.pathname.slice(0, 200));
        fd.append("form", fname);
        fd.append("source", host + " " + fname + " form");
        fd.append("_subject", "New StreetBundle " + kind + " lead - streetbundle.com - " + g("name").slice(0, 40));
        fd.append("Referrer", (document.referrer || "Direct / none").slice(0, 300));
        fd.append("Submitted At", new Date().toLocaleString("en-US", { timeZone: "America/Denver" }) + " MT");
        fd.append("lead_device", window.innerWidth < 760 ? "phone" : "desktop");
        fd.append("js_check", "human-js-ok");
        fd.append("_t", String(started));
        fd.append("_honey", "");
        btn.disabled = true; btn.textContent = "Sending…";
        fetch(endpoint(), { method: "POST", body: fd, headers: { "Accept": "application/json" }, credentials: "omit", referrerPolicy: "strict-origin-when-cross-origin" })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) { throw new Error("send failed"); } return j; }); })
          .then(function () {
            form.reset(); form.hidden = true;
            var box = form.parentNode.querySelector(".form-done");
            if (box) { box.hidden = false; box.focus(); }
          })
          .catch(function () {
            busy = false; btn.disabled = false; btn.textContent = btn.getAttribute("data-label");
            say("Sorry, that didn't go through. Please call " + CALL + " so your request isn't lost.", true);
          });
      });
    });
  });
})();
