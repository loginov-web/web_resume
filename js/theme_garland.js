(() => {
  const savedTheme = localStorage.getItem("theme");
  const initialTheme = savedTheme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", initialTheme);

  function initThemeAndGarland() {

    const themeToggleBtns = document.querySelectorAll(".theme-toggle");

    const getThemeIcon = (theme) => {
      if (theme === "dark") {
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>`;
      }

      return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>`;
    };

    const applyTheme = (theme) => {
      document.documentElement.setAttribute("data-theme", theme);

      const iconSvg = getThemeIcon(theme);
      const labelText =
        theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему";

      themeToggleBtns.forEach((btn) => {
        btn.innerHTML = iconSvg;
        btn.setAttribute("aria-label", labelText);
        btn.setAttribute("title", labelText);
      });

      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor) {
        const navBgColor = getComputedStyle(document.documentElement)
          .getPropertyValue("--bg-nav-color")
          .trim();
        metaThemeColor.setAttribute(
          "content",
          navBgColor || (theme === "dark" ? "#2a2c32" : "#2e161b")
        );
      }
    };

    if (themeToggleBtns.length > 0) {
      const currentTheme =
        document.documentElement.getAttribute("data-theme") || initialTheme;
      applyTheme(currentTheme);

      themeToggleBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const activeTheme = document.documentElement.getAttribute("data-theme");
          const nextTheme = activeTheme === "dark" ? "light" : "dark";
          localStorage.setItem("theme", nextTheme);
          applyTheme(nextTheme);
        });
      });
    }

    const garlandToggleBtn = document.getElementById("newYearGarlandToggle");
    const garland = document.getElementById("newYearGarland");
    const appsGarlandToggle = document.getElementById("appsGarlandToggle");

    if (garlandToggleBtn && garland) {
      const isOff = localStorage.getItem("new_year_garland_off") === "true";

      garland.classList.toggle("is-off", isOff);
      garlandToggleBtn.classList.toggle("is-active", !isOff);
      garlandToggleBtn.setAttribute("aria-pressed", String(!isOff));

      garlandToggleBtn.addEventListener("click", () => {
        const currentlyOff = garland.classList.toggle("is-off");
        garlandToggleBtn.classList.toggle("is-active", !currentlyOff);
        garlandToggleBtn.setAttribute("aria-pressed", String(!currentlyOff));
        localStorage.setItem("new_year_garland_off", String(currentlyOff));
      });

      if (appsGarlandToggle) {
        const applyGarlandVisibility = (hidden) => {
          garland.hidden = hidden;
          garlandToggleBtn.hidden = hidden;
          appsGarlandToggle.classList.toggle("is-garland-hidden", hidden);
          if (hidden) {
            document.documentElement.setAttribute("data-garland-hidden", "true");
          } else {
            document.documentElement.removeAttribute("data-garland-hidden");
          }
        };

        const isHidden =
          localStorage.getItem("new_year_garland_hidden") === "true";
        applyGarlandVisibility(isHidden);

        appsGarlandToggle.addEventListener("click", () => {
          const nextHidden = !garland.hidden;
          applyGarlandVisibility(nextHidden);
          localStorage.setItem("new_year_garland_hidden", String(nextHidden));
        });
      }
    }
  }

  if (window.componentsLoaded) {
    initThemeAndGarland();
  } else {
    document.addEventListener("components:loaded", initThemeAndGarland);
  }
})();
