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

async function submitToWeb3Forms(form) {
  const response = await fetch(form.action, {
    method: "POST",
    body: new FormData(form),
    headers: {
      Accept: "application/json",
    },
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Web3Forms returned a non-JSON response (${response.status}).`,
    );
  }

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message || `Web3Forms request failed (${response.status}).`,
    );
  }
}

function handleFormSubmission(form, status, successMessage, beforeSubmit) {
  const submitButton = form.querySelector('button[type="submit"]');
  const initialButtonText = submitButton?.textContent;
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
    contactForm.querySelector(".contact-form__status"),
    "Thanks! Your message has been sent to Ama.",
  );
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
