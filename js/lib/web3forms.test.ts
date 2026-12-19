import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { handleFormSubmission, sendToWeb3Forms } from "./web3forms";

const originalFetch = globalThis.fetch;

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Test fixture is missing ${selector}.`);
  }
  return element;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("Web3Forms submission", () => {
  test("accepts only a successful JSON response", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        }) as Response,
    ) as typeof fetch;

    await expect(sendToWeb3Forms(new FormData())).resolves.toBeUndefined();
  });

  test("rejects an HTTP error even if the JSON says success", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: false,
          status: 500,
          json: async () => ({ success: true }),
        }) as Response,
    ) as typeof fetch;

    await expect(sendToWeb3Forms(new FormData())).rejects.toThrow(
      "Web3Forms request failed (500)",
    );
  });

  test("rejects a JSON response that Web3Forms marks unsuccessful", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({
            success: false,
            message: "Invalid access key",
          }),
        }) as Response,
    ) as typeof fetch;

    await expect(sendToWeb3Forms(new FormData())).rejects.toThrow(
      "Invalid access key",
    );
  });

  test("shows success and runs the sent callback only after acceptance", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        }) as Response,
    ) as typeof fetch;
    document.body.innerHTML = `
      <form>
        <input name="name" value="Ama" required />
        <button type="submit">Send</button>
        <p role="status" hidden></p>
      </form>
    `;
    const form = requireElement<HTMLFormElement>("form");
    const status = requireElement<HTMLElement>("[role=status]");
    const onSent = jest.fn<(sent: FormData) => string>(
      () => "Saved with reference PU-123",
    );

    handleFormSubmission(form, status, "Thanks", undefined, onSent);
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onSent).toHaveBeenCalledTimes(1);
    expect(status.textContent).toBe("Saved with reference PU-123");
  });

  test("shows the retry message and does not run the sent callback after failure", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({ success: false }),
        }) as Response,
    ) as typeof fetch;
    document.body.innerHTML = `
      <form>
        <input name="name" value="Ama" required />
        <button type="submit">Send</button>
        <p role="status" hidden></p>
      </form>
    `;
    const form = requireElement<HTMLFormElement>("form");
    const status = requireElement<HTMLElement>("[role=status]");
    const onSent = jest.fn<(sent: FormData) => string | void>(() => undefined);
    handleFormSubmission(form, status, "Thanks", undefined, onSent);

    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onSent).not.toHaveBeenCalled();
    expect(status.textContent).toContain("couldn't send");
  });
});
