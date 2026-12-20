import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from "@jest/globals";
import {
  canCancelOnline,
  cancelDeadline,
  createPickupReference,
  getPickupRequests,
  pickupRequestsChangeEvent,
  pickupRequestsStorageKey,
  removePickupRequest,
  savePickupRequest,
  startOfDay,
  type PickupRequest,
} from "./pickup-requests";

const validRequest: PickupRequest = {
  reference: "PU-TEST123",
  productId: "snake-plant",
  size: null,
  quantity: 2,
  date: "2026-12-21",
  time: "Morning · 8am–12pm",
  startsAt: 8,
};

describe("pickup request storage and deadlines", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 19, 9));
    localStorage.clear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("returns valid future requests once, soonest first, and excludes expired or malformed entries", () => {
    localStorage.setItem(
      pickupRequestsStorageKey,
      JSON.stringify([
        validRequest,
        {
          ...validRequest,
          reference: "PU-EARLIER-SLOT",
          startsAt: 7,
        },
        { ...validRequest, reference: "PU-LATER", date: "2026-12-22" },
        {
          ...validRequest,
          reference: "PU-SOONER-DATE",
          date: "2026-12-20",
          startsAt: 12,
        },
        { ...validRequest, reference: "PU-EXPIRED", date: "2026-12-18" },
        { ...validRequest, reference: "PU-UNKNOWN", productId: "missing" },
        { ...validRequest, reference: "PU-BAD-QTY", quantity: 0 },
        null,
      ]),
    );

    expect(getPickupRequests().map((request) => request.reference)).toEqual([
      "PU-SOONER-DATE",
      "PU-EARLIER-SLOT",
      "PU-TEST123",
      "PU-LATER",
    ]);
  });

  test("rejects corrupted JSON and non-array storage", () => {
    localStorage.setItem(pickupRequestsStorageKey, "{broken");
    expect(getPickupRequests()).toEqual([]);

    localStorage.setItem(
      pickupRequestsStorageKey,
      JSON.stringify({ data: [] }),
    );
    expect(getPickupRequests()).toEqual([]);
  });

  test("allows cancellation before the slot starts and blocks it at the deadline", () => {
    expect(canCancelOnline(validRequest, new Date(2026, 11, 21, 7, 59))).toBe(
      true,
    );
    expect(canCancelOnline(validRequest, new Date(2026, 11, 21, 8, 0))).toBe(
      false,
    );
    expect(cancelDeadline(validRequest)).toEqual(new Date(2026, 11, 21, 8, 0));
  });

  test("saving adds the request and dispatches a change event with the new list", () => {
    const listener = jest.fn();
    window.addEventListener(pickupRequestsChangeEvent, listener);

    savePickupRequest(validRequest);

    expect(getPickupRequests(new Date(2026, 11, 19))).toEqual([validRequest]);
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(pickupRequestsChangeEvent, listener);
  });

  test("removing a reference changes storage and leaves unrelated requests intact", () => {
    savePickupRequest(validRequest);
    savePickupRequest({
      ...validRequest,
      reference: "PU-KEEP",
      date: "2026-12-22",
    });

    removePickupRequest(validRequest.reference);

    expect(
      getPickupRequests(new Date(2026, 11, 19)).map(
        (request) => request.reference,
      ),
    ).toEqual(["PU-KEEP"]);
  });

  test("creates a reference with the PU prefix and six unambiguous characters", () => {
    expect(createPickupReference()).toMatch(
      /^PU-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/,
    );
  });

  test("builds local-time midnight for a YYYY-MM-DD date", () => {
    expect(startOfDay("2026-12-21")).toEqual(new Date(2026, 11, 21, 0, 0));
  });
});
