function initHomeScroll() {
  const container = document.querySelector(".scroll-container");
  const track = document.querySelector(".slides-track");
  if (!container || !track) return;

  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const slide2 = document.querySelector(".slide-2");

  let currentSlide = 0;
  let isAnimating = false;
  let touchStartY = 0;
  let touchStartX = 0;

  const isMenuOpen = () =>
    Boolean(
      document.querySelector(
        ".nav-drawer-left.is-open, .apps-dropdown.is-open, .nav-backdrop.is-open"
      )
    );

  const goToSlide = (index, instant = false) => {
    if (index < 0 || index >= slides.length) return;
    currentSlide = index;
    isAnimating = !instant;

    track.style.transition = instant
      ? "none"
      : "transform 0.65s cubic-bezier(0.25, 1, 0.5, 1)";
    track.style.transform = `translate3d(0, -${index * 100}%, 0)`;

    dots.forEach((dot, i) => dot.classList.toggle("active", i === index));

    if (slide2) {
      slide2.classList.toggle("active-slide", slides[index] === slide2);
    }

    if (!instant) {
      setTimeout(() => {
        isAnimating = false;
      }, 650);
    }
  };

  goToSlide(0, true);

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) goToSlide(0, true);
  });

  container.addEventListener(
    "wheel",
    (e) => {
      if (isMenuOpen()) return;
      if (Math.abs(e.deltaY) < 10) return;
      e.preventDefault();
      if (isAnimating) return;

      const direction = e.deltaY > 0 ? 1 : -1;
      goToSlide(currentSlide + direction);
    },
    { passive: false }
  );

  container.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  container.addEventListener(
    "touchend",
    (e) => {
      if (isAnimating || isMenuOpen() || e.changedTouches.length !== 1) return;

      const diffY = touchStartY - e.changedTouches[0].clientY;
      const diffX = touchStartX - e.changedTouches[0].clientX;

      if (Math.abs(diffY) < 40 || Math.abs(diffY) < Math.abs(diffX)) return;

      const direction = diffY > 0 ? 1 : -1;
      goToSlide(currentSlide + direction);
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (isAnimating || isMenuOpen()) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      return;
    }

    if (e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    }
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (isAnimating) return;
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
