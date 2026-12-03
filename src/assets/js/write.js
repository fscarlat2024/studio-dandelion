// Formularul "Scrie-ne": cererea ajunge pe email prin API-ul Green Future (acelasi apartament, studio-dandelion).
(function () {
  const form = document.getElementById("write");
  if (!form) return;
  const en = form.dataset.lang === "en";
  const status = document.getElementById("write-status");
  const today = new Date().toISOString().slice(0, 10);
  form.querySelectorAll('input[type="date"]').forEach((i) => { i.min = today; });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("[type=submit]");
    btn.disabled = true;
    status.textContent = "";
    try {
      const r = await fetch("https://greenfuturesinaia.com/api/properties/studio-dandelion/inquiry", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (r.ok) {
        const box = document.createElement("div");
        box.style.cssText = "text-align:center;padding:1.2rem 0";
        const tick = document.createElement("div");
        tick.textContent = "✓";
        tick.style.cssText = "width:64px;height:64px;margin:0 auto 1rem;border-radius:50%;display:grid;place-items:center;font-size:2rem;background:var(--accent);color:#fff";
        const h = document.createElement("h1");
        h.textContent = en ? "Message sent" : "Mesaj trimis";
        const p = document.createElement("p");
        p.textContent = en ? "Thank you! We will reply to your email soon." : "Mulțumim! Îți răspundem pe email în curând.";
        box.append(tick, h, p);
        form.replaceChildren(box);
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      status.textContent = r.status === 429 ? (en ? "Too many messages. Please try again later." : "Prea multe mesaje. Încearcă puțin mai târziu.")
        : r.status === 400 ? (en ? "Please fill in your name, a valid email and a message." : "Completează numele, un email valid și mesajul.")
        : (en ? "The message could not be sent. Please try again." : "Mesajul nu a putut fi trimis. Încearcă din nou.");
    } catch { status.textContent = en ? "The message could not be sent. Please try again." : "Mesajul nu a putut fi trimis. Încearcă din nou."; }
    btn.disabled = false;
  });
})();
