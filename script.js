document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const signalPortfolioReady = () => window.dispatchEvent(new Event("portfolio:ready"));
const loader = document.querySelector("#loader");
if (loader) {
  const rootElement = document.documentElement;
  const progressFill = loader.querySelector("#loaderFill");
  const progressLabel = loader.querySelector("#loaderPercent");
  const progressStatus = loader.querySelector("#loaderStatus");
  const progressStartedAt = performance.now();
  let progress = 0;
  let countdownStarted = false;

  const renderProgress = (value) => {
    progress = Math.max(progress, Math.min(100, Math.round(value)));
    progressFill.style.transform = `scaleX(${progress / 100})`;
    progressLabel.textContent = `${String(progress).padStart(2, "0")}%`;
  };

  renderProgress(progress);
  const progressTimer = window.setInterval(() => {
    const elapsed = Math.min((performance.now() - progressStartedAt) / 2600, 1);
    renderProgress(Math.min(90, elapsed * 90));
  }, 80);

  const startLoaderCountdown = () => {
    if (countdownStarted) return;
    countdownStarted = true;
    window.clearInterval(progressTimer);

    const progressAtReady = progress;

    if (reduceMotion) {
      renderProgress(100);
      loader.classList.add("is-ready");
      progressStatus.textContent = "PORTFOLIO READY";
    } else {
      const progressReadyAt = performance.now();
      const readyProgressTimer = window.setInterval(() => {
        const completion = Math.min((performance.now() - progressReadyAt) / 1400, 1);
        renderProgress(progressAtReady + (100 - progressAtReady) * completion);
        if (completion === 1) {
          window.clearInterval(readyProgressTimer);
          loader.classList.add("is-ready");
          progressStatus.textContent = "PORTFOLIO READY";
        }
      }, 80);
    }

    window.setTimeout(() => {
      if (reduceMotion) {
        loader.remove();
        rootElement.classList.remove("is-loading");
        signalPortfolioReady();
        return;
      }

      loader.classList.add("is-exiting");
      window.setTimeout(() => {
        loader.remove();
        rootElement.classList.remove("is-loading");
        signalPortfolioReady();
      }, 850);
    }, reduceMotion ? 1400 : 2000);
  };

  rootElement.classList.add("is-loading");
  const fallbackTimer = window.setTimeout(startLoaderCountdown, 2600);
  if (document.readyState === "complete") {
    window.clearTimeout(fallbackTimer);
    startLoaderCountdown();
  } else {
    window.addEventListener("load", () => {
      window.clearTimeout(fallbackTimer);
      startLoaderCountdown();
    }, { once: true });
  }
}

const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuButton && navigation) {
  const mobileMenu = menuButton.closest("[data-mobile-menu]");
  const setMenuOpen = (isOpen) => {
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
    navigation.classList.toggle("is-open", isOpen);
    mobileMenu?.setAttribute("data-state", isOpen ? "open" : "closed");
  };

  const closeMenu = (returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) menuButton.focus();
  };

  const syncMenuState = () => {
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    if (!isMobile) {
      closeMenu();
    }
  };

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    const clickedInsideMenu = navigation.contains(event.target) || menuButton.contains(event.target);
    if (!clickedInsideMenu) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu(true);
    }
  });

  window.addEventListener("resize", syncMenuState);
  syncMenuState();
}

const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const projectOrder = [
  "Hana Card",
  "Kylie Cosmetics",
  "MAGMA",
  "Sushi",
  "H&M Shopping",
  "Cyberfiction",
  "Fashion Style",
  "PSD to Web",
  "Explore Cappadocia",
  "TOCOBO",
  "Spline Keyboard",
  "마루는 강쥐",
  "와와일공구 아이네꼬"
];
const experienceEntry = document.querySelector("[data-experience-entry]");
const experienceDetails = experienceEntry?.querySelector("details");
const projects = Array.from(document.querySelectorAll(".work-card[data-category]")).sort((first, second) => {
  const firstTitle = first.querySelector("h3")?.textContent.trim();
  const secondTitle = second.querySelector("h3")?.textContent.trim();
  return projectOrder.indexOf(firstTitle) - projectOrder.indexOf(secondTitle);
});
const filterStatus = document.querySelector("#filter-status");
const projectToolbar = document.querySelector("#project-filters");
const projectToggle = document.querySelector("[data-projects-toggle]");
const projectPreview = document.querySelector(".work-preview");
const projectPreviewImage = projectPreview?.querySelector("img");
const bookScroll = document.querySelector("[data-book-scroll]");
const book = bookScroll?.querySelector("[data-book]");
const bookPages = bookScroll?.querySelector("[data-book-pages]");
const bookFrontCover = bookScroll?.querySelector("[data-book-front]");
const bookBackCover = bookScroll?.querySelector("[data-book-back-cover]");
const projectCategoryLabels = new Map(
  filterButtons.map((button) => [button.dataset.filter, button.childNodes[0].textContent.trim()])
);
let activeProjectFilter = "all";
let showAllProjects = false;
let bookTimeline;
let isBookView = false;
let bookResizeTimer;

const scrollToProjectFilters = () => {
  projectToolbar?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  projectToolbar?.focus({ preventScroll: true });
};

const projectGrid = document.querySelector(".work-card-grid");
if (projectGrid) projects.forEach((project) => projectGrid.appendChild(project));

const bookAnimationAvailable = Boolean(
  bookScroll
  && book
  && bookPages
  && bookFrontCover
  && bookBackCover
  && projectGrid
  && window.gsap
  && window.ScrollTrigger
  && !reduceMotion
);

if (bookAnimationAvailable) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  bookScroll.classList.add("is-enhanced");
}

const createBookHalf = (side) => {
  const half = document.createElement("div");
  half.className = `page__half page__half--${side}`;
  return half;
};

const buildBook = (visibleProjects) => {
  if (!bookAnimationAvailable || !projectGrid) return;

  if (bookTimeline) {
    bookTimeline.scrollTrigger?.kill();
    bookTimeline.kill();
    bookTimeline = undefined;
  }

  projects.forEach((project) => {
    projectGrid.appendChild(project);
    project.setAttribute("role", "listitem");
  });
  bookPages.replaceChildren();

  if (!visibleProjects.length) {
    bookScroll.style.setProperty("--book-scroll-length", "0svh");
    window.ScrollTrigger.refresh();
    return;
  }

  for (let index = 0; index < visibleProjects.length; index += 2) {
    const sheet = document.createElement("div");
    const front = createBookHalf("front");
    const back = createBookHalf("back");
    const frontProject = visibleProjects[index];
    const backProject = visibleProjects[index + 1];
    const titles = [frontProject, backProject]
      .filter(Boolean)
      .map((project) => project.querySelector("h3")?.textContent.trim())
      .filter(Boolean);

    sheet.className = "book__page";
    sheet.setAttribute("role", "listitem");
    sheet.setAttribute("aria-label", titles.join(", "));
    frontProject.setAttribute("role", "group");
    frontProject.setAttribute("aria-label", titles[0]);
    front.appendChild(frontProject);
    sheet.appendChild(front);

    if (backProject) {
      backProject.setAttribute("role", "group");
      backProject.setAttribute("aria-label", titles[1]);
      back.appendChild(backProject);
    }

    sheet.appendChild(back);
    bookPages.appendChild(sheet);
  }

  const pages = [bookFrontCover, ...bookPages.children, bookBackCover];
  const turns = pages.filter((page) => page !== bookBackCover);
  const depth = 0.7;

  bookScroll.style.setProperty("--book-scroll-length", `${turns.length * 50}svh`);
  window.gsap.set(book, { xPercent: -50, yPercent: -50 });
  window.gsap.set(pages, {
    rotateY: 0,
    z: (index) => (pages.length - index - 1) * depth,
    force3D: true
  });

  bookTimeline = window.gsap.timeline({
    scrollTrigger: {
      trigger: bookScroll,
      start: () => bookScroll.getBoundingClientRect().top + window.scrollY,
      end: () => bookScroll.getBoundingClientRect().bottom + window.scrollY - window.innerHeight,
      scrub: 0.6,
      invalidateOnRefresh: true
    }
  });

  turns.forEach((page, index) => {
    bookTimeline.to(page, {
      rotateY: -180,
      z: (index + 1) * depth,
      duration: 1,
      ease: "none"
    }, index);
  });

  bookTimeline.to(book, { xPercent: 0, duration: 1, ease: "none" }, 0);

  window.ScrollTrigger.refresh();
};

if (bookAnimationAvailable) {
  window.addEventListener("resize", () => {
    window.clearTimeout(bookResizeTimer);
    bookResizeTimer = window.setTimeout(() => {
      window.ScrollTrigger.refresh();
    }, 150);
  });
}

projects.forEach((project, index) => {
  const number = String(index + 1).padStart(2, "0");
  const projectNumber = project.querySelector(".work-card__number");
  const coverLabel = project.querySelector(".work-card__cover-label");
  if (projectNumber) projectNumber.textContent = `· ${number}`;
  if (coverLabel) coverLabel.textContent = coverLabel.textContent.replace(/^\d+\s*\/\s*/, `${number} / `);
});

projects.forEach((project) => {
  const cover = project.querySelector(".work-card__cover");
  const title = project.querySelector("h3")?.textContent.trim();
  if (!cover || !title) return;

  const arrowLink = document.createElement("a");
  const arrow = document.createElement("span");
  arrowLink.className = "work-card__arrow";
  arrowLink.href = cover.href;
  arrowLink.target = cover.target;
  arrowLink.rel = cover.rel;
  arrowLink.setAttribute("aria-label", `${title} 프로젝트 열기`);
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  arrowLink.appendChild(arrow);
  project.appendChild(arrowLink);
});

if (projectPreview && projectPreviewImage && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const positionPreview = (event) => {
    const halfWidth = projectPreview.offsetWidth / 2;
    const halfHeight = projectPreview.offsetHeight / 2;
    const x = Math.min(Math.max(event.clientX, halfWidth + 12), window.innerWidth - halfWidth - 12);
    const y = Math.min(Math.max(event.clientY, halfHeight + 12), window.innerHeight - halfHeight - 12);
    projectPreview.style.left = `${x}px`;
    projectPreview.style.top = `${y}px`;
  };

  projects.forEach((project) => {
    project.addEventListener("pointerenter", (event) => {
      if (isBookView) return;
      const source = project.querySelector(".work-card__image")?.getAttribute("src");
      if (!source) return;
      projectPreviewImage.src = source;
      projectPreview.classList.add("is-visible");
      positionPreview(event);
    });
    project.addEventListener("pointermove", positionPreview);
    project.addEventListener("pointerleave", () => projectPreview.classList.remove("is-visible"));
    project.addEventListener("focusin", () => {
      if (isBookView) return;
      const source = project.querySelector(".work-card__image")?.getAttribute("src");
      if (!source) return;
      projectPreviewImage.src = source;
      projectPreview.classList.add("is-visible");
      const bounds = project.getBoundingClientRect();
      positionPreview({ clientX: window.innerWidth * 0.72, clientY: bounds.top + bounds.height / 2 });
    });
    project.addEventListener("focusout", (event) => {
      if (!project.contains(event.relatedTarget)) projectPreview.classList.remove("is-visible");
    });
  });
}

const countProjects = (filter) => projects.filter((project) => (
  filter === "all" || project.dataset.category.split(/\s+/).includes(filter)
)).length;

const renderProjects = () => {
  const isExperienceFilter = activeProjectFilter === "experience";
  const matchingProjects = isExperienceFilter ? [] : projects.filter((project) => (
    activeProjectFilter === "all" || project.dataset.category.split(/\s+/).includes(activeProjectFilter)
  ));
  const visibleLimit = activeProjectFilter === "all" && !showAllProjects ? 6 : matchingProjects.length;
  const visibleProjects = new Set(matchingProjects.slice(0, visibleLimit));
  const showBook = bookAnimationAvailable && activeProjectFilter === "all";

  projects.forEach((project) => {
    project.hidden = isExperienceFilter || !visibleProjects.has(project);
  });
  if (experienceEntry) experienceEntry.hidden = !isExperienceFilter;
  if (bookAnimationAvailable) {
    isBookView = showBook;
    bookScroll.hidden = !showBook;
    projectGrid.hidden = showBook;
    buildBook(showBook ? matchingProjects.slice(0, visibleLimit) : []);
    if (showBook) projectPreview?.classList.remove("is-visible");
  }

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === activeProjectFilter));
    const count = button.querySelector("span");
    const countValue = button.dataset.filter === "experience"
      ? Number(Boolean(experienceEntry))
      : countProjects(button.dataset.filter);
    if (count) count.textContent = String(countValue).padStart(2, "0");
  });

  if (projectToggle) {
    const canExpand = activeProjectFilter === "all" && matchingProjects.length > 6;
    projectToggle.hidden = !canExpand;
    projectToggle.setAttribute("aria-expanded", String(showAllProjects && canExpand));
    projectToggle.innerHTML = showAllProjects
      ? '프로젝트 자세히 살펴보기 <span aria-hidden="true">↑</span>'
      : 'VIEW ALL PROJECTS <span aria-hidden="true">↓</span>';
  }

  if (filterStatus) {
    const filterLabel = projectCategoryLabels.get(activeProjectFilter) || "전체";
    if (isExperienceFilter) {
      filterStatus.textContent = "실무 경험 요약을 표시합니다. 내용을 펼쳐 경력, 사례, 피드백을 확인할 수 있습니다.";
    } else if (activeProjectFilter === "all" && visibleLimit < matchingProjects.length) {
      filterStatus.textContent = `전체 프로젝트 ${visibleLimit}개를 표시합니다. 총 ${matchingProjects.length}개 프로젝트는 전체 보기에서 확인할 수 있습니다.`;
    } else {
      filterStatus.textContent = `${filterLabel} 프로젝트 ${visibleLimit}개를 표시합니다.`;
    }
  }
};

const returnToPublishingFilter = () => {
  activeProjectFilter = "publishing";
  showAllProjects = false;
  if (experienceDetails) experienceDetails.open = false;
  renderProjects();
  scrollToProjectFilters();
};

document.querySelector("[data-book-publishing-return]")?.addEventListener("click", returnToPublishingFilter);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeProjectFilter = button.dataset.filter;
    showAllProjects = false;
    if (activeProjectFilter !== "experience" && experienceDetails) experienceDetails.open = false;
    renderProjects();
  });
});

projectToggle?.addEventListener("click", () => {
  if (showAllProjects) {
    returnToPublishingFilter();
    return;
  }
  showAllProjects = true;
  renderProjects();
});
renderProjects();

document.querySelectorAll('a[href="#experience"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    activeProjectFilter = "experience";
    showAllProjects = false;
    renderProjects();
    experienceEntry?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", "#experience");
  });
});

if (window.location.hash === "#experience") {
  activeProjectFilter = "experience";
  renderProjects();
}

const hero = document.querySelector(".hero");
const heroVisual = hero?.querySelector(".hero-visual");
if (hero) {
  window.requestAnimationFrame(() => hero.classList.add("is-entered"));
}

if ("IntersectionObserver" in window && !reduceMotion) {
  document.documentElement.classList.add("has-reveal");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
}

const root = document.documentElement;
const backToTop = document.querySelector(".back-to-top");
const siteHeader = document.querySelector(".site-header");
const currentSectionLabel = document.querySelector("[data-current-section]");
const scrollIndex = document.querySelector(".scroll-index");
const trackedSections = [
  experienceEntry,
  ...Array.from(document.querySelectorAll("main > section[id]:not(#top), footer[id]"))
].filter(Boolean);
const sectionNavigationLinks = Array.from(document.querySelectorAll(".site-nav a[href^=\"#\"], .contact__nav a[href^=\"#\"]"));
let scrollFrame = 0;

const updateScrollState = () => {
  scrollFrame = 0;
  const scrollableHeight = root.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  root.style.setProperty("--scroll-progress", String(Math.min(Math.max(progress, 0), 1)));
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
  scrollIndex?.classList.toggle("is-visible", hero && window.scrollY > hero.offsetHeight * 0.65);

  const markerLine = window.innerHeight * 0.46;
  const activeSection = trackedSections.find((section) => {
    if (section.hidden) return false;
    const bounds = section.getBoundingClientRect();
    const markerIsInsideSection = bounds.top <= markerLine && bounds.bottom > markerLine;
    const experienceIsVisible = section === experienceEntry && bounds.top <= markerLine && bounds.bottom > 0;
    return markerIsInsideSection || experienceIsVisible;
  });
  if (activeSection) {
    const sectionIndex = trackedSections.indexOf(activeSection);
    if (currentSectionLabel) currentSectionLabel.textContent = String(sectionIndex + 1).padStart(2, "0");
    sectionNavigationLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${activeSection.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  } else if (hero && window.scrollY < hero.offsetHeight) {
    if (currentSectionLabel) currentSectionLabel.textContent = "01";
    sectionNavigationLinks.forEach((link) => link.removeAttribute("aria-current"));
  }

  if (hero && heroVisual && !reduceMotion) {
    const heroProgress = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
    heroVisual.style.setProperty("--scroll-shift", `${-heroProgress * 24}px`);
    heroVisual.style.setProperty("--scroll-scale", String(1 - heroProgress * 0.025));
    hero.querySelector(".hero__copy")?.style.setProperty("--text-shift", `${-heroProgress * 14}px`);
  }

  if (backToTop) {
    const isVisible = window.scrollY > 480;
    backToTop.classList.toggle("is-visible", isVisible);
    backToTop.setAttribute("aria-hidden", String(!isVisible));
    backToTop.tabIndex = isVisible ? 0 : -1;
  }
};

const requestScrollUpdate = () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
};

const refreshScrollState = () => {
  window.requestAnimationFrame(() => window.requestAnimationFrame(updateScrollState));
};

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", requestScrollUpdate);
window.addEventListener("pageshow", refreshScrollState);
window.addEventListener("hashchange", refreshScrollState);
window.addEventListener("load", refreshScrollState, { once: true });
updateScrollState();

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const magneticButton = document.querySelector(".magnetic");
const magneticInner = magneticButton?.querySelector(".magnetic__inner");

if (magneticButton && magneticInner && finePointer.matches && !reduceMotion) {
  let magneticBounds;

  magneticButton.addEventListener("pointerenter", () => {
    magneticBounds = magneticButton.getBoundingClientRect();
  });
  magneticButton.addEventListener("pointermove", (event) => {
    magneticBounds = magneticBounds || magneticButton.getBoundingClientRect();
    const offsetX = event.clientX - (magneticBounds.left + magneticBounds.width / 2);
    const offsetY = event.clientY - (magneticBounds.top + magneticBounds.height / 2);
    const clampOffset = (value, limit) => Math.min(Math.max(value, -limit), limit);
    magneticButton.style.setProperty("--magnetic-x", `${clampOffset(offsetX * 0.3, 12)}px`);
    magneticButton.style.setProperty("--magnetic-y", `${clampOffset(offsetY * 0.3, 12)}px`);
    magneticInner.style.setProperty("--magnetic-inner-x", `${clampOffset(offsetX * 0.12, 5)}px`);
    magneticInner.style.setProperty("--magnetic-inner-y", `${clampOffset(offsetY * 0.12, 5)}px`);
  }, { passive: true });
  magneticButton.addEventListener("pointerleave", () => {
    magneticBounds = null;
    magneticButton.style.removeProperty("--magnetic-x");
    magneticButton.style.removeProperty("--magnetic-y");
    magneticInner.style.removeProperty("--magnetic-inner-x");
    magneticInner.style.removeProperty("--magnetic-inner-y");
  });
}

if (hero && heroVisual && finePointer.matches && !reduceMotion) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroVisual.style.setProperty("--pointer-x", `${offsetX * 8}px`);
    heroVisual.style.setProperty("--pointer-y", `${offsetY * 8}px`);
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    heroVisual.style.setProperty("--pointer-x", "0px");
    heroVisual.style.setProperty("--pointer-y", "0px");
  });
}

const heroInner = hero?.querySelector(".hero__inner");
const traceCanvas = heroInner?.querySelector(".hero-traces");
if (heroInner && traceCanvas) {
  const traceFeedback = window.heroTraceFeedback;
  if (!Array.isArray(traceFeedback) || traceFeedback.length === 0) {
    throw new Error("Hero trace feedback data is missing.");
  }

  const traceContext = traceCanvas.getContext("2d");
  if (!traceContext) throw new Error("Hero trace canvas is unavailable.");

  const tracePointer = { x: 0, y: 0, active: false, lastMove: 0, vx: 0, vy: 0 };
  const traceBodies = [];
  let traceWidth = 0;
  let traceHeight = 0;
  let tracePixelRatio = 1;
  let traceBounds = { left: 0, right: 0, top: 0, floor: 0 };
  let traceFrame = 0;
  let previousTraceTime = 0;
  let traceStarted = false;
  let traceLayoutKey = "";
  let draggedTrace = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  const clampTrace = (value, min, max) => Math.min(Math.max(value, min), max);
  const getTraceBounds = () => {
    const heroRect = heroInner.getBoundingClientRect();
    const header = hero.querySelector(".site-header");
    const headerBottom = header ? header.getBoundingClientRect().bottom - heroRect.top : 0;
    return {
      left: 16,
      right: traceWidth - 16,
      top: Math.max(14, headerBottom - 12),
      floor: traceHeight - 18
    };
  };
  const getTraceAnchor = (index) => {
    const positions = traceWidth <= 480
      ? [[0.28, 0.17], [0.77, 0.18], [0.5, 0.32], [0.2, 0.42], [0.82, 0.4]]
      : traceWidth <= 760
        ? [[0.27, 0.18], [0.78, 0.18], [0.22, 0.34], [0.8, 0.34], [0.52, 0.43]]
      : traceWidth <= 1000
        ? [[0.32, 0.76], [0.46, 0.64], [0.55, 0.78], [0.45, 0.82], [0.56, 0.65], [0.54, 0.9]]
        : [[0.78, 0.57], [0.64, 0.18], [0.92, 0.19], [0.95, 0.48], [0.65, 0.82], [0.88, 0.62], [0.64, 0.36], [0.96, 0.68]];
    const [x, y] = positions[index];
    return {
      x: traceWidth * x,
      y: traceHeight * y
    };
  };

  const getTraceScale = () => (
    traceWidth <= 480 ? 0.68 : traceWidth <= 760 ? 0.7 : traceWidth <= 1000 ? 0.72 : 0.78
  );

  const createTraceBody = (index) => {
    const item = traceFeedback[index];
    const sizeScale = getTraceScale();
    const anchor = getTraceAnchor(index);
    const radius = item.diameter * sizeScale / 2;
    const anchorX = clampTrace(anchor.x, traceBounds.left + radius, traceBounds.right - radius);
    const anchorY = clampTrace(anchor.y, traceBounds.top + radius, traceBounds.floor - radius);
    return {
      opacity: item.opacity,
      radius,
      anchorX,
      anchorY,
      x: anchorX,
      y: anchorY,
      vx: 0,
      vy: 0,
      angle: 0,
      angularVelocity: 0,
      phase: index * 1.73,
      dragging: false
    };
  };

  const resizeTraceCanvas = () => {
    const rect = heroInner.getBoundingClientRect();
    traceWidth = rect.width;
    traceHeight = rect.height;
    tracePixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    traceCanvas.width = Math.round(traceWidth * tracePixelRatio);
    traceCanvas.height = Math.round(traceHeight * tracePixelRatio);
    traceContext.setTransform(tracePixelRatio, 0, 0, tracePixelRatio, 0, 0);
    traceBounds = getTraceBounds();

    const layoutKey = traceWidth <= 480 ? "small" : traceWidth <= 760 ? "tablet" : traceWidth <= 1000 ? "compact" : "wide";
    if (traceLayoutKey && traceLayoutKey !== layoutKey) traceBodies.length = 0;
    traceLayoutKey = layoutKey;

    const targetCount = traceWidth <= 480 ? 5 : traceWidth <= 760 ? 5 : traceWidth <= 1000 ? 6 : 8;
    traceBodies.forEach((body, index) => {
      const item = traceFeedback[index];
      const sizeScale = getTraceScale();
      const anchor = getTraceAnchor(index);
      body.opacity = item.opacity;
      body.radius = item.diameter * sizeScale / 2;
      body.anchorX = clampTrace(anchor.x, traceBounds.left + body.radius, traceBounds.right - body.radius);
      body.anchorY = clampTrace(anchor.y, traceBounds.top + body.radius, traceBounds.floor - body.radius);
      body.x = body.anchorX;
      body.y = body.anchorY;
      body.vx = 0;
      body.vy = 0;
      body.angle = 0;
      body.angularVelocity = 0;
    });
    while (traceBodies.length > targetCount) traceBodies.pop();
    while (traceBodies.length < targetCount) {
      traceBodies.push(createTraceBody(traceBodies.length));
    }
    renderTraceObjects();
    if (traceStarted && !reduceMotion) requestTraceFrame();
  };

  const drawTraceBody = (body) => {
    const radius = body.radius;
    const alpha = body.dragging ? Math.min(1, body.opacity + 0.16) : body.opacity;
    traceContext.save();
    traceContext.translate(body.x, body.y);
    traceContext.rotate(body.angle * 0.35);
    traceContext.globalAlpha = alpha;
    traceContext.beginPath();
    traceContext.arc(0, 0, radius, 0, Math.PI * 2);
    traceContext.shadowColor = "rgba(0, 0, 0, 0.24)";
    traceContext.shadowBlur = radius * 0.16;
    traceContext.shadowOffsetY = radius * 0.06;
    traceContext.fillStyle = "rgba(226, 232, 240, 0.14)";
    traceContext.fill();
    traceContext.shadowColor = "transparent";
    traceContext.shadowBlur = 0;
    traceContext.shadowOffsetY = 0;
    traceContext.clip();

    const glass = traceContext.createRadialGradient(-radius * 0.36, -radius * 0.42, radius * 0.03, 0, 0, radius * 1.12);
    glass.addColorStop(0, "rgba(255, 255, 255, 0.52)");
    glass.addColorStop(0.22, "rgba(255, 255, 255, 0.18)");
    glass.addColorStop(0.55, "rgba(245, 248, 252, 0.035)");
    glass.addColorStop(0.82, "rgba(205, 215, 228, 0.14)");
    glass.addColorStop(0.96, "rgba(255, 255, 255, 0.24)");
    glass.addColorStop(1, "rgba(238, 242, 248, 0.48)");
    traceContext.fillStyle = glass;
    traceContext.fillRect(-radius, -radius, radius * 2, radius * 2);

    const depth = traceContext.createRadialGradient(radius * 0.24, radius * 0.36, 0, radius * 0.18, radius * 0.22, radius * 1.02);
    depth.addColorStop(0, "rgba(12, 16, 22, 0.12)");
    depth.addColorStop(0.62, "rgba(12, 16, 22, 0.015)");
    depth.addColorStop(1, "rgba(255, 255, 255, 0.08)");
    traceContext.fillStyle = depth;
    traceContext.fillRect(-radius, -radius, radius * 2, radius * 2);

    traceContext.save();
    traceContext.globalCompositeOperation = "screen";
    traceContext.beginPath();
    traceContext.ellipse(-radius * 0.3, -radius * 0.42, radius * 0.22, radius * 0.055, -0.48, 0, Math.PI * 2);
    const highlight = traceContext.createRadialGradient(-radius * 0.3, -radius * 0.42, 0, -radius * 0.3, -radius * 0.42, radius * 0.23);
    highlight.addColorStop(0, "rgba(255, 255, 255, 0.68)");
    highlight.addColorStop(1, "rgba(255, 255, 255, 0.015)");
    traceContext.fillStyle = highlight;
    traceContext.fill();
    traceContext.beginPath();
    traceContext.arc(-radius * 0.48, -radius * 0.25, Math.max(1.2, radius * 0.025), 0, Math.PI * 2);
    traceContext.fillStyle = "rgba(255, 255, 255, 0.76)";
    traceContext.fill();
    traceContext.beginPath();
    traceContext.arc(0, 0, radius * 0.88, 0.12 * Math.PI, 0.78 * Math.PI);
    traceContext.strokeStyle = "rgba(255, 255, 255, 0.18)";
    traceContext.lineWidth = Math.max(0.8, radius * 0.018);
    traceContext.stroke();
    traceContext.restore();
    traceContext.restore();

    traceContext.save();
    traceContext.globalAlpha = alpha;
    traceContext.beginPath();
    traceContext.arc(body.x, body.y, radius - 0.7, 0, Math.PI * 2);
    const rim = traceContext.createLinearGradient(-radius, -radius, radius, radius);
    rim.addColorStop(0, "rgba(255, 255, 255, 0.68)");
    rim.addColorStop(0.55, "rgba(255, 255, 255, 0.3)");
    rim.addColorStop(1, "rgba(190, 201, 208, 0.42)");
    traceContext.strokeStyle = rim;
    traceContext.lineWidth = 1;
    traceContext.stroke();
    traceContext.beginPath();
    traceContext.arc(body.x, body.y, radius * 0.94, 0.86 * Math.PI, 1.88 * Math.PI);
    traceContext.strokeStyle = "rgba(232, 239, 248, 0.26)";
    traceContext.lineWidth = Math.max(0.8, radius * 0.012);
    traceContext.stroke();
    traceContext.restore();
  };

  function renderTraceObjects() {
    if (!traceWidth || !traceHeight) return;
    traceContext.clearRect(0, 0, traceWidth, traceHeight);
    traceBodies.forEach(drawTraceBody);
  }

  document.addEventListener("site-theme-change", () => renderTraceObjects());

  const resolveTraceBounds = (body) => {
    const radius = body.radius;
    if (body.x - radius < traceBounds.left) {
      body.x = traceBounds.left + radius;
      body.vx = Math.abs(body.vx) * 0.78;
    } else if (body.x + radius > traceBounds.right) {
      body.x = traceBounds.right - radius;
      body.vx = -Math.abs(body.vx) * 0.78;
    }
    if (body.y - radius < traceBounds.top) {
      body.y = traceBounds.top + radius;
      body.vy = Math.abs(body.vy) * 0.78;
    } else if (body.y + radius > traceBounds.floor) {
      body.y = traceBounds.floor - radius;
      body.vy = -Math.abs(body.vy) * 0.78;
    }
  };

  const pointerToTracePoint = (event) => {
    const rect = traceCanvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const hitTestTraceBody = (body, x, y) => {
    return Math.hypot(x - body.x, y - body.y) <= body.radius;
  };

  const moveTracePointer = (event) => {
    const point = pointerToTracePoint(event);
    const now = performance.now();
    const elapsed = Math.max((now - tracePointer.lastMove) / 1000, 1 / 120);
    tracePointer.vx = clampTrace((point.x - tracePointer.x) / elapsed, -1600, 1600);
    tracePointer.vy = clampTrace((point.y - tracePointer.y) / elapsed, -1600, 1600);
    tracePointer.x = point.x;
    tracePointer.y = point.y;
    tracePointer.active = true;
    tracePointer.lastMove = now;

    if (draggedTrace) {
      const nextX = point.x + dragOffsetX;
      const nextY = point.y + dragOffsetY;
      const deltaX = nextX - draggedTrace.x;
      const deltaY = nextY - draggedTrace.y;
      draggedTrace.x = clampTrace(nextX, traceBounds.left + draggedTrace.radius, traceBounds.right - draggedTrace.radius);
      draggedTrace.y = clampTrace(nextY, traceBounds.top + draggedTrace.radius, traceBounds.floor - draggedTrace.radius);
      draggedTrace.vx = clampTrace((draggedTrace.x - (nextX - deltaX)) / elapsed, -1100, 1100);
      draggedTrace.vy = clampTrace((draggedTrace.y - (nextY - deltaY)) / elapsed, -1100, 1100);
      draggedTrace.angularVelocity = clampTrace((deltaX - deltaY) * 0.00012 / elapsed, -1.6, 1.6);
      draggedTrace.angle = clampTrace(draggedTrace.angle + (deltaX - deltaY) * 0.0008, -0.3, 0.3);
    }
    requestTraceFrame();
  };

  const startTraceDrag = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target;
    if (target instanceof Element && target.closest("a, button, input, textarea, select")) return;
    const point = pointerToTracePoint(event);
    tracePointer.x = point.x;
    tracePointer.y = point.y;
    tracePointer.active = true;
    tracePointer.lastMove = performance.now();
    const body = [...traceBodies].reverse().find((item) => hitTestTraceBody(item, point.x, point.y));
    if (body) {
      event.preventDefault();
      body.dragging = true;
      draggedTrace = body;
      body.vx = 0;
      body.vy = 0;
      dragOffsetX = body.x - point.x;
      dragOffsetY = body.y - point.y;
      heroInner.setPointerCapture(event.pointerId);
    }
    requestTraceFrame();
  };

  const preventTraceTouchScroll = (event) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    const point = pointerToTracePoint(touch);
    if (traceBodies.some((body) => hitTestTraceBody(body, point.x, point.y))) {
      event.preventDefault();
    }
  };

  const endTraceDrag = (event) => {
    if (draggedTrace) {
      draggedTrace.dragging = false;
      draggedTrace = null;
    }
    tracePointer.active = false;
    if (heroInner.hasPointerCapture(event.pointerId)) heroInner.releasePointerCapture(event.pointerId);
    requestTraceFrame();
  };

  const applyTracePointerForce = (body, deltaTime, now) => {
    if (!tracePointer.active || now - tracePointer.lastMove > 100) return;
    const deltaX = body.x - tracePointer.x;
    const deltaY = body.y - tracePointer.y;
    const distance = Math.hypot(deltaX, deltaY);
    const radius = body.radius + 100;
    if (distance >= radius) return;
    const proximity = 1 - distance / radius;
    const force = proximity * proximity * 1500 * deltaTime;
    const direction = distance > 0.01 ? 1 / distance : 1;
    body.vx += (distance > 0.01 ? deltaX * direction : 0.7) * force;
    body.vy += (distance > 0.01 ? deltaY * direction : -0.7) * force;
    body.vx += tracePointer.vx * proximity * 0.055;
    body.vy += tracePointer.vy * proximity * 0.055;
    body.angularVelocity += clampTrace((tracePointer.vx - tracePointer.vy) * proximity * 0.00008, -0.12, 0.12) * deltaTime;
  };

  function updateTracePhysics(deltaTime, now) {
    traceBodies.forEach((body) => {
      if (body.dragging) return;
      applyTracePointerForce(body, deltaTime, now);
      const idleX = body.anchorX + Math.sin(now * 0.00045 + body.phase) * 4;
      const idleY = body.anchorY + Math.cos(now * 0.00038 + body.phase * 1.4) * 6;
      body.vx += ((idleX - body.x) * 3.2 - body.vx * 2.1) * deltaTime;
      body.vy += ((idleY - body.y) * 3.2 - body.vy * 2.1) * deltaTime;
      body.angularVelocity += (-body.angle * 2.8 - body.angularVelocity * 1.8) * deltaTime;
      body.x += body.vx * deltaTime;
      body.y += body.vy * deltaTime;
      body.angle += body.angularVelocity * deltaTime;
      body.angle = clampTrace(body.angle, -0.3, 0.3);
      resolveTraceBounds(body);
    });

    for (let firstIndex = 0; firstIndex < traceBodies.length; firstIndex += 1) {
      const first = traceBodies[firstIndex];
      for (let secondIndex = firstIndex + 1; secondIndex < traceBodies.length; secondIndex += 1) {
        const second = traceBodies[secondIndex];
        let deltaX = second.x - first.x;
        let deltaY = second.y - first.y;
        let distance = Math.hypot(deltaX, deltaY);
        const minimumDistance = first.radius + second.radius;
        if (distance >= minimumDistance) continue;
        if (distance < 0.001) {
          deltaX = 1;
          deltaY = 0;
          distance = 1;
        }

        const normalX = deltaX / distance;
        const normalY = deltaY / distance;
        const inverseFirstMass = first.dragging ? 0 : 1 / (first.radius * first.radius);
        const inverseSecondMass = second.dragging ? 0 : 1 / (second.radius * second.radius);
        const inverseMassTotal = inverseFirstMass + inverseSecondMass;
        if (!inverseMassTotal) continue;
        const overlap = minimumDistance - distance + 0.01;
        first.x -= normalX * overlap * inverseFirstMass / inverseMassTotal;
        first.y -= normalY * overlap * inverseFirstMass / inverseMassTotal;
        second.x += normalX * overlap * inverseSecondMass / inverseMassTotal;
        second.y += normalY * overlap * inverseSecondMass / inverseMassTotal;

        const relativeVelocity = (second.vx - first.vx) * normalX + (second.vy - first.vy) * normalY;
        if (relativeVelocity < 0) {
          const impulse = -(1 + 0.82) * relativeVelocity / inverseMassTotal;
          first.vx -= impulse * inverseFirstMass * normalX;
          first.vy -= impulse * inverseFirstMass * normalY;
          second.vx += impulse * inverseSecondMass * normalX;
          second.vy += impulse * inverseSecondMass * normalY;
        }
        resolveTraceBounds(first);
        resolveTraceBounds(second);
      }
    }
  }

  let traceVisible = true;
  function requestTraceFrame() {
    if (!traceFrame && !reduceMotion && traceVisible && !document.hidden) {
      traceFrame = window.requestAnimationFrame(updateTraceFrame);
    }
  }

  function updateTraceFrame(now) {
    traceFrame = 0;
    if (document.hidden || !traceVisible) return;
    const deltaTime = previousTraceTime
      ? Math.min((now - previousTraceTime) / 1000, 1 / 30)
      : 1 / 60;
    previousTraceTime = now;
    updateTracePhysics(deltaTime, now);
    renderTraceObjects();
    const moving = traceBodies.some((body) => (
      body.dragging
      || Math.abs(body.anchorX - body.x) > 0.25
      || Math.abs(body.anchorY - body.y) > 0.25
      || Math.abs(body.vx) > 0.2
      || Math.abs(body.vy) > 0.2
      || Math.abs(body.angle) > 0.002
      || Math.abs(body.angularVelocity) > 0.01
    ));
    if (traceStarted && (moving || now - tracePointer.lastMove < 100)) requestTraceFrame();
  }

  const startTracePhysics = () => {
    if (reduceMotion || traceStarted) return;
    traceStarted = true;
    previousTraceTime = 0;
    requestTraceFrame();
  };

  resizeTraceCanvas();
  window.addEventListener("resize", resizeTraceCanvas);
  if (!reduceMotion) {
    heroInner.addEventListener("pointermove", moveTracePointer, { passive: true });
    heroInner.addEventListener("pointerdown", startTraceDrag, { passive: false });
    heroInner.addEventListener("pointerup", endTraceDrag);
    heroInner.addEventListener("pointercancel", endTraceDrag);
    heroInner.addEventListener("touchstart", preventTraceTouchScroll, { passive: false });
    heroInner.addEventListener("pointerleave", () => {
      if (!draggedTrace) tracePointer.active = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && traceFrame) {
        window.cancelAnimationFrame(traceFrame);
        traceFrame = 0;
      } else if (!document.hidden && traceStarted) {
        previousTraceTime = 0;
        requestTraceFrame();
      }
    });
    if ("IntersectionObserver" in window) {
      const traceObserver = new IntersectionObserver((entries) => {
        traceVisible = entries[0].isIntersecting;
        if (traceVisible) requestTraceFrame();
        else if (traceFrame) {
          window.cancelAnimationFrame(traceFrame);
          traceFrame = 0;
        }
      });
      traceObserver.observe(heroInner);
    }
    window.addEventListener("portfolio:ready", startTracePhysics, { once: true });
    if (!loader || !loader.isConnected) startTracePhysics();
  }
}

const contactSection = document.querySelector(".contact");
if (finePointer.matches && !reduceMotion) {
  contactSection?.addEventListener("pointermove", (event) => {
    const bounds = contactSection.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    contactSection.style.setProperty("--footer-x", `${Math.round(x * 100)}%`);
    contactSection.style.setProperty("--footer-y", `${Math.round(y * 100)}%`);
  }, { passive: true });

  contactSection?.addEventListener("pointerleave", () => {
    contactSection.style.setProperty("--footer-x", "82%");
    contactSection.style.setProperty("--footer-y", "45%");
  });
}

const skillsSection = document.querySelector("#skills");
if (skillsSection) {
  const skillsThemeButton = skillsSection.querySelector("[data-theme-btn]");
  const skillsThemeStorageKey = "nana-skills-theme";

  if (skillsThemeButton) {
    const applySkillsTheme = (theme) => {
      const isLight = theme === "light";
      skillsSection.dataset.theme = isLight ? "light" : "dark";
      document.documentElement.dataset.theme = isLight ? "light" : "dark";
      skillsThemeButton.classList.toggle("active", isLight);
      skillsThemeButton.setAttribute("aria-pressed", String(isLight));
      const label = isLight ? "다크 모드로 전환" : "라이트 모드로 전환";
      skillsThemeButton.setAttribute("aria-label", label);
      skillsThemeButton.title = label;
      const themeColor = document.querySelector('meta[name="theme-color"]');
      if (themeColor) themeColor.content = isLight ? "#f7f7f5" : "#171717";
      document.dispatchEvent(new CustomEvent("site-theme-change", { detail: { theme } }));
    };

    const storedTheme = window.localStorage.getItem(skillsThemeStorageKey);
    applySkillsTheme(storedTheme === "light" ? "light" : "dark");
    skillsThemeButton.addEventListener("click", () => {
      const nextTheme = skillsSection.dataset.theme === "dark" ? "light" : "dark";
      applySkillsTheme(nextTheme);
      window.localStorage.setItem(skillsThemeStorageKey, nextTheme);
    });
  }

  const skillsToggle = skillsSection.querySelector("[data-toggle-box]");
  const skillsBox = skillsSection.querySelector("[data-skills-box]");
  const skillsToggleButtons = Array.from(skillsSection.querySelectorAll("[data-toggle-btn]"));

  if (skillsToggle && skillsBox && skillsToggleButtons.length) {
    const applySkillsView = (view) => {
      const showTools = view === "tools";
      skillsToggle.classList.toggle("active", showTools);
      skillsBox.classList.toggle("active", showTools);
      skillsToggleButtons.forEach((button) => {
        const isActive = button.dataset.toggleBtn === view;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    };

    skillsToggleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (button.classList.contains("active")) return;
        applySkillsView(button.dataset.toggleBtn === "tools" ? "tools" : "skills");
      });
    });
    applySkillsView("skills");
  }
}

// Add only approved, privacy-masked mail excerpts: quote, competency, context, sender, received, image.
const clientFeedback = [];
const feedbackCompetencies = new Map([
  ["responsibility", "RESPONSIBILITY"],
  ["communication", "COMMUNICATION"],
  ["quick-response", "QUICK RESPONSE"],
  ["attention-to-detail", "ATTENTION TO DETAIL"],
  ["problem-solving", "PROBLEM SOLVING"],
  ["client-trust", "CLIENT TRUST"]
]);
const feedbackList = document.querySelector("[data-feedback-list]");
const feedbackDialog = document.querySelector("#feedback-dialog");
const feedbackDialogImage = feedbackDialog?.querySelector("[data-feedback-image]");
const feedbackCloseButton = feedbackDialog?.querySelector("[data-feedback-close]");
let feedbackReturnFocus = null;

if (feedbackList) {
  if (clientFeedback.length === 0) {
    feedbackList.innerHTML = '<p class="feedback-empty">공개가 허용된 실제 피드백을 확인한 뒤 추가합니다.</p>';
  } else {
    feedbackList.replaceChildren();
    clientFeedback.forEach((feedback, index) => {
      const requiredFields = ["quote", "competency", "context", "sender", "received", "image"];
      const hasRequiredFields = requiredFields.every((field) => (
        typeof feedback[field] === "string" && feedback[field].trim().length > 0
      ));
      if (!hasRequiredFields || !feedbackCompetencies.has(feedback.competency)) {
        console.error(`Client feedback entry ${index + 1} is incomplete or has an unknown competency.`);
        return;
      }

      const entry = document.createElement("article");
      entry.className = "feedback-entry";
      const competency = document.createElement("p");
      competency.className = "feedback-entry__competency";
      competency.textContent = feedbackCompetencies.get(feedback.competency);

      const quote = document.createElement("blockquote");
      quote.className = "feedback-entry__quote";
      quote.textContent = feedback.quote;

      const context = document.createElement("p");
      context.className = "feedback-entry__context";
      context.textContent = feedback.context;

      const meta = document.createElement("p");
      meta.className = "feedback-entry__meta";
      meta.textContent = `${feedback.sender} · ${feedback.received}`;

      const sourceButton = document.createElement("button");
      sourceButton.className = "feedback-entry__source";
      sourceButton.type = "button";
      sourceButton.textContent = "메일 원본 보기 ↗";
      sourceButton.addEventListener("click", () => {
        if (!feedbackDialog || !feedbackDialogImage) return;
        feedbackReturnFocus = sourceButton;
        feedbackDialogImage.src = feedback.image;
        feedbackDialogImage.alt = `개인정보가 마스킹된 ${feedback.sender} 피드백 메일 캡처`;
        feedbackDialog.showModal();
        feedbackCloseButton?.focus();
      });

      entry.append(competency, quote, context, meta, sourceButton);
      feedbackList.appendChild(entry);
    });
  }
}

if (feedbackDialog && feedbackDialogImage) {
  const closeFeedbackDialog = () => {
    if (feedbackDialog.open) feedbackDialog.close();
  };

  feedbackCloseButton?.addEventListener("click", closeFeedbackDialog);
  feedbackDialog.addEventListener("click", (event) => {
    if (event.target === feedbackDialog) closeFeedbackDialog();
  });
  feedbackDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeFeedbackDialog();
      return;
    }
    if (event.key !== "Tab" || !feedbackCloseButton) return;
    event.preventDefault();
    feedbackCloseButton.focus();
  });
  feedbackDialog.addEventListener("close", () => {
    feedbackDialogImage.removeAttribute("src");
    if (feedbackReturnFocus?.isConnected) feedbackReturnFocus.focus();
    feedbackReturnFocus = null;
  });
}

(() => {
  const widget = document.querySelector("[data-portfolio-wa]");
  if (!widget) return;

  const toggleButton = widget.querySelector("[data-wa-toggle]");
  const closeButton = widget.querySelector("[data-wa-close]");
  const panel = widget.querySelector(".portfolio-wa__panel");
  const startLink = widget.querySelector("[data-wa-start]");
  const setupNote = widget.querySelector("[data-wa-setup]");
  if (!toggleButton || !closeButton || !panel || !startLink || !setupNote) return;

  const revealValue = Number.parseInt(widget.dataset.revealAfter || "", 10);
  const revealAfter = Number.isFinite(revealValue) ? Math.max(0, revealValue) : 480;
  const phoneValue = widget.dataset.phone || "";
  const phone = phoneValue.replace(/\D/g, "");
  const message = widget.dataset.message || "";

  if (phone) {
    startLink.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    startLink.target = "_blank";
    startLink.rel = "noopener noreferrer";
    startLink.removeAttribute("aria-disabled");
    startLink.removeAttribute("tabindex");
    setupNote.hidden = true;
  } else if (phoneValue.trim()) {
    setupNote.textContent = "국가번호를 포함한 상담 전화번호를 확인해 주세요.";
  }

  const setChatOpen = (isOpen) => {
    widget.dataset.chatState = isOpen ? "open" : "closed";
    toggleButton.setAttribute("aria-expanded", String(isOpen));
    toggleButton.setAttribute("aria-label", `WhatsApp 상담창 ${isOpen ? "닫기" : "열기"}`);
    panel.setAttribute("aria-hidden", String(!isOpen));
  };

  const closeChat = (returnFocus = false) => {
    setChatOpen(false);
    if (returnFocus) toggleButton.focus();
  };

  toggleButton.addEventListener("click", () => {
    const isOpen = widget.dataset.chatState !== "open";
    setChatOpen(isOpen);
    if (isOpen) closeButton.focus();
    else toggleButton.focus();
  });

  closeButton.addEventListener("click", () => closeChat(true));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && widget.dataset.chatState === "open") {
      closeChat(true);
    }
  });

  const revealWidget = () => {
    if (window.scrollY >= revealAfter) {
      widget.dataset.visible = "true";
    } else if (window.matchMedia("(max-width: 480px)").matches) {
      widget.dataset.visible = "false";
    }
  };

  let revealFrame = 0;
  const scheduleReveal = () => {
    if (revealFrame) return;
    revealFrame = window.requestAnimationFrame(() => {
      revealFrame = 0;
      revealWidget();
    });
  };

  window.addEventListener("scroll", scheduleReveal, { passive: true });
  window.addEventListener("resize", scheduleReveal);
  revealWidget();
})();
