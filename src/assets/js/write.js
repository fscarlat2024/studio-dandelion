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
        const p = document.createElement("p");
        p.textContent = en ? "Sent. We will reply to your email soon." : "Trimis. Îți răspundem pe email în curând.";
        form.replaceChildren(p);
        return;
      }
      status.textContent = r.status === 429 ? (en ? "Too many messages. Please try again later." : "Prea multe mesaje. Încearcă puțin mai târziu.")
        : r.status === 400 ? (en ? "Please fill in your name, a valid email and a message." : "Completează numele, un email valid și mesajul.")
        : (en ? "The message could not be sent. Please try again." : "Mesajul nu a putut fi trimis. Încearcă din nou.");
    } catch { status.textContent = en ? "The message could not be sent. Please try again." : "Mesajul nu a putut fi trimis. Încearcă din nou."; }
    btn.disabled = false;
  });
})();
