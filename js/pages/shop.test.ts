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

async function openProductPageWithUnknownId(): Promise<void> {
  document.body.innerHTML = `<div id="product-detail"></div>`;
  window.history.replaceState(
    null,
    "",
    "product-details.html?id=removed-plant#removed-plant",
  );
  Element.prototype.scrollIntoView = () => {};
  jest.unstable_mockModule("../lib/product-catalog", () => ({
    ...catalog,
    imageUrl: (path: string) => path,
    findProduct: () => undefined,
  }));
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

function heartLabel(id: string): string | null | undefined {
  return document
    .getElementById(id)
    ?.querySelector(".favorite-toggle")
    ?.getAttribute("aria-label");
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

  test("links the Snake Plant card to its product detail", async () => {
    await openShop();

    const productLink = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".product-card__body a"),
    ).find(
      (link) =>
        link.getAttribute("aria-label") === "View details for Snake Plant",
    );

    expect(productLink?.getAttribute("href")).toBe(
      "product-details.html#snake-plant",
    );
  });
});

// shop.html: what assistive technology gets from each product card
describe("product card accessibility", () => {
  // Snake Plant saved, Money Tree not
  test("names the favourite button to add or remove its plant", async () => {
    localStorage.clear();
    await openShop();

    toggleFavoriteProduct("snake-plant");

    expect([heartLabel("snake-plant"), heartLabel("money-tree")]).toEqual([
      "Remove Snake Plant from favorites",
      "Add Money Tree to favorites",
    ]);
  });

  // each card's alt attribute against photo.alt in products.ts
  test("uses the product's alt text for each card image", async () => {
    await openShop();

    const photos = data.products.map(
      (product) =>
        document.getElementById(product.id)?.querySelector("img")?.alt,
    );

    expect(photos).toEqual(data.products.map((product) => product.photo.alt));
  });

  // Snake Plant card: h2 title, link aria-label, aria-hidden heart icon
  test("marks the name as a heading, names the link and hides the heart icon", async () => {
    await openShop();

    const card = pagePart("#snake-plant");

    expect({
      heading: card.querySelector("h2")?.textContent,
      link: card
        .querySelector(".product-card__body a")
        ?.getAttribute("aria-label"),
      heartIcon: card
        .querySelector(".favorite-toggle svg")
        ?.getAttribute("aria-hidden"),
    }).toEqual({
      heading: "Snake Plant",
      link: "View details for Snake Plant",
      heartIcon: "true",
    });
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

  test("includes products priced exactly at the minimum", async () => {
    await openShop();

    setFilter('input[name="min-price"]', "15");

    expect(shownProducts()).toEqual([
      "Snake Plant",
      "Money Tree",
      "Poinsettia",
      "Tall Fiddle-Leaf Fig",
      "Pots & Planters",
    ]);
  });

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
  test("shows a recoverable fallback for an unknown or removed product ID", async () => {
    await openProductPageWithUnknownId();

    const root = pagePart("#product-detail");
    expect(root.textContent).toContain(
      "Choose a product from the shop to see its details.",
    );
    expect(document.querySelector(".product-detail")).toBeNull();

    const backLink = root.querySelector<HTMLAnchorElement>(
      ".product-detail__back",
    );
    expect(backLink?.textContent).toBe("Back to shop");
    expect(backLink?.getAttribute("href")).toBe("shop.html");
  });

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
