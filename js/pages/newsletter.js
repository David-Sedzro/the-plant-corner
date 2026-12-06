const form = document.querySelector("[data-newsletter-form]");

if (form instanceof HTMLFormElement) {
  const submitButton = form.querySelector('button[type="button"]');
  const emailInput = form.querySelector('input[type="email"]');
  const consentCheckbox = form.querySelector('input[type="checkbox"]');
  const status = form.querySelector("[data-newsletter-status]");

  if (
    submitButton instanceof HTMLButtonElement &&
    emailInput instanceof HTMLInputElement &&
    consentCheckbox instanceof HTMLInputElement &&
    status instanceof HTMLElement
  ) {
    const validateAndAnnounce = () => {
      status.textContent = "";

      if (!form.reportValidity()) {
        return;
      }

      status.textContent = "Thank you for subscribing!";
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      validateAndAnnounce();
    });
    submitButton.addEventListener("click", validateAndAnnounce);
    emailInput.addEventListener("input", () => {
      status.textContent = "";
    });
    consentCheckbox.addEventListener("change", () => {
      status.textContent = "";
    });
  }
}
