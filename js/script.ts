// Ama's Plant Corner — script.ts
import { findElement } from "./lib/page-elements";
import { handleFormSubmission } from "./lib/web3forms";
import {
  getPickupRequests,
  pickupRequestsChangeEvent,
  pickupRequestsStorageKey,
} from "./lib/pickup-requests";

const basketLink = document.querySelector<HTMLAnchorElement>(
  ".site-header__favorites",
);
const basketCount = document.querySelector<HTMLElement>(
  "[data-favorites-nav-count]",
);

/**
 * The basket counts pickup requests only: the things a customer has asked Ama
 * to set aside, like a shop's cart. Saved products (the hearts) are on the
 * same page but are not counted, as on most shop sites.
 */
function updateBasket(): void {
  if (!basketLink || !basketCount) {
    return;
  }

  const pickups = getPickupRequests().length;
  basketCount.textContent = String(pickups);
  basketLink.setAttribute(
    "aria-label",
    `Your basket, ${pickups} ${pickups === 1 ? "pickup request" : "pickup requests"}`,
  );
}

/** Shows the latest count, or "!" if the browser's storage cannot be read. */
function refreshBasket(): void {
  try {
    updateBasket();
  } catch (error) {
    console.error("Unable to read pickup requests for the basket.", error);
    if (basketLink && basketCount) {
      basketCount.textContent = "!";
      basketLink.setAttribute("aria-label", "Your basket, count unavailable");
    }
  }
}

if (basketLink && basketCount) {
  refreshBasket();
  window.addEventListener(pickupRequestsChangeEvent, refreshBasket);

  // Another tab sent or cancelled a request.
  window.addEventListener("storage", (event) => {
    if (event.key === pickupRequestsStorageKey || event.key === null) {
      refreshBasket();
    }
  });
}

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

const contactForm = findElement(".contact-form", HTMLFormElement);

if (contactForm) {
  handleFormSubmission(
    contactForm,
    findElement(".contact-form__status", HTMLElement, contactForm),
    "Thanks! Your message has been sent to Ama.",
  );
}

const newsletterEmailPattern =
  /^[^\s@]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

document.querySelectorAll(".newsletter-form").forEach((newsletterForm) => {
  if (!(newsletterForm instanceof HTMLFormElement)) {
    return;
  }

  const newsletterStatus = findElement(
    ".newsletter-form__status",
    HTMLElement,
    newsletterForm,
  );
  const newsletterEmailInput = findElement(
    'input[type="email"]',
    HTMLInputElement,
    newsletterForm,
  );

  if (!newsletterEmailInput) {
    console.error("Newsletter form email input is missing.");
    return;
  }

  const newsletterConsentInput = findElement(
    'input[name="consent"]',
    HTMLInputElement,
    newsletterForm,
  );

  const validateNewsletterConsent = () => {
    newsletterConsentInput?.setCustomValidity(
      newsletterConsentInput.checked
        ? ""
        : "Tick the box to agree to receive emails from Ama's Plant Corner.",
    );
  };

  validateNewsletterConsent();

  const validateNewsletterEmail = () => {
    const email = newsletterEmailInput.value.trim();
    const isValidDomain = newsletterEmailPattern.test(email);

    newsletterEmailInput.setCustomValidity(
      email && !isValidDomain
        ? "Enter an email address with a dotted domain, like name@example.com."
        : "",
    );
  };

  handleFormSubmission(
    newsletterForm,
    newsletterStatus,
    "Thanks! Your newsletter sign-up request has been sent.",
    () => {
      validateNewsletterEmail();
      validateNewsletterConsent();
    },
  );

  newsletterForm.addEventListener("input", () => {
    validateNewsletterEmail();
    validateNewsletterConsent();
  });
});
