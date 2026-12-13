// Anunt unic "ne gasiti si pe greenfuturesinaia.com".
// Apare o singura data per vizitator (localStorage), dupa ce bannerul de cookie e inchis.
(function () {
  var KEY = "dand_gf_announce_v1";
  var el = document.getElementById("gfAnnounce");
  if (!el) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  function remember() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  function show() { el.hidden = false; requestAnimationFrame(function () { el.classList.add("on"); }); }
  function dismiss() {
    el.classList.remove("on");
    remember();
    setTimeout(function () { el.hidden = true; }, 350);
  }

  var x = document.getElementById("gfAnnounceClose");
  if (x) x.addEventListener("click", dismiss);
  var link = el.querySelector(".gf-announce-btn");
  if (link) link.addEventListener("click", remember);

  // Nu-l arata peste bannerul de cookie (care e inca vizibil pe telefon).
  var cookie = document.getElementById("cookie-banner");
  function ready() { return !cookie || cookie.hidden; }

  if (ready()) {
    setTimeout(show, 1400);
  } else if (window.MutationObserver) {
    var obs = new MutationObserver(function () {
      if (ready()) { obs.disconnect(); setTimeout(show, 700); }
    });
    obs.observe(cookie, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
