function initReadingProgress() {
  const container = document.getElementById("progress-container");
  const progressBar = document.getElementById("progress-bar");
  if (!progressBar || !container) return;

  const navbar = document.querySelector(".navbar");
  const articleTarget =
    document.querySelector(".article-text") ||
    document.querySelector(".article-card");

  progressBar.style.cssText =
    "width: 100%; transform-origin: left center; transform: scaleX(0); will-change: transform;";

  let totalDistance = 0;
  let ticking = false;

  const recalculateBounds = () => {
    if (navbar) {
      container.style.top = `${navbar.offsetHeight}px`;
    }

    const winScroll = window.scrollY;
    const bottomEdge = articleTarget
      ? articleTarget.getBoundingClientRect().top +
        winScroll +
        articleTarget.offsetHeight -
        window.innerHeight * 0.85
      : document.documentElement.scrollHeight - window.innerHeight;

    totalDistance = Math.max(0, bottomEdge);
    renderProgress();
  };

  const renderProgress = () => {
    const winScroll = window.scrollY;
    const progress =
      totalDistance > 0
        ? Math.min(Math.max(winScroll / totalDistance, 0), 1)
        : winScroll > 0
          ? 1
          : 0;

    progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(renderProgress);
      ticking = true;
    }
  };

  recalculateBounds();

  if (window.ResizeObserver) {
    new ResizeObserver(recalculateBounds).observe(
      articleTarget || document.body
    );
  } else {
    window.addEventListener("resize", recalculateBounds);
    window.addEventListener("load", recalculateBounds);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
}

if (window.componentsLoaded) {
  initReadingProgress();
} else {
  document.addEventListener("components:loaded", initReadingProgress);
}
