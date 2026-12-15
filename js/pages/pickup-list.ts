// "Your pickup requests" on the basket page (favorites.html): the requests sent from this
// browser, until their pickup day is over, each with a way to cancel it.
import { findProduct, imageUrl } from "../lib/product-catalog";
import { createTextElement, findElement } from "../lib/page-elements";
import {
  canCancelOnline,
  cancelDeadline,
  dateInputValue,
  getPickupRequests,
  pickupAccessKey,
  pickupRequestsChangeEvent,
  pickupRequestsStorageKey,
  removePickupRequest,
  startOfDay,
  type PickupRequest,
} from "../lib/pickup-requests";
import { sendToWeb3Forms } from "../lib/web3forms";

/** Same number as the contact page and the form errors. */
const shopPhone = "0244 000 000";

/** "Friday 18 December". */
function dayText(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** 8 → "8am", 12 → "12pm", 16 → "4pm". */
function hourText(hour: number): string {
  if (hour === 12) return "12pm";
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

/** One line such as "Pickup date: Tuesday 15 December", with the label in bold. */
function labelledDetail(label: string, value: string): HTMLParagraphElement {
  const line = createTextElement("p", "pickup-card__detail");
  line.append(
    createTextElement("span", "pickup-card__label", `${label}:`),
    ` ${value}`,
  );
  return line;
}

/** Tells Ama by email, then forgets the request. Throws if the email could not be sent. */
async function cancelRequest(
  request: PickupRequest,
  productName: string,
): Promise<void> {
  const details = new FormData();
  details.set("access_key", pickupAccessKey);
  details.set(
    "subject",
    `Pickup cancelled: ${productName} (${request.reference})`,
  );
  details.set("reference", request.reference);
  details.set("product", productName);
  if (request.size) details.set("size", request.size);
  details.set("quantity", String(request.quantity));
  details.set("pickup_date", request.date);
  details.set("pickup_time", request.time);
  details.set(
    "message",
    "The customer cancelled this pickup request on the website, so there is no need to set it aside.",
  );
  await sendToWeb3Forms(details);
  removePickupRequest(request.reference);
}

function setUpPickupList(): void {
  // Only the basket page has the list.
  const section = findElement("[data-pickup-list]", HTMLElement);
  if (!section) return;
  const list = findElement(".pickup-list__items", HTMLUListElement, section);
  const status = findElement("[data-pickup-status]", HTMLElement);
  const count = findElement("[data-pickup-count]", HTMLElement, section);
  if (!list || !status || !count) {
    console.error("Pickup request list elements are missing.");
    return;
  }

  // Requests whose cancellation is on its way, so a redraw cannot offer the button again.
  const cancelling = new Set<string>();

  const showStatus = (message: string): void => {
    status.textContent = message;
    status.hidden = false;
  };

  const createCard = (request: PickupRequest, now: Date): HTMLLIElement => {
    const card = createTextElement("li", "pickup-card");
    // The id was checked when the request was read, so the product exists.
    const product = findProduct(request.productId);
    const name = product?.name ?? request.productId;

    if (product) {
      // Empty alt: the product's name is written right next to it.
      const image = document.createElement("img");
      image.src = imageUrl(product.photo.src);
      image.alt = "";
      image.className = "pickup-card__image";
      image.loading = "lazy";
      card.append(image);
    }

    const body = createTextElement("div", "pickup-card__body");
    // A heading per request, so screen reader users can jump between them.
    const heading = createTextElement("h3", "pickup-card__heading");
    const link = createTextElement("a", "pickup-card__name", name);
    link.href = `product-details.html#${request.productId}`;
    heading.append(link);

    const pickupDay = startOfDay(request.date);
    const isToday = request.date === dateInputValue(now);
    const what = [request.size, `Quantity ${request.quantity}`].filter(
      (part) => part !== null,
    );

    // The name is read first; CSS shows the state label above it.
    body.append(
      heading,
      createTextElement(
        "p",
        "pickup-card__state",
        isToday ? "Pickup today" : "Sent to Ama",
      ),
      createTextElement("p", "pickup-card__detail", what.join(" · ")),
      // Day and time on their own lines, so neither breaks in the middle on a phone.
      labelledDetail("Pickup date", dayText(pickupDay)),
      labelledDetail("Pickup time", request.time),
      createTextElement(
        "p",
        "pickup-card__reference",
        `Reference ${request.reference}`,
      ),
    );

    // Its own row, so on a phone the button can run the full width of the card.
    const actions = createTextElement("div", "pickup-card__actions");
    if (canCancelOnline(request, now)) {
      const deadline = cancelDeadline(request);
      const deadlineText = `You can cancel until ${hourText(deadline.getHours())} on ${dayText(deadline)}.`;
      const cancelButton = createTextElement(
        "button",
        "btn btn--outline pickup-card__cancel",
        "Cancel request",
      );
      cancelButton.type = "button";
      const setBusy = (busy: boolean): void => {
        cancelButton.disabled = busy;
        cancelButton.toggleAttribute("aria-busy", busy);
        cancelButton.textContent = busy ? "Cancelling…" : "Cancel request";
      };
      setBusy(cancelling.has(request.reference));
      cancelButton.setAttribute(
        "aria-label",
        // Starts with the button's own words, so speech users can say "Cancel request" (WCAG 2.5.3).
        `Cancel request for ${name}`,
      );
      cancelButton.addEventListener("click", async () => {
        // The time may have started since the page was drawn.
        if (!canCancelOnline(request, new Date())) {
          render();
          showStatus(
            `It's too late to cancel ${name} online. If you can't come, call Ama on ${shopPhone}.`,
          );
          return;
        }
        if (
          !window.confirm(
            `Cancel your pickup request for ${name} on ${dayText(pickupDay)}?`,
          )
        ) {
          return;
        }

        cancelling.add(request.reference);
        setBusy(true);
        try {
          await cancelRequest(request, name);
          showStatus(`Your pickup request for ${name} is cancelled.`);
          // The card is gone, so move focus to the message instead of losing it.
          status.focus();
        } catch (error) {
          console.error("Unable to cancel the pickup request.", error);
          setBusy(false);
          showStatus(
            `We couldn't cancel ${name} just now. Please try again in a moment, or call Ama on ${shopPhone}.`,
          );
        } finally {
          cancelling.delete(request.reference);
        }
      });
      actions.append(
        createTextElement("p", "pickup-card__note", deadlineText),
        cancelButton,
      );
    } else {
      actions.append(
        createTextElement(
          "p",
          "pickup-card__note",
          `It's too late to cancel online. If you can't come, call Ama on ${shopPhone}.`,
        ),
      );
    }

    card.append(body, actions);
    return card;
  };

  // What the cards show depends on the list and on the clock. Redrawing only
  // when that changes keeps keyboard focus on a button between minutes.
  let drawn = "";

  const render = (): void => {
    let requests: PickupRequest[];
    try {
      requests = getPickupRequests();
    } catch (error) {
      console.error("Unable to read pickup requests.", error);
      section.hidden = true;
      showStatus(
        "Your pickup requests could not be loaded in this browser. Check your browser storage settings and try again.",
      );
      return;
    }
    const now = new Date();
    const today = dateInputValue(now);
    const toDraw = JSON.stringify(
      requests.map((request) => [
        request.reference,
        request.date === today,
        canCancelOnline(request, now),
      ]),
    );
    if (toDraw === drawn) return;
    drawn = toDraw;

    list.replaceChildren(
      ...requests.map((request) => createCard(request, now)),
    );
    count.textContent = String(requests.length);
    section.hidden = requests.length === 0;
  };

  window.addEventListener(pickupRequestsChangeEvent, render);
  // Another tab sent or cancelled one.
  window.addEventListener("storage", (event) => {
    if (event.key === pickupRequestsStorageKey || event.key === null) render();
  });
  // The clock moves while the page is open: a cancel time can pass, or a pickup day end.
  window.setInterval(render, 60_000);
  render();
}

setUpPickupList();
