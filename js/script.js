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

const shopSearch = document.querySelector(".shop-search input");
const shopCategory = document.querySelector(
  '.shop-filters select[name="category"]',
);
const shopMinPrice = document.querySelector(
  '.shop-price-range input[name="min-price"]',
);
const shopPriceLabel = document.querySelector(".shop-price-range label span");
const shopResultCount = document.querySelector(".shop-results__count");
const shopEmptyMessage = document.querySelector(".shop-results__empty");
const shopProducts = document.querySelectorAll(".shop-results .product-item");

if (shopProducts.length) {
  if (
    !shopSearch ||
    !shopCategory ||
    !shopMinPrice ||
    !shopPriceLabel ||
    !shopResultCount ||
    !shopEmptyMessage
  ) {
    console.error("Shop search, filter, or results elements are missing.");
  } else {
    const updateShopResults = () => {
      const searchTerm = shopSearch.value.trim().toLocaleLowerCase();
      const selectedCategory = shopCategory.value;
      const minimumPrice = Number(shopMinPrice.value);
      let visibleProductCount = 0;

      shopPriceLabel.textContent = `Price: GH₵ ${minimumPrice}`;

      shopProducts.forEach((product) => {
        const searchableText = [
          product.querySelector(".product-card__title")?.textContent,
          product.querySelector(".product-card__description")?.textContent,
        ]
          .join(" ")
          .toLocaleLowerCase();
        const matchesSearch = searchableText.includes(searchTerm);
        const matchesCategory =
          selectedCategory === "all" ||
          product.dataset.category === selectedCategory;
        const matchesMinimumPrice =
          Number(product.dataset.price) >= minimumPrice;
        const isMatch = matchesSearch && matchesCategory && matchesMinimumPrice;

        product.hidden = !isMatch;
        if (isMatch) {
          visibleProductCount += 1;
        }
      });

      const productLabel = shopProducts.length === 1 ? "product" : "products";
      shopResultCount.textContent = `Showing ${visibleProductCount} of ${shopProducts.length} ${productLabel}`;
      shopEmptyMessage.hidden = visibleProductCount > 0;
    };

    shopSearch.addEventListener("input", updateShopResults);
    shopCategory.addEventListener("change", updateShopResults);
    shopMinPrice.addEventListener("input", updateShopResults);
    updateShopResults();
  }
}

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  const contactFormStatus = contactForm.querySelector(".contact-form__status");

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
