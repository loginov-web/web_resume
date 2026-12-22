function initHomeScroll() {
  const setAppHeight = () => {
    const vh = window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;
    document.documentElement.style.setProperty("--app-height", `${vh}px`);
  };

  setAppHeight();
  window.addEventListener("resize", setAppHeight);
  window.visualViewport?.addEventListener("resize", setAppHeight);

  const container = document.querySelector(".scroll-container");
  if (!container) return;

  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const slide2 = document.querySelector(".slide-2");

  let currentSlide = 0;
  let isScrolling = false;

  const resetToFirstSlide = () => {
    currentSlide = 0;
    container.scrollTo({ top: 0, behavior: "instant" });
    dots.forEach((dot, i) => dot.classList.toggle("active", i === 0));
    slide2?.classList.remove("active-slide");
  };

  resetToFirstSlide();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) resetToFirstSlide();
  });

  const goToSlide = (index) => {
    if (index < 0 || index >= slides.length) return;
    currentSlide = index;
    isScrolling = true;

    slides[index].scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));

    setTimeout(() => {
      isScrolling = false;
    }, 650);
  };

  container.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) < 10) return;
      e.preventDefault();
      if (isScrolling) return;

      const direction = e.deltaY > 0 ? 1 : -1;
      goToSlide(currentSlide + direction);
    },
    { passive: false }
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === slide2) {
          slide2.classList.toggle("active-slide", entry.isIntersecting);
        }

        if (entry.isIntersecting) {
          const index = slides.indexOf(entry.target);
          if (index !== -1) {
            currentSlide = index;
            dots.forEach((dot, i) => dot.classList.toggle("active", i === index));
          }
        }
      });
    },
    {
      root: container,
      threshold: 0.5,
    }
  );

  slides.forEach((slide) => observer.observe(slide));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const slideIndex = Number(dot.getAttribute("data-slide"));
      goToSlide(slideIndex);
    });
  });
}

if (window.componentsLoaded) {
  initHomeScroll();
} else {
  document.addEventListener("components:loaded", initHomeScroll);
}
