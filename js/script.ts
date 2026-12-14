// Ama's Plant Corner — script.ts
import { findElement } from "./lib/page-elements";
import { favoritesStorageKey, getFavoriteProductIds } from "./lib/favorites";

const favoritesLink = document.querySelector<HTMLAnchorElement>(
  ".site-header__favorites",
);
const favoritesNavCount = document.querySelector<HTMLElement>(
  "[data-favorites-nav-count]",
);

function isFavoriteIdList(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.every((productId: unknown) => typeof productId === "string")
  );
}

function updateFavoritesNavigation(favoriteIds: readonly string[]): void {
  if (!favoritesLink || !favoritesNavCount) {
    return;
  }

  favoritesNavCount.textContent = String(favoriteIds.length);
  const productLabel = favoriteIds.length === 1 ? "product" : "products";
  favoritesLink.setAttribute(
    "aria-label",
    `Favorites, ${favoriteIds.length} ${productLabel}`,
  );
}

function showFavoritesNavigationError(error: unknown): void {
  console.error("Unable to read favorites for the navigation.", error);
  if (favoritesLink && favoritesNavCount) {
    favoritesNavCount.textContent = "!";
    favoritesLink.setAttribute("aria-label", "Favorites count unavailable");
  }
}

if (favoritesLink && favoritesNavCount) {
  try {
    updateFavoritesNavigation(getFavoriteProductIds());
  } catch (error) {
    showFavoritesNavigationError(error);
  }

  window.addEventListener("favoriteschange", (event) => {
    if (event instanceof CustomEvent && isFavoriteIdList(event.detail)) {
      updateFavoritesNavigation(event.detail);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== favoritesStorageKey && event.key !== null) {
      return;
    }

    try {
      updateFavoritesNavigation(getFavoriteProductIds());
    } catch (error) {
      showFavoritesNavigationError(error);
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

// Web3Forms is outside our code, so its reply is checked before it is trusted.
function readWeb3FormsReply(reply: unknown): {
  success: boolean;
  message: string | undefined;
} {
  if (typeof reply !== "object" || reply === null) {
    return { success: false, message: undefined };
  }
  return {
    success: "success" in reply && reply.success === true,
    message:
      "message" in reply && typeof reply.message === "string"
        ? reply.message
        : undefined,
  };
}

const contactForm = findElement(".contact-form", HTMLFormElement);

async function submitToWeb3Forms(form: HTMLFormElement): Promise<void> {
  const response = await fetch(form.action, {
    method: "POST",
    body: new FormData(form),
    headers: {
      Accept: "application/json",
    },
  });
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Web3Forms returned a non-JSON response (${response.status}).`,
    );
  }

  const reply = readWeb3FormsReply(result);
  if (!response.ok || !reply.success) {
    throw new Error(
      reply.message || `Web3Forms request failed (${response.status}).`,
    );
  }
}

function handleFormSubmission(
  form: HTMLFormElement,
  status: HTMLElement | null,
  successMessage: string,
  beforeSubmit?: () => void,
): void {
  const submitButton = findElement(
    'button[type="submit"]',
    HTMLButtonElement,
    form,
  );
  const initialButtonText = submitButton?.textContent ?? "";
  let isSubmitting = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!status) {
      console.error("Form status message is missing.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    beforeSubmit?.();

    if (!form.reportValidity()) {
      return;
    }

    isSubmitting = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
      submitButton.textContent = "Sending…";
    }
    status.textContent = "Sending your details...";
    status.hidden = false;

    try {
      await submitToWeb3Forms(form);
      form.reset();
      status.textContent = successMessage;
    } catch (error) {
      console.error("Form submission failed:", error);
      status.textContent =
        "We couldn't send your details. Please try again in a moment or call Ama on 0244 000 000.";
    } finally {
      isSubmitting = false;
      status.hidden = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = initialButtonText;
      }
    }
  });

  form.addEventListener("input", () => {
    if (status) {
      status.hidden = true;
      status.textContent = "";
    }
  });
}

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
