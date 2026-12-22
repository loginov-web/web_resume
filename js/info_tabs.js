function initInfoTabs() {
  const buttons = document.querySelectorAll("[data-tab-target]");
  const panels = document.querySelectorAll("[data-tab-panel]");
  if (!buttons.length || !panels.length) return;

  const activateTab = (tabName, scrollTop = false) => {
    const exists = Array.from(panels).some((p) => p.dataset.tabPanel === tabName);
    const target = exists ? tabName : "faq";

    buttons.forEach((btn) => {
      btn.classList.toggle("category-chip--active", btn.dataset.tabTarget === target);
    });

    panels.forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== target;
    });

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tabTarget;
      btn.blur();
      activateTab(target);
      history.replaceState(null, "", `#${target}`);
    });
  });

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "");
    activateTab(hash, true);
  });

  const initialHash = window.location.hash.replace("#", "");
  if (initialHash) {
    activateTab(initialHash);
  }
}

if (window.componentsLoaded) {
  initInfoTabs();
} else {
  document.addEventListener("components:loaded", initInfoTabs);
}
