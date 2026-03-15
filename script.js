const exploreButton = document.getElementById("explorar-btn");
const backToTopButton = document.getElementById("voltar-topo");
const siteFooter = document.querySelector(".site-footer");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("primary-navigation");
const navLinks = document.querySelectorAll(".site-nav a");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll(".reveal");
const toggleButtons = document.querySelectorAll(".toggle-button");
const comparisonBox = document.getElementById("comparison-box");
const comparisonCards = document.querySelectorAll(".comparison-card");
const carouselTrack = document.getElementById("tips-carousel");
const carouselWindow = document.querySelector(".carousel-window");
const carouselPrev = document.getElementById("carousel-prev");
const carouselNext = document.getElementById("carousel-next");

function syncViewportBaseHeight() {
  document.documentElement.style.setProperty("--viewport-base-height", `${window.innerHeight}px`);
}

function syncComparisonVisibility() {
  if (!comparisonBox || !comparisonCards.length) {
    return;
  }

  const compactComparison = window.innerWidth <= 1024;
  const activeHighlight = comparisonBox.classList.contains("highlight-soft") ? "soft" : "hard";

  comparisonBox.classList.toggle("single-visible", compactComparison);

  comparisonCards.forEach((card) => {
    const shouldHide = compactComparison && card.dataset.highlight !== activeHighlight;
    card.hidden = shouldHide;
    card.setAttribute("aria-hidden", String(shouldHide));
  });
}

function setComparisonHighlight(highlight) {
  if (!highlight || !comparisonBox) {
    return;
  }

  toggleButtons.forEach((button) => {
    const isSelected = button.dataset.highlight === highlight;
    button.classList.toggle("is-selected", isSelected);
  });

  comparisonCards.forEach((card) => {
    const isSelected = card.dataset.highlight === highlight;
    card.setAttribute("aria-pressed", String(isSelected));
  });

  comparisonBox.classList.remove("highlight-hard", "highlight-soft");
  comparisonBox.classList.add(`highlight-${highlight}`);
  syncComparisonVisibility();
}

function closeMobileMenu() {
  if (!menuToggle || !siteNav) {
    return;
  }

  menuToggle.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.classList.toggle("is-open", !isOpen);
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    siteNav.classList.toggle("is-open", !isOpen);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      closeMobileMenu();
    }

    syncComparisonVisibility();
  });
}

syncViewportBaseHeight();
syncComparisonVisibility();
window.addEventListener("orientationchange", syncViewportBaseHeight);
window.addEventListener("orientationchange", syncComparisonVisibility);

// Rolagem suave a partir do destaque inicial.
if (exploreButton) {
  exploreButton.addEventListener("click", () => {
    const target = document.getElementById("hard-skills");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    closeMobileMenu();
  });
});

// Alterna o foco visual entre hard skills e soft skills.
toggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setComparisonHighlight(button.dataset.highlight);
  });
});

if (carouselTrack && carouselPrev && carouselNext) {
  const originalCards = Array.from(carouselTrack.querySelectorAll(".carousel-card"));
  let currentIndex = 0;
  let autoRotateId = null;
  let visibleCards = 2;
  let isTransitioning = false;
  let touchStartX = 0;
  let touchDeltaX = 0;
  let lastViewportWidth = window.innerWidth;

  const getVisibleCards = () => {
    if (window.innerWidth <= 600) {
      return 1;
    }

    return 2;
  };

  const clearAutoRotate = () => {
    clearInterval(autoRotateId);
    autoRotateId = null;
  };

  const updateCarouselPosition = () => {
    const firstCard = carouselTrack.querySelector(".carousel-card");
    if (!firstCard) {
      return;
    }

    const trackStyles = window.getComputedStyle(carouselTrack);
    const gapValue = Number.parseFloat(trackStyles.columnGap || trackStyles.gap || "0") || 0;
    const cardStep = firstCard.getBoundingClientRect().width + gapValue;
    const offset = currentIndex * cardStep;
    carouselTrack.style.transform = `translateX(-${offset}px)`;
  };

  const buildLoopedTrack = () => {
    visibleCards = getVisibleCards();
    carouselTrack.innerHTML = "";
    carouselTrack.style.willChange = "transform";

    const headClones = originalCards.slice(-visibleCards).map((card) => card.cloneNode(true));
    const tailClones = originalCards.slice(0, visibleCards).map((card) => card.cloneNode(true));

    [...headClones, ...originalCards.map((card) => card.cloneNode(true)), ...tailClones].forEach((card) => {
      card.classList.add("revealed");
      carouselTrack.appendChild(card);
    });

    currentIndex = visibleCards;
    carouselTrack.style.transition = "none";
    updateCarouselPosition();
    carouselTrack.offsetHeight;
    carouselTrack.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  const moveToSlide = (direction) => {
    if (isTransitioning) {
      return;
    }

    isTransitioning = true;
    currentIndex += direction;
    updateCarouselPosition();
  };

  const handleLoopReset = () => {
    const totalOriginalCards = originalCards.length;

    if (currentIndex >= totalOriginalCards + visibleCards) {
      carouselTrack.style.transition = "none";
      currentIndex = visibleCards;
      updateCarouselPosition();
      carouselTrack.offsetHeight;
      carouselTrack.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)";
    }

    if (currentIndex < visibleCards) {
      carouselTrack.style.transition = "none";
      currentIndex = totalOriginalCards + visibleCards - 1;
      updateCarouselPosition();
      carouselTrack.offsetHeight;
      carouselTrack.style.transition = "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)";
    }

    isTransitioning = false;
  };

  const startAutoRotate = () => {
    clearAutoRotate();
    autoRotateId = window.setInterval(() => moveToSlide(1), 4200);
  };

  carouselNext.addEventListener("click", () => {
    moveToSlide(1);
    startAutoRotate();
  });

  carouselPrev.addEventListener("click", () => {
    moveToSlide(-1);
    startAutoRotate();
  });

  carouselTrack.addEventListener("mouseenter", () => clearAutoRotate());
  carouselTrack.addEventListener("mouseleave", startAutoRotate);
  carouselTrack.addEventListener("transitionend", handleLoopReset);

  if (carouselWindow) {
    carouselWindow.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].clientX;
        touchDeltaX = 0;
        clearAutoRotate();
      },
      { passive: true }
    );

    carouselWindow.addEventListener(
      "touchmove",
      (event) => {
        touchDeltaX = event.changedTouches[0].clientX - touchStartX;
      },
      { passive: true }
    );

    carouselWindow.addEventListener(
      "touchend",
      () => {
        if (Math.abs(touchDeltaX) >= 40) {
          moveToSlide(touchDeltaX < 0 ? 1 : -1);
        }

        startAutoRotate();
      },
      { passive: true }
    );
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth === lastViewportWidth) {
      return;
    }

    lastViewportWidth = window.innerWidth;
    buildLoopedTrack();
    startAutoRotate();
  });

  buildLoopedTrack();
  startAutoRotate();
}

comparisonCards.forEach((card) => {
  const selectCard = () => setComparisonHighlight(card.dataset.highlight);

  card.addEventListener("click", selectCard);
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectCard();
    }
  });
});

// Destaca o item do menu conforme a secao visivel.
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const activeId = entry.target.id;
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("is-active", isActive);
      });
    });
  },
  {
    threshold: 0.45,
    rootMargin: "-15% 0px -35% 0px",
  }
);

sections.forEach((section) => navObserver.observe(section));

// Aplica animacao leve de entrada ao rolar a pagina.
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -8% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

// Exibe botao para retornar ao topo apos certa rolagem.
window.addEventListener("scroll", () => {
  const footerTop = siteFooter ? siteFooter.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
  const isFooterVisible = footerTop <= window.innerHeight;
  const shouldShow = window.scrollY > 520 && !isFooterVisible;
  backToTopButton.classList.toggle("is-visible", shouldShow);
});

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
