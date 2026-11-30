(function () {
  var h = document.querySelector("header.glass"), b = document.querySelector(".menu-toggle"), n = document.getElementById("site-nav");
  if (!h || !b || !n) return;
  function set(open) {
    h.classList.toggle("open", open);
    b.setAttribute("aria-expanded", open ? "true" : "false");
    b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  b.addEventListener("click", function () { set(b.getAttribute("aria-expanded") !== "true"); });
  n.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", function (e) { if (!h.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && h.classList.contains("open")) { set(false); b.focus(); } });
  window.matchMedia("(min-width: 1041px)").addEventListener("change", function (m) { if (m.matches) set(false); });
})();

(function () {
  var f = document.getElementById("contact-form");
  if (!f) return;
  var st = document.getElementById("form-status"), btn = document.getElementById("send"), label = btn.innerHTML;
  function say(msg, cls) { st.textContent = msg; st.className = "sm " + (cls || ""); }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var data = {};
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    btn.disabled = true; btn.textContent = "Sending...";
    say("");
    fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) { f.reset(); btn.textContent = "Message sent"; say("Thank you. We have received your enquiry and will reply within one business day.", "ok"); }
        else { btn.disabled = false; btn.innerHTML = label; say((res.j && res.j.error) || "Sorry, we could not send your message. Please email praizeokidi@gmail.com directly.", "err"); }
      })
      .catch(function () { btn.disabled = false; btn.innerHTML = label; say("Network problem. Please try again, or email praizeokidi@gmail.com directly.", "err"); });
  });
})();
