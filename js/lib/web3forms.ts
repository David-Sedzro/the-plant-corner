// Sends the site's forms to Web3Forms, which emails them to Ama.
import { findElement } from "./page-elements";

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

/** Where every form on the site sends to. */
const web3FormsEndpoint = "https://api.web3forms.com/submit";

/** Sends details to Web3Forms. Throws unless Web3Forms says it accepted them. */
export async function sendToWeb3Forms(details: FormData): Promise<void> {
  const response = await fetch(web3FormsEndpoint, {
    method: "POST",
    body: details,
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

/**
 * Sends the form without leaving the page and shows the result in `status`.
 * `onSent` runs only once Web3Forms has accepted the details, with exactly
 * what was sent. If it returns a message, that is shown instead of `successMessage`.
 */
export function handleFormSubmission(
  form: HTMLFormElement,
  status: HTMLElement | null,
  successMessage: string,
  beforeSubmit?: () => void,
  onSent?: (sent: FormData) => string | void,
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
      const sent = new FormData(form);
      await sendToWeb3Forms(sent);
      status.textContent = onSent?.(sent) ?? successMessage;
      form.reset();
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
