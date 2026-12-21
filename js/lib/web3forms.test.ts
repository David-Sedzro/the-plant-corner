import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { handleFormSubmission } from "./web3forms";

const thanks = "Thanks! Your message has been sent to Ama.";
const failure =
  "We couldn't send your details. Please try again in a moment or call Ama on 0244 000 000.";

const fetchMock = jest.fn<typeof fetch>();

// jsdom has no Response
function reply(body: unknown, status = 200): Response {
  const fake: Pick<Response, "ok" | "status" | "json"> = {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  };
  return fake as Response;
}

function contactForm(): { form: HTMLFormElement; status: HTMLElement } {
  document.body.innerHTML = `
    <form>
      <input name="name" required />
      <input name="phone" required />
      <textarea name="question" required></textarea>
      <button type="submit">Send message</button>
      <p class="contact-form__status" hidden></p>
    </form>
  `;
  const form = document.querySelector("form");
  const status = document.querySelector<HTMLElement>(".contact-form__status");
  if (!form || !status) {
    throw new Error("Contact form markup is incomplete.");
  }
  handleFormSubmission(form, status, thanks);
  return { form, status };
}

function fillIn(form: HTMLFormElement): void {
  const answers = {
    name: "Akosua Mensah",
    phone: "0241234567",
    question: "Do you deliver to Osu?",
  };
  for (const [name, value] of Object.entries(answers)) {
    const field = form.elements.namedItem(name);
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement
    ) {
      field.value = value;
    }
  }
}

// skips jsdom's own required-field check
function pressSend(form: HTMLFormElement): void {
  form.dispatchEvent(new Event("submit", { cancelable: true }));
}

function settle(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("handleFormSubmission", () => {
  test("shows a successful message and clears the form once the message is sent", async () => {
    fetchMock.mockResolvedValue(reply({ success: true }));
    const { form, status } = contactForm();
    fillIn(form);

    pressSend(form);
    await settle();

    expect(status.textContent).toBe(thanks);
    expect(new FormData(form).get("question")).toBe("");
  });

  test("sends nothing when a required field is empty", async () => {
    const { form } = contactForm();

    pressSend(form);
    await settle();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("sends only once when the visitor presses send twice", async () => {
    fetchMock.mockResolvedValue(reply({ success: true }));
    const { form } = contactForm();
    fillIn(form);

    pressSend(form);
    pressSend(form);
    await settle();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("shows an error message when sending fails", async () => {
    fetchMock.mockResolvedValue(
      reply({ success: false, message: "Invalid access key" }),
    );
    const { form, status } = contactForm();
    fillIn(form);

    pressSend(form);
    await settle();

    expect(status.textContent).toBe(failure);
    expect(new FormData(form).get("question")).toBe("Do you deliver to Osu?");
  });
});
