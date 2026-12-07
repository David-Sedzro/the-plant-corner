// Ama's Plant Corner — script.js

// === SECTION 0: Hero background carousel pause/play (WCAG 2.2.2 Pause, Stop, Hide) ===
const carouselToggle = document.getElementById("carousel-toggle");
const hero = document.querySelector(".hero");

if (carouselToggle && hero) {
  carouselToggle.addEventListener("click", () => {
    const isPaused = hero.classList.toggle("is-paused");
    carouselToggle.setAttribute(
      "aria-label",
      isPaused ? "Play background animation" : "Pause background animation",
    );
    const textSpan = carouselToggle.querySelector(
      ".hero__carousel-control-text",
    );
    if (textSpan) {
      textSpan.textContent = isPaused ? "Play" : "Pause";
    }
  });
}

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  const contactFormStatus = contactForm.querySelector(".contact-form__status");

  // Keep this demo form local while providing visible submission feedback.
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactFormStatus) {
      console.error("Contact form status message is missing.");
      return;
    }

    contactFormStatus.textContent =
      "Demo: Thanks! Your message passed validation successfully. Ama would get back to you as soon as possible.";
    contactFormStatus.hidden = false;
  });
}

// === SECTION 2: Shop page category deep-linking (?category=...) ===
const shopCatalog = document.querySelector(".shop-catalog");
const categorySelect = document.querySelector('select[name="category"]');
const productItems = document.querySelectorAll(".product-item");
const resultsCount = document.querySelector(".shop-results__count");

if (shopCatalog && categorySelect && productItems.length > 0) {
  const categoryAliases = {
    soil: "soil-accessories",
    pots: "pots-planters",
    plants: "houseplants",
  };

  const applyCategoryFilter = (category, { highlight = false } = {}) => {
    let visibleCount = 0;

    for (const item of productItems) {
      const matches = category === "all" || item.dataset.category === category;
      item.hidden = !matches;
      item.classList.toggle(
        "is-highlighted",
        highlight && matches && category !== "all",
      );
      if (matches) {
        visibleCount += 1;
      }
    }

    if (resultsCount) {
      resultsCount.textContent =
        visibleCount === 0
          ? `Showing 0 of ${productItems.length} products`
          : `Showing 1–${visibleCount} of ${productItems.length} products`;
    }
  };

  const params = new URLSearchParams(window.location.search);
  const requestedRaw = params.get("category");

  if (requestedRaw) {
    const normalized =
      categoryAliases[requestedRaw.toLowerCase()] ?? requestedRaw;
    const validOption = Array.from(categorySelect.options).some(
      (opt) => opt.value === normalized,
    );

    if (validOption) {
      categorySelect.value = normalized;
      applyCategoryFilter(normalized, { highlight: true });

      const firstMatch = Array.from(productItems).find((item) => !item.hidden);
      if (firstMatch) {
        firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  categorySelect.addEventListener("change", () => {
    applyCategoryFilter(categorySelect.value);
  });
}

// === Product details: back link returns to the Plant Doctor result ===
const productDetailBackLinks = document.querySelectorAll(
  ".product-detail__back",
);
const previousPage = document.referrer ? new URL(document.referrer) : null;

if (
  previousPage?.origin === window.location.origin &&
  (previousPage.pathname.endsWith("/care-tips.html") ||
    previousPage.pathname.endsWith("/shop.html"))
) {
  for (const link of productDetailBackLinks) {
    if (previousPage.pathname.endsWith("/care-tips.html")) {
      link.textContent = "Back to Plant Doctor";
    }

    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.history.back();
    });
  }
}
