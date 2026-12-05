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
const shopResultCount = document.querySelector(".shop-results__count");
const shopEmptyMessage = document.querySelector(".shop-results__empty");
const shopProducts = document.querySelectorAll(".shop-results .product-item");

if (shopSearch && shopResultCount && shopEmptyMessage && shopProducts.length) {
  const updateShopResults = () => {
    const searchTerm = shopSearch.value.trim().toLocaleLowerCase();
    let visibleProductCount = 0;

    shopProducts.forEach((product) => {
      const searchableText = [
        product.querySelector(".product-card__title")?.textContent,
        product.querySelector(".product-card__description")?.textContent,
      ]
        .join(" ")
        .toLocaleLowerCase();
      const isMatch = searchableText.includes(searchTerm);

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
  updateShopResults();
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
