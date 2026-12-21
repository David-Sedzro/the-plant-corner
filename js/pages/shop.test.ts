import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { toggleFavoriteProduct } from "../lib/favorites";
import type { Plant } from "../types/catalogue";

// import.meta.env only exists under Vite
const catalog = await import("../lib/product-catalog");
jest.unstable_mockModule("../lib/product-catalog", () => ({
  ...catalog,
  imageUrl: (path: string) => path,
}));

const data = await import("../data/products");

const savedKey = "amas-plant-corner-favorites";

// real plant from products.ts
function shopPlant(id: string): Plant {
  const product = data.products.find((entry) => entry.id === id);
  if (product?.category !== "houseplants") {
    throw new Error(`Missing plant ${id}`);
  }
  return product;
}

async function openSavedPage(
  saved?: readonly unknown[],
  changed: readonly Plant[] = [],
): Promise<void> {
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
  // Ama's edits to products, if any
  jest.unstable_mockModule("../data/products", () => ({
    ...data,
    products: data.products.map(
      (product) => changed.find((plant) => plant.id === product.id) ?? product,
    ),
  }));
  // shop.ts sets the page up when it loads
  jest.resetModules();
  await import("./shop");
}

async function openShop(): Promise<void> {
  document.body.innerHTML = `
    <div class="shop-filters"><select name="category"></select></div>
    <div class="shop-price-range">
      <label><span></span><input type="range" name="min-price" /></label>
    </div>
    <p class="shop-results__count"></p>
    <label class="shop-search"><input type="search" /></label>
    <div class="shop-results"><div class="products"></div></div>
    <div class="shop-results__empty" hidden>No products match your criteria.</div>
  `;
  jest.resetModules();
  await import("./shop");
}

function shownProducts(): string[] {
  return [
    ...document.querySelectorAll(
      ".product-card:not([hidden]) .product-card__title",
    ),
  ].map((title) => title.textContent ?? "");
}

function setFilter(selector: string, value: string): void {
  const filter = document.querySelector(selector);
  if (!(
    filter instanceof HTMLInputElement || filter instanceof HTMLSelectElement
  )) {
    throw new Error(`Missing ${selector}`);
  }
  filter.value = value;
  filter.dispatchEvent(
    new Event(filter instanceof HTMLSelectElement ? "change" : "input"),
  );
}

function pagePart(selector: string): HTMLElement {
  const part = document.querySelector<HTMLElement>(selector);
  if (!part) {
    throw new Error(`Missing ${selector}`);
  }
  return part;
}

async function openProductPage(plant: Plant): Promise<void> {
  document.body.innerHTML = `<div id="product-detail"></div>`;
  window.location.hash = plant.id;
  // jsdom has no scrollIntoView
  Element.prototype.scrollIntoView = () => {};
  jest.unstable_mockModule("../lib/product-catalog", () => ({
    ...catalog,
    imageUrl: (path: string) => path,
    // the link opens this plant, stock flag included
    findProduct: (id: string) =>
      id === plant.id ? plant : catalog.findProduct(id),
  }));
  // shop.ts sets the page up when it loads
  jest.resetModules();
  await import("./shop");
}

function reserveButton(): HTMLButtonElement | undefined {
  return [...document.querySelectorAll("button")].find(
    (button) => button.textContent === "Reserve for pickup",
  );
}

function stockOf(id: string): string | null | undefined {
  return document.getElementById(id)?.querySelector(".product-card__stock")
    ?.textContent;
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

  test("removes a product's card when it is unsaved", async () => {
    await openSavedPage(["snake-plant", "money-tree"]);

    toggleFavoriteProduct("snake-plant");

    expect(shownProducts()).toEqual(["Money Tree"]);
  });
});

// favorites.html: the card the shop grid also uses
describe("product card", () => {
  test("shows the right stock badge for each kind of product", async () => {
    const saved = [
      "snake-plant",
      "money-tree",
      "poinsettia",
      "tall-fiddle-leaf-fig",
    ];
    await openSavedPage(saved, [
      {
        ...shopPlant("snake-plant"),
        availability: { kind: "regular", inStockThisWeek: false },
      },
      {
        ...shopPlant("poinsettia"),
        availability: {
          kind: "seasonal",
          season: "dry-season",
          inStockThisWeek: false,
        },
      },
      {
        ...shopPlant("tall-fiddle-leaf-fig"),
        availability: { kind: "one-off", sold: true },
      },
    ]);

    expect(shownProducts()).toEqual([
      "Snake Plant",
      "Money Tree",
      "Poinsettia",
      "Tall Fiddle-Leaf Fig",
    ]);
    expect(saved.map(stockOf)).toEqual([
      "Out of stock",
      "In stock",
      "Out of stock",
      "Sold",
    ]);
  });
});

// shop.html: search, category and minimum price filters
describe("shop filters", () => {
  test("shows only products matching the search and category", async () => {
    await openShop();

    setFilter(".shop-search input", "Plant");
    setFilter('select[name="category"]', "houseplants");

    expect(shownProducts()).toEqual([
      "Snake Plant",
      "Money Tree",
      "Poinsettia",
    ]);
  });
  // test if the price filter returns the correct products based on the price
  test("shows only products at or above the minimum price", async () => {
    await openShop();
    setFilter('input[name="min-price"]', "30");

    setFilter('input[name="min-price"]', "20");

    expect(shownProducts()).toEqual([
      "Snake Plant",
      "Poinsettia",
      "Tall Fiddle-Leaf Fig",
    ]);
  });

  //test what the user see when their filter does not return any products or match their search criteria
  test("shows a message when nothing matches", async () => {
    await openShop();

    setFilter(".shop-search input", "cactus");

    expect(pagePart(".shop-results__empty").hidden).toBe(false);
    expect(pagePart(".shop-results__count").textContent).toBe(
      "Showing 0 of 6 products",
    );
  });
});

// product-details.html: offering "Reserve for pickup" only when Ama has the product
describe("product page", () => {
  test("shows the reserve button for a product in stock", async () => {
    // no pickup dialog on this test page
    jest.spyOn(console, "error").mockImplementation(() => {});
    await openProductPage(shopPlant("money-tree"));

    expect(reserveButton()).toBeDefined();
  });

  test("hides the reserve button for a product out of stock", async () => {
    await openProductPage({
      ...shopPlant("money-tree"),
      availability: { kind: "regular", inStockThisWeek: false },
    });

    expect(reserveButton()).toBeUndefined();
  });

  test("hides the reserve button for a sold product", async () => {
    await openProductPage({
      ...shopPlant("tall-fiddle-leaf-fig"),
      availability: { kind: "one-off", sold: true },
    });

    expect(reserveButton()).toBeUndefined();
  });
});
