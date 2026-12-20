import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { categories, products } from "../data/products";
import { startingPrice } from "../lib/product-catalog";
import type { Product } from "../types/catalogue";

function requireElement<T extends Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Test fixture is missing ${selector}.`);
  }
  return element;
}

function setUpShopPage(): void {
  document.body.innerHTML = `
    <section class="shop-results">
      <aside class="shop-filters">
        <select name="category"></select>
      </aside>
      <div class="shop-price-range">
        <label><span></span><input type="range" name="min-price" /></label>
      </div>
      <p class="shop-results__count"></p>
      <label class="shop-search">
        <input type="search" name="search" />
      </label>
      <div class="products"></div>
      <div class="shop-results__empty" hidden>No matching products.</div>
    </section>
  `;
}

async function loadShopPage(): Promise<void> {
  jest.resetModules();
  jest.unstable_mockModule("../lib/product-catalog", () => ({
    categories,
    categoryName: (id: string) =>
      categories.find((category) => category.id === id)?.name ?? id,
    findProduct: (id: string) => products.find((product) => product.id === id),
    formatPrice: (cedis: number) => `GH₵ ${cedis}`,
    imageUrl: (path: string) => `/${path.replace(/^\/+/, "")}`,
    isInSeasonNow: () => false,
    isOnlyOneAvailable: (availability: Product["availability"]) =>
      availability.kind === "one-off" && !availability.sold,
    plantFacts: () => [],
    plantSeasons: () => [],
    priceLabel: (product: Product) => `GH₵ ${startingPrice(product)}`,
    startingPrice,
    stockBadge: () => ({ text: "In stock", available: true }),
    stockNote: () => "In the shop this week.",
  }));
  jest.unstable_mockModule("../lib/favorites", () => ({
    favoritesChangeEvent: "favoriteschange",
    favoritesStorageKey: "amas-plant-corner-favorites",
    getFavoriteProductIds: () => [],
    toggleFavoriteProduct: jest.fn(),
  }));
  jest.unstable_mockModule("../lib/web3forms", () => ({
    handleFormSubmission: jest.fn(),
  }));
  jest.unstable_mockModule("../lib/pickup-requests", () => ({
    createPickupReference: () => "PU-TEST00",
    dateInputValue: (date: Date) => date.toISOString().slice(0, 10),
    pickupAccessKey: "test-key",
    savePickupRequest: jest.fn(),
  }));
  await import("./shop");
}

function visibleProductTitles(): string[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      ".product-item:not([hidden]) .product-card__title",
    ),
    (title) => title.textContent ?? "",
  );
}

describe("Shop catalogue filters and product links", () => {
  beforeEach(() => {
    history.replaceState({}, "", "/shop.html");
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: jest.fn(),
    });
    setUpShopPage();
  });

  test("combines search text with the selected product category", async () => {
    await loadShopPage();

    const category = requireElement<HTMLSelectElement>(
      '.shop-filters select[name="category"]',
    );
    category.value = "houseplants";
    category.dispatchEvent(new Event("change", { bubbles: true }));

    const search = requireElement<HTMLInputElement>(
      '.shop-search input[name="search"]',
    );
    search.value = "plant";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    expect(visibleProductTitles()).toEqual([
      "Snake Plant",
      "Money Tree",
      "Poinsettia",
    ]);
    expect(document.querySelector(".shop-results__count")?.textContent).toBe(
      "Showing 3 of 6 products",
    );
  });

  test("keeps products priced at the minimum and hides cheaper products", async () => {
    await loadShopPage();

    const minimumPrice = requireElement<HTMLInputElement>(
      '.shop-price-range input[name="min-price"]',
    );
    minimumPrice.value = "15";
    minimumPrice.dispatchEvent(new Event("input", { bubbles: true }));

    expect(visibleProductTitles()).toEqual([
      "Snake Plant",
      "Money Tree",
      "Poinsettia",
      "Tall Fiddle-Leaf Fig",
      "Pots & Planters",
    ]);
    expect(visibleProductTitles()).not.toContain("Potting Soil");
    expect(
      document.querySelector(".shop-price-range label span")?.textContent,
    ).toBe("Minimum price: GH₵ 15");
  });

  test("shows the empty state and zero count when no products match", async () => {
    await loadShopPage();

    const search = requireElement<HTMLInputElement>(
      '.shop-search input[name="search"]',
    );
    search.value = "product-that-does-not-exist";
    search.dispatchEvent(new Event("input", { bubbles: true }));

    expect(visibleProductTitles()).toEqual([]);
    expect(
      document.querySelector(".shop-results__empty")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(document.querySelector(".shop-results__count")?.textContent).toBe(
      "Showing 0 of 6 products",
    );
  });

  test("the Snake Plant card links to its matching product detail fragment", async () => {
    await loadShopPage();

    const productLink = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(
        ".product-item .product-card__body a",
      ),
    ).find(
      (link) =>
        link.getAttribute("aria-label") === "View details for Snake Plant",
    );

    expect(productLink?.getAttribute("href")).toBe(
      "product-details.html#snake-plant",
    );
  });

  test("a product detail URL fragment displays the corresponding product", async () => {
    history.replaceState({}, "", "/product-details.html#snake-plant");
    document.body.innerHTML = `
      <div id="product-detail"></div>
      <dialog id="pickup-request">
        <button class="pickup-dialog__close" type="button">Close</button>
        <div class="pickup-dialog__product"></div>
        <form class="pickup-form">
          <input name="access_key" />
          <input name="reference" />
          <input name="subject" />
          <input name="product" />
          <input name="product_page" />
          <fieldset class="pickup-form__size-group">
            <div class="pickup-form__sizes"></div>
          </fieldset>
          <input name="quantity" type="number" />
          <input name="pickup_date" type="date" />
          <p id="pickup-date-error"></p>
        </form>
      </dialog>
    `;

    await loadShopPage();

    expect(document.querySelector(".product-detail__title")?.textContent).toBe(
      "Snake Plant",
    );
  });
});
