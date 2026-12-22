document.addEventListener("DOMContentLoaded", () => {
  const isMobileBlog = () => window.innerWidth <= 768;
  const EMPTY_STUB_IMAGE = "../assets/images/noserh.svg";

  const gridContainer = document.getElementById("postsContainer");
  const btnGrid = document.getElementById("viewGrid");
  const btnList = document.getElementById("viewList");
  if (!gridContainer) return;

  const loadMoreWrapper = document.createElement("div");
  loadMoreWrapper.className = "load-more-wrapper";
  loadMoreWrapper.hidden = true;

  const loadMoreBtn = document.createElement("button");
  loadMoreBtn.type = "button";
  loadMoreBtn.className = "load-more-btn";
  loadMoreBtn.textContent = "Показать ещё";
  loadMoreWrapper.appendChild(loadMoreBtn);
  gridContainer.insertAdjacentElement("afterend", loadMoreWrapper);

  const getEffectiveMode = (mode) => (isMobileBlog() ? "grid" : mode);
  const getPageSize = () =>
    gridContainer.classList.contains("blog-grid--list") ? 4 : 6;

  let currentMode = getEffectiveMode(
    localStorage.getItem("blog-view-mode") || "grid"
  );
  let visibleCount = currentMode === "list" ? 4 : 6;
  let lastFilteredPosts = [];

  function setViewMode(mode, shouldRender = true) {
    const effectiveMode = getEffectiveMode(mode);
    const isList = effectiveMode === "list";

    gridContainer.classList.toggle("blog-grid--list", isList);
    btnList?.classList.toggle("is-active", isList);
    btnGrid?.classList.toggle("is-active", !isList);

    if (!isMobileBlog()) {
      localStorage.setItem("blog-view-mode", effectiveMode);
    }

    if (effectiveMode !== currentMode) {
      currentMode = effectiveMode;
      visibleCount = getPageSize();
      if (shouldRender) renderPosts(false);
    }
  }

  setViewMode(localStorage.getItem("blog-view-mode") || "grid", false);

  btnGrid?.addEventListener("click", () => {
    btnGrid.blur();
    setViewMode("grid");
  });

  btnList?.addEventListener("click", () => {
    btnList.blur();
    setViewMode("list");
  });

  window.addEventListener("resize", () => {
    setViewMode(localStorage.getItem("blog-view-mode") || "grid");
  });

  const allCards = Array.from(gridContainer.querySelectorAll(".post-card"));
  const catChips = document.querySelectorAll(".category-chip[data-category]");
  const sortBtns = document.querySelectorAll(".filter-switch__btn[data-sort]");
  const searchForm = document.querySelector(".blog-controls .search-form");
  const searchInput = searchForm?.querySelector(".search-form__input");
  const clearBtn = searchForm?.querySelector(".search-form__clear");

  let activeCategory = "all";
  let activeSort = "new";
  let searchQuery = "";

  function createEmptyStateElement() {
    const isSvg = EMPTY_STUB_IMAGE.toLowerCase().endsWith(".svg");
    const mediaHtml = isSvg
      ? `<div class="empty-state__svg-mask" style="-webkit-mask-image: url('${EMPTY_STUB_IMAGE}'); mask-image: url('${EMPTY_STUB_IMAGE}');" role="img" aria-label="Ничего не найдено"></div>`
      : `<img src="${EMPTY_STUB_IMAGE}" alt="Ничего не найдено" class="empty-state__img">`;

    const wrapper = document.createElement("div");
    wrapper.className = "empty-state";
    wrapper.style.gridColumn = "1 / -1";
    wrapper.innerHTML = `
      <div class="empty-state__media">${mediaHtml}</div>
      <h3 class="empty-state__title">Ничего не найдено</h3>
      <p class="empty-state__text">По вашему запросу или выбранным фильтрам ничего не нашлось. Попробуйте изменить запрос или сбросить настройки.</p>
      <button type="button" class="btn-primary empty-state__btn" id="resetBlogFiltersBtn">Сбросить фильтры</button>
    `;

    wrapper
      .querySelector("#resetBlogFiltersBtn")
      ?.addEventListener("click", resetFilters);
    return wrapper;
  }

  function updateLoadMoreVisibility() {
    const hasMore = visibleCount < lastFilteredPosts.length;
    loadMoreWrapper.hidden = !hasMore;
  }

  function renderPosts(resetPagination = true) {
    if (resetPagination) {
      visibleCount = getPageSize();
    }

    const q = searchQuery.toLowerCase().trim();

    lastFilteredPosts = allCards
      .filter((card) => {
        const cardCat = card.dataset.category || "";
        const title =
          card.querySelector(".post-card__title")?.textContent.toLowerCase() ||
          "";
        const body =
          card.querySelector(".post-card__body")?.textContent.toLowerCase() ||
          "";

        const matchCat = activeCategory === "all" || cardCat === activeCategory;
        const matchQuery = !q || title.includes(q) || body.includes(q);
        return matchCat && matchQuery;
      })
      .sort((a, b) => {
        const pinA = a.dataset.pinned === "true" ? 1 : 0;
        const pinB = b.dataset.pinned === "true" ? 1 : 0;
        if (pinA !== pinB) return pinB - pinA;

        const dateA = new Date(a.dataset.date || "1970-01-01").getTime();
        const dateB = new Date(b.dataset.date || "1970-01-01").getTime();
        return activeSort === "old" ? dateA - dateB : dateB - dateA;
      });

    gridContainer.innerHTML = "";

    if (lastFilteredPosts.length > 0) {
      lastFilteredPosts
        .slice(0, visibleCount)
        .forEach((card) => gridContainer.appendChild(card));
    } else {
      gridContainer.appendChild(createEmptyStateElement());
    }

    updateLoadMoreVisibility();
  }

  loadMoreBtn.addEventListener("click", () => {
    loadMoreBtn.blur();
    visibleCount += getPageSize();
    renderPosts(false);
  });

  function resetFilters() {
    activeCategory = "all";
    activeSort = "new";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    clearBtn?.classList.remove("is-visible");
    catChips.forEach((c) =>
      c.classList.toggle("category-chip--active", c.dataset.category === "all")
    );
    sortBtns.forEach((b) =>
      b.classList.toggle("is-active", b.dataset.sort === "new")
    );
    renderPosts(true);
  }

  catChips.forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      chip.blur();
      activeCategory = chip.dataset.category || "all";
      catChips.forEach((c) =>
        c.classList.toggle("category-chip--active", c === chip)
      );
      renderPosts(true);
    });
  });

  sortBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      btn.blur();
      activeSort = btn.dataset.sort || "new";
      sortBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPosts(true);
    });
  });

  if (searchInput && clearBtn) {
    const updateClear = () => {
      clearBtn.classList.toggle("is-visible", searchInput.value.trim().length > 0);
    };

    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      updateClear();
      renderPosts(true);
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      updateClear();
      searchInput.focus();
      renderPosts(true);
    });

    searchForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      searchQuery = searchInput.value;
      renderPosts(true);
    });
  }

  renderPosts(true);
});
