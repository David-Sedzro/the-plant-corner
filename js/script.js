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

const newsletterEmailPattern =
  /^[^\s@]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

document.querySelectorAll(".newsletter-form").forEach((newsletterForm) => {
  const newsletterStatus = newsletterForm.querySelector(
    ".newsletter-form__status",
  );
  const newsletterEmailInput = newsletterForm.querySelector(
    'input[type="email"]',
  );

  if (!newsletterEmailInput) {
    console.error("Newsletter form email input is missing.");
    return;
  }

  const newsletterConsentInput = newsletterForm.querySelector(
    'input[name="consent"]',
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

  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    validateNewsletterEmail();
    validateNewsletterConsent();

    if (!newsletterForm.reportValidity()) {
      return;
    }

    if (!newsletterStatus) {
      console.error("Newsletter form status message is missing.");
      return;
    }

    newsletterStatus.textContent =
      "Thanks for your interest! This demo doesn't send or store your email yet.";
    newsletterStatus.hidden = false;
  });

  newsletterForm.addEventListener("input", () => {
    validateNewsletterEmail();
    validateNewsletterConsent();

    if (newsletterStatus) {
      newsletterStatus.hidden = true;
      newsletterStatus.textContent = "";
    }
  });
});
