// The pickup requests a customer has sent from this browser, so they can see
// and cancel them on the basket page (favorites.html). There is no server, so this list
// only knows what was sent from here: never whether Ama has confirmed it.
import { products } from "../data/products";
import type { ProductId } from "../types/catalogue";

export const pickupRequestsStorageKey = "amas-plant-corner-pickup-requests";

/** Sends pickup requests and cancellations to Ama's inbox for them (Web3Forms keys are public by design). */
export const pickupAccessKey = "0917be84-127c-4ba1-8ed9-0ea56cc8067e";

/** Fired on window, with the new list as its detail, whenever the list changes. */
export const pickupRequestsChangeEvent = "pickuprequestschange";

/**
 * One request as this browser remembers it. No name or phone number: those
 * went to Ama by email, and are not left behind in the browser.
 */
export type PickupRequest = {
  /** Also in Ama's email, so she can match a cancellation to the request. */
  readonly reference: string;
  readonly productId: ProductId;
  /** "Medium · GH₵ 25", or null when the product comes in one size. */
  readonly size: string | null;
  readonly quantity: number;
  /** The pickup day, YYYY-MM-DD in the customer's time zone. */
  readonly date: string;
  /** "Morning · 8am–12pm", as Ama read it. */
  readonly time: string;
  /** The hour that time starts (24-hour clock). Cancelling online stops then. */
  readonly startsAt: number;
};

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isProductId(value: unknown): value is ProductId {
  return products.some((product) => product.id === value);
}

/** Storage holds whatever was written there, so each saved request is checked field by field. */
function readSavedRequest(saved: unknown): PickupRequest | null {
  if (typeof saved !== "object" || saved === null) return null;
  if (
    !("reference" in saved) ||
    typeof saved.reference !== "string" ||
    !("productId" in saved) ||
    !isProductId(saved.productId) ||
    !("size" in saved) ||
    !(saved.size === null || typeof saved.size === "string") ||
    !("quantity" in saved) ||
    typeof saved.quantity !== "number" ||
    !Number.isInteger(saved.quantity) ||
    saved.quantity < 1 ||
    !("date" in saved) ||
    typeof saved.date !== "string" ||
    !datePattern.test(saved.date) ||
    !("time" in saved) ||
    typeof saved.time !== "string" ||
    !("startsAt" in saved) ||
    typeof saved.startsAt !== "number"
  ) {
    return null;
  }
  return {
    reference: saved.reference,
    productId: saved.productId,
    size: saved.size,
    quantity: saved.quantity,
    date: saved.date,
    time: saved.time,
    startsAt: saved.startsAt,
  };
}

/** A date as YYYY-MM-DD in the visitor's own time zone, the format a date input uses. */
export function dateInputValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Midnight at the start of a YYYY-MM-DD day, in the visitor's time zone. */
export function startOfDay(date: string): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** A request is shown until its pickup day is over. */
function isStillDue(request: PickupRequest, now: Date): boolean {
  return request.date >= dateInputValue(now);
}

/** When cancelling online stops: the moment the chosen time starts. */
export function cancelDeadline(request: PickupRequest): Date {
  const deadline = startOfDay(request.date);
  deadline.setHours(request.startsAt);
  return deadline;
}

export function canCancelOnline(request: PickupRequest, now: Date): boolean {
  return now < cancelDeadline(request);
}

/**
 * The requests whose pickup day has not passed, soonest first. Anything in
 * storage that is not a valid request is left out. Throws if storage cannot be read.
 */
export function getPickupRequests(now = new Date()): PickupRequest[] {
  const savedText = localStorage.getItem(pickupRequestsStorageKey);
  if (savedText === null) return [];

  let saved: unknown;
  try {
    saved = JSON.parse(savedText);
  } catch {
    return [];
  }
  if (!Array.isArray(saved)) return [];
  // Array.isArray only says "some array", so keep the items as unknown.
  const items: readonly unknown[] = saved;

  return items
    .flatMap((item) => {
      const request = readSavedRequest(item);
      return request && isStillDue(request, now) ? [request] : [];
    })
    .sort((a, b) =>
      a.date === b.date ? a.startsAt - b.startsAt : a.date < b.date ? -1 : 1,
    );
}

function saveList(requests: readonly PickupRequest[]): void {
  localStorage.setItem(pickupRequestsStorageKey, JSON.stringify(requests));
  window.dispatchEvent(
    new CustomEvent(pickupRequestsChangeEvent, { detail: requests }),
  );
}

/** Adds a request that Ama's inbox has accepted. Past requests are cleared out at the same time. */
export function savePickupRequest(request: PickupRequest): void {
  saveList([...getPickupRequests(), request]);
}

export function removePickupRequest(reference: string): void {
  saveList(
    getPickupRequests().filter((request) => request.reference !== reference),
  );
}

/** A short code Ama and the customer can both read out on the phone, such as "PU-7K2Q9F". */
export function createPickupReference(): string {
  // No 0/O or 1/I, so it cannot be misread.
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = crypto.getRandomValues(new Uint32Array(6));
  return `PU-${Array.from(random, (value) => letters.charAt(value % letters.length)).join("")}`;
}
