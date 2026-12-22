document.addEventListener("DOMContentLoaded", () => {
  const copyBtn = document.getElementById("copyCareerEmailBtn");
  if (!copyBtn) return;

  const labelEl = copyBtn.querySelector(".js-copy-label");
  const defaultText = labelEl ? labelEl.textContent : "Скопировать почту";
  let timer = null;

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "";
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
    } catch (err) {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }

    if (labelEl) labelEl.textContent = "Почта скопирована!";
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (labelEl) labelEl.textContent = defaultText;
    }, 2200);
  });
});
