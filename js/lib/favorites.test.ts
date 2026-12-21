import { beforeEach, describe, expect, test } from "@jest/globals";
import {
  favoritesChangeEvent,
  getFavoriteProductIds,
  toggleFavoriteProduct,
} from "./favorites";

// key already in returning visitors' browsers
const savedKey = "amas-plant-corner-favorites";

beforeEach(() => {
  localStorage.clear();
});

describe("favorites", () => {
  test("gives an empty list when nothing is saved", () => {
    const favorites = getFavoriteProductIds();

    expect(favorites).toEqual([]);
  });

  test("saves a product to favourites", () => {
    localStorage.setItem(savedKey, JSON.stringify(["money-tree"]));

    toggleFavoriteProduct("snake-plant");

    expect(getFavoriteProductIds()).toEqual(["money-tree", "snake-plant"]);
  });

  test("removes only that product from favourites", () => {
    localStorage.setItem(
      savedKey,
      JSON.stringify(["snake-plant", "money-tree"]),
    );

    toggleFavoriteProduct("snake-plant");

    expect(getFavoriteProductIds()).toEqual(["money-tree"]);
  });

  test("throws an error when the saved list is broken", () => {
    localStorage.setItem(savedKey, JSON.stringify(["snake-plant", 7]));

    expect(() => getFavoriteProductIds()).toThrow(
      "Saved favorites are not a list of product IDs.",
    );
  });

  test("tells the page when favourites change", () => {
    let sentList: unknown;
    window.addEventListener(
      favoritesChangeEvent,
      (event) => {
        sentList = event instanceof CustomEvent ? event.detail : undefined;
      },
      { once: true },
    );

    toggleFavoriteProduct("snake-plant");

    expect(sentList).toEqual(["snake-plant"]);
  });
});
