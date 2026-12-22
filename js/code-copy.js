document.addEventListener("DOMContentLoaded", () => {
  const codeBlocks = document.querySelectorAll(".article-text pre");

  const languageNames = {
    python: "Python",
    javascript: "JavaScript",
    js: "JavaScript",
    html: "HTML",
    css: "CSS",
    bash: "Bash",
    sql: "SQL",
    json: "JSON",
    plaintext: "Code",
  };

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {

      }
    }

    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.top = "0";
    textArea.style.left = "-9999px";
    textArea.style.opacity = "0";

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, textArea.value.length);

    let success = false;
    try {
      success = document.execCommand("copy");
    } catch (err) {
      success = false;
    }

    document.body.removeChild(textArea);
    return success;
  }

  codeBlocks.forEach((pre) => {

    if (pre.parentElement?.classList.contains("code-block-wrapper")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const codeElement = pre.querySelector("code");
    let langLabel = "Code";

    if (codeElement) {
      const langClass = Array.from(codeElement.classList).find((cls) =>
        cls.startsWith("language-")
      );
      if (langClass) {
        const rawLang = langClass.replace("language-", "").toLowerCase();
        langLabel = languageNames[rawLang] || rawLang.toUpperCase();
      }
    }

    const header = document.createElement("div");
    header.className = "code-block-header";

    const langSpan = document.createElement("span");
    langSpan.className = "code-lang-label";
    langSpan.textContent = langLabel;

    const button = document.createElement("button");
    button.className = "copy-code-btn";
    button.type = "button";
    button.textContent = "Копировать";

    let resetTimer = null;

    button.addEventListener("click", async () => {
      const textToCopy = codeElement ? codeElement.innerText : pre.innerText;
      const isCopied = await copyTextToClipboard(textToCopy);

      clearTimeout(resetTimer);

      if (isCopied) {
        button.textContent = "Скопировано!";
        button.classList.add("copied");
      } else {
        button.textContent = "Ошибка";
      }

      resetTimer = setTimeout(() => {
        button.textContent = "Копировать";
        button.classList.remove("copied");
      }, 2000);
    });

    header.appendChild(langSpan);
    header.appendChild(button);
    wrapper.insertBefore(header, pre);
  });
});
