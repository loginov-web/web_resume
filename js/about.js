document.addEventListener("DOMContentLoaded", () => {
  const copyBtn = document.getElementById("copyEmailBtn");
  if (!copyBtn) return;

  let resetTimer = null;

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {

      }
    }

    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.top = "0";
    tempInput.style.left = "-9999px";
    tempInput.style.opacity = "0";

    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    tempInput.setSelectionRange(0, tempInput.value.length);

    let success = false;
    try {
      success = document.execCommand("copy");
    } catch (err) {
      success = false;
    }

    document.body.removeChild(tempInput);
    return success;
  }

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email");
    if (!email) return;

    const isCopied = await copyTextToClipboard(email);
    if (!isCopied) return;

    copyBtn.classList.add("is-copied");

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyBtn.classList.remove("is-copied");
    }, 2000);
  });
});
