function initBackToTop() {
  const btnTop = document.getElementById("backToTop");
  const footer = document.querySelector(".site-footer");

  if (!btnTop) return;

  const SCROLL_THRESHOLD = 400;
  const getBaseOffset = () => (window.innerWidth <= 768 ? 20 : 32);

  const toggleButtonVisibility = () => {
    const scrolled = window.scrollY || document.documentElement.scrollTop;
    btnTop.classList.toggle("active", scrolled > SCROLL_THRESHOLD);
  };

  let isScrolling = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!isScrolling) {
        window.requestAnimationFrame(() => {
          toggleButtonVisibility();
          isScrolling = false;
        });
        isScrolling = true;
      }
    },
    { passive: true }
  );

  if (footer) {
    const adjustButtonPosition = () => {
      const footerRect = footer.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const baseOffset = getBaseOffset();

      if (footerRect.top < windowHeight) {
        const overlap = windowHeight - footerRect.top;
        btnTop.style.bottom = `${overlap + baseOffset}px`;
      } else {
        btnTop.style.bottom = `${baseOffset}px`;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            window.addEventListener("scroll", adjustButtonPosition, { passive: true });
            adjustButtonPosition();
          } else {
            window.removeEventListener("scroll", adjustButtonPosition);
            btnTop.style.bottom = `${getBaseOffset()}px`;
          }
        });
      },
      { root: null, threshold: 0 }
    );

    observer.observe(footer);
  }

  btnTop.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "auto" });
  });
}

if (window.componentsLoaded) {
  initBackToTop();
} else {
  document.addEventListener("components:loaded", initBackToTop);
}
