import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { toggleFavoriteProduct } from "../lib/favorites";

// import.meta.env only exists under Vite
const catalog = await import("../lib/product-catalog");
jest.unstable_mockModule("../lib/product-catalog", () => ({
  ...catalog,
  imageUrl: (path: string) => path,
}));

const savedKey = "amas-plant-corner-favorites";

async function openSavedPage(saved?: readonly unknown[]): Promise<void> {
  document.body.innerHTML = `
    <section data-favorites-page>
      <p data-favorites-count></p>
      <p data-favorites-status hidden></p>
      <div class="product-grid"></div>
      <div data-favorites-empty hidden>No saved products yet.</div>
    </section>
  `;
  localStorage.clear();
  if (saved) {
    localStorage.setItem(savedKey, JSON.stringify(saved));
  }
  // shop.ts sets the page up when it loads
  jest.resetModules();
  await import("./shop");
}

function shownProducts(): string[] {
  return [...document.querySelectorAll(".product-card__title")].map(
    (title) => title.textContent ?? "",
  );
}

function pagePart(selector: string): HTMLElement {
  const part = document.querySelector<HTMLElement>(selector);
  if (!part) {
    throw new Error(`Missing ${selector}`);
  }
  return part;
}

beforeEach(() => {
  jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("saved products page", () => {
  test("shows a card for each saved product", async () => {
    await openSavedPage(["snake-plant", "money-tree"]);

    expect(shownProducts()).toEqual(["Snake Plant", "Money Tree"]);
    expect(pagePart("[data-favorites-count]").textContent).toBe(
      "2 products saved",
    );
  });

  test("shows a message when nothing is saved", async () => {
    await openSavedPage();

    expect(shownProducts()).toEqual([]);
    expect(pagePart("[data-favorites-empty]").hidden).toBe(false);
  });

  test("shows an error message when the saved list is broken", async () => {
    await openSavedPage(["snake-plant", 7]);

    const status = pagePart("[data-favorites-status]");
    expect(status.hidden).toBe(false);
    expect(status.textContent).toBe(
      "Favorites could not be loaded or saved in this browser. Check your browser storage settings and try again.",
    );
  });

  test("leaves out a saved product the shop no longer sells", async () => {
    await openSavedPage(["tall-monstera", "snake-plant"]);

    expect(shownProducts()).toEqual(["Snake Plant"]);
  });

  test("removes a product's card when it is unsaved", async () => {
    await openSavedPage(["snake-plant", "money-tree"]);

    toggleFavoriteProduct("snake-plant");

    expect(shownProducts()).toEqual(["Money Tree"]);
  });
});
