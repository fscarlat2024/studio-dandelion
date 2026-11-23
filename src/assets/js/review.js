// Recenzia dupa sejur la Studio Dandelion: aceeasi logica si aceleasi categorii ca pe Green Future (ca pe Booking),
// dar in designul Dandelion. Datele merg la serverul comun, greenfuturesinaia.com.
(function () {
  const API = "https://greenfuturesinaia.com";
  const root = document.getElementById("review");
  if (!root) return;
  const en = root.dataset.lang === "en";
  const CATS = [
    { k: "cleanliness", ro: "Curățenie", en: "Cleanliness" },
    { k: "comfort", ro: "Confort", en: "Comfort" },
    { k: "facilities", ro: "Facilități și dotări", en: "Facilities" },
    { k: "location", ro: "Locație", en: "Location" },
    { k: "host", ro: "Gazda", en: "Host" },
    { k: "value", ro: "Raport calitate-preț", en: "Value for money" },
  ];
  const T = en
    ? { title: "How was your stay?", hint: "Rate each part from 1 (very poor) to 10 (excellent).", overall: "Your overall score", text: "What did you like, and what could be better? (optional)", send: "Send review", sending: "Sending...", thanks: "Thank you for your review!", thanksText: "It helps other guests and us.", done: "You already left a review for this stay. Thank you!", invalid: "This link is not valid. Please use the link from your email.", pick: "Please give a score for every part.", failed: "We could not send your review. Please try again.", toSite: "Back to Studio Dandelion", site: "/en/" }
    : { title: "Cum a fost sejurul?", hint: "Dă o notă fiecărei părți, de la 1 (foarte slab) la 10 (excelent).", overall: "Nota ta generală", text: "Ce ți-a plăcut și ce ar putea fi mai bine? (opțional)", send: "Trimite recenzia", sending: "Se trimite...", thanks: "Mulțumim pentru recenzie!", thanksText: "Îi ajută pe ceilalți oaspeți și pe noi.", done: "Ai lăsat deja o recenzie pentru acest sejur. Mulțumim!", invalid: "Linkul nu este valid. Folosește linkul din email.", pick: "Dă o notă pentru fiecare parte.", failed: "Nu am putut trimite recenzia. Încearcă din nou.", toSite: "Înapoi la Studio Dandelion", site: "/" };
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c);
    return el;
  };
  const q = new URLSearchParams(location.search);
  const code = q.get("cod"), token = q.get("t");
  const url = `${API}/api/reviews/${encodeURIComponent(code)}?t=${encodeURIComponent(token)}`;
  const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString(en ? "en-GB" : "ro-RO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const fill = (...kids) => root.replaceChildren(...kids.filter((c) => c != null && c !== false));
  const note = (title, text) => fill(h("h1", null, title), text ? h("p", null, text) : null, h("a", { class: "btn btn-primary", href: T.site }, T.toSite));

  function form(b) {
    const scores = {};
    const err = h("p", { class: "rv-err", role: "alert", hidden: true });
    const total = h("b", { class: "rv-total-num" }, "–");
    const update = () => {
      const v = CATS.map((c) => scores[c.k]).filter(Boolean);
      total.textContent = v.length ? (v.reduce((s, x) => s + x, 0) / v.length).toFixed(1) : "–";
    };
    const rows = CATS.map((c) => {
      const buttons = Array.from({ length: 10 }, (_, i) => h("button", { type: "button", class: "rv-btn", "aria-pressed": "false", "aria-label": `${c[en ? "en" : "ro"]} ${i + 1}`, on: { click: () => {
        scores[c.k] = i + 1;
        buttons.forEach((x, j) => x.setAttribute("aria-pressed", j === i ? "true" : "false"));
        update();
      } } }, String(i + 1)));
      return h("div", { class: "rv-cat" }, h("span", null, c[en ? "en" : "ro"]), h("div", { class: "rv-row", role: "group", "aria-label": c[en ? "en" : "ro"] }, buttons));
    });
    const text = h("textarea", { rows: 4, maxlength: 1000, name: "body" });
    const send = h("button", { type: "submit", class: "btn btn-primary btn-lg" }, T.send);
    fill(h("h1", null, T.title), h("p", { class: "rv-stay" }, `Studio Dandelion · ${day(b.checkin)} – ${day(b.checkout)}`),
      h("form", { class: "rv-form", on: { submit: async (ev) => {
        ev.preventDefault();
        err.hidden = true;
        if (CATS.some((c) => !scores[c.k])) { err.textContent = T.pick; err.hidden = false; return; }
        send.disabled = true; send.textContent = T.sending;
        const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ scores, body: text.value }) }).catch(() => null);
        if (r && (r.ok || r.status === 409)) { note(r.ok ? T.thanks : T.done, r.ok ? T.thanksText : null); return; }
        err.textContent = T.failed; err.hidden = false;
        send.disabled = false; send.textContent = T.send;
      } } },
        h("p", { class: "rv-hint" }, T.hint), ...rows,
        h("div", { class: "rv-total" }, h("span", null, T.overall), total, h("span", null, "/10")),
        h("label", { class: "rv-cat" }, h("span", null, T.text), text), err, send));
  }

  if (!code || !token) { note(T.invalid); return; }
  fetch(url).then((r) => (r.ok ? r.json() : Promise.reject())).then((b) => { if (b.done) note(T.done); else form(b); }).catch(() => note(T.invalid));
})();
