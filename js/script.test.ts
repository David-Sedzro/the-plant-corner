import { afterEach, describe, expect, jest, test } from "@jest/globals";

const originalFetch = globalThis.fetch;

function requireElement<T extends Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Test fixture is missing ${selector}.`);
  }
  return element;
}

function setUpNewsletterForm(): void {
  document.body.innerHTML = `
    <form class="newsletter-form">
      <input type="email" name="email" required />
      <input type="checkbox" name="consent" required />
      <button type="submit">Subscribe</button>
      <p class="newsletter-form__status" role="status" hidden></p>
    </form>
  `;
}

async function loadPageScript(): Promise<void> {
  jest.resetModules();
  await import("./script");
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("newsletter validation", () => {
  test("does not submit an email without a dotted domain", async () => {
    setUpNewsletterForm();
    await loadPageScript();

    const form = requireElement<HTMLFormElement>(".newsletter-form");
    const email = requireElement<HTMLInputElement>('input[type="email"]', form);
    const consent = requireElement<HTMLInputElement>(
      'input[name="consent"]',
      form,
    );
    email.value = "shopper@localhost";
    consent.checked = true;
    globalThis.fetch = jest.fn() as typeof fetch;

    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    expect(email.validationMessage).toBe(
      "Enter an email address with a dotted domain, like name@example.com.",
    );
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  test("does not submit a valid email until newsletter consent is checked", async () => {
    setUpNewsletterForm();
    await loadPageScript();

    const form = requireElement<HTMLFormElement>(".newsletter-form");
    const email = requireElement<HTMLInputElement>('input[type="email"]', form);
    const consent = requireElement<HTMLInputElement>(
      'input[name="consent"]',
      form,
    );
    email.value = "shopper@example.com";
    consent.checked = false;
    globalThis.fetch = jest.fn() as typeof fetch;

    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );

    expect(consent.validationMessage).toBe(
      "Tick the box to agree to receive emails from Ama's Plant Corner.",
    );
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  test("submits a dotted-domain email after consent and reports success", async () => {
    setUpNewsletterForm();
    await loadPageScript();

    const form = requireElement<HTMLFormElement>(".newsletter-form");
    const email = requireElement<HTMLInputElement>('input[type="email"]', form);
    const consent = requireElement<HTMLInputElement>(
      'input[name="consent"]',
      form,
    );
    const status = requireElement<HTMLElement>(
      ".newsletter-form__status",
      form,
    );
    email.value = "shopper@example.com";
    consent.checked = true;
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        }) as Response,
    ) as typeof fetch;

    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(status.textContent).toBe(
      "Thanks! Your newsletter sign-up request has been sent.",
    );
  });
});
