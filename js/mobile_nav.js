function initMobileNav() {
  const burgerBtn = document.getElementById("burgerBtn");
  const navDrawerLeft = document.getElementById("navDrawerLeft");
  const appsBtn = document.getElementById("appsBtn");
  const appsDropdown = document.getElementById("appsDropdown");
  const navBackdrop = document.getElementById("navBackdrop");
  const closeButtons = document.querySelectorAll("[data-close-drawer]");
  const collabToggle = document.getElementById("collabToggle");

  const isMobileViewport = () => window.innerWidth <= 992;

  function closeAllDrawers() {
    navDrawerLeft?.classList.remove("is-open");
    appsDropdown?.classList.remove("is-open");
    navBackdrop?.classList.remove("is-open");

    burgerBtn?.setAttribute("aria-expanded", "false");
    appsBtn?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  if (burgerBtn && navDrawerLeft) {
    burgerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const isOpen = navDrawerLeft.classList.contains("is-open");
      closeAllDrawers();

      if (!isOpen) {
        navDrawerLeft.classList.add("is-open");
        navBackdrop?.classList.add("is-open");
        burgerBtn.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
      }
    });
  }

  if (appsBtn && appsDropdown) {
    appsBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const isOpen = appsDropdown.classList.contains("is-open");

      if (isMobileViewport()) {
        closeAllDrawers();
        if (!isOpen) {
          appsDropdown.classList.add("is-open");
          navBackdrop?.classList.add("is-open");
          appsBtn.setAttribute("aria-expanded", "true");
          document.body.style.overflow = "hidden";
        }
      } else {
        appsDropdown.classList.toggle("is-open");
        appsBtn.setAttribute("aria-expanded", String(!isOpen));
      }
    });
  }

  collabToggle?.addEventListener("click", (e) => {
    if (isMobileViewport()) {
      e.preventDefault();
      collabToggle.closest(".dropdown")?.classList.toggle("is-open");
    }
  });

  closeButtons.forEach((btn) => btn.addEventListener("click", closeAllDrawers));
  navBackdrop?.addEventListener("click", closeAllDrawers);

  document.addEventListener("click", (e) => {
    if (
      !isMobileViewport() &&
      appsDropdown?.classList.contains("is-open") &&
      !appsDropdown.contains(e.target) &&
      !appsBtn?.contains(e.target)
    ) {
      appsDropdown.classList.remove("is-open");
      appsBtn?.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDrawers();
  });

  window.addEventListener("resize", () => {
    if (!isMobileViewport()) closeAllDrawers();
  });
}

if (window.componentsLoaded) {
  initMobileNav();
} else {
  document.addEventListener("components:loaded", initMobileNav);
}
