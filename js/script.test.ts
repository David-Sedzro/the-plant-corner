import { beforeEach, describe, expect, jest, test } from "@jest/globals";

const fetchMock = jest.fn<typeof fetch>();

// jsdom has no Response
function reply(body: unknown): Response {
  const fake: Pick<Response, "ok" | "status" | "json"> = {
    ok: true,
    status: 200,
    json: () => Promise.resolve(body),
  };
  return fake as Response;
}

async function openNewsletter(): Promise<HTMLFormElement> {
  document.body.innerHTML = `
    <form class="newsletter-form">
      <input name="email" type="email" required />
      <input name="consent" type="checkbox" required />
      <button type="submit">Subscribe</button>
      <p class="newsletter-form__status" hidden></p>
    </form>
  `;
  // script.ts sets the form up when it loads
  jest.resetModules();
  await import("./script");
  const form = document.querySelector("form");
  if (!form) {
    throw new Error("Missing newsletter form");
  }
  return form;
}

function signUp(form: HTMLFormElement, email: string, agreed = true): void {
  const emailInput = form.elements.namedItem("email");
  const consent = form.elements.namedItem("consent");
  if (
    !(emailInput instanceof HTMLInputElement) ||
    !(consent instanceof HTMLInputElement)
  ) {
    throw new Error("Missing newsletter fields");
  }
  emailInput.value = email;
  consent.checked = agreed;
  form.dispatchEvent(new Event("submit", { cancelable: true }));
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(reply({ success: true }));
  globalThis.fetch = fetchMock;
});

// every page footer: newsletter sign-up checks
describe("newsletter form", () => {
  test("does not send an email without a dotted domain", async () => {
    const form = await openNewsletter();

    signUp(form, "ama@gmail");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("sends a valid sign-up", async () => {
    const form = await openNewsletter();

    signUp(form, "akosua.mensah@gmail.com.gh");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("does not send until consent is checked", async () => {
    const form = await openNewsletter();

    signUp(form, "akosua.mensah@gmail.com", false);

    const consent = form.elements.namedItem("consent");
    if (!(consent instanceof HTMLInputElement)) {
      throw new Error("Missing newsletter consent");
    }
    expect(consent.validationMessage).toBe(
      "Tick the box to agree to receive emails from Ama's Plant Corner.",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
