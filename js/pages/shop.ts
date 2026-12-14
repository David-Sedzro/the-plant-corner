import {
  categories,
  categoryName,
  findProduct,
  formatPrice,
  imageUrl,
  isInSeasonNow,
  isOnlyOneAvailable,
  plantFacts,
  plantSeasons,
  priceLabel,
  startingPrice,
  stockBadge,
  stockNote,
} from "../lib/product-catalog";
import {
  favoritesStorageKey,
  getFavoriteProductIds,
  toggleFavoriteProduct,
} from "../lib/favorites";
import { products } from "../data/products";
import { createTextElement, findElement } from "../lib/page-elements";
import type {
  CategoryId,
  OneOff,
  Plant,
  Product,
  Regular,
  Seasonal,
} from "../types/catalogue";

/** Shown next to "In stock" on a one-off nobody has bought yet. */
const onlyOneAvailableText = "Only 1 available";

/** The "In stock" / "Out of stock" / "Sold" pill, on a card or a product page. */
function createStockBadge(
  availability: Regular | Seasonal | OneOff,
  className: string,
): HTMLElement {
  const stock = stockBadge(availability);
  const badge = createTextElement("p", className, stock.text);
  badge.classList.add(
    stock.available ? `${className}--available` : `${className}--unavailable`,
  );
  return badge;
}

function createFavoriteButton(product: Product): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = "favorite-toggle product-card__favorite";
  button.type = "button";
  button.dataset.productId = product.id;
  button.setAttribute("aria-label", `Add ${product.name} to favorites`);
  button.setAttribute("aria-pressed", "false");

  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.classList.add("icon");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("viewBox", "0 0 24 24");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute(
    "d",
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z",
  );
  icon.append(path);
  button.append(icon);
  return button;
}

function createProductCard(product: Product): HTMLElement {
  const card = document.createElement("article");
  card.id = product.id;
  card.className = "product-card product-item";

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-card__image-wrapper";

  const image = document.createElement("img");
  image.src = imageUrl(product.photo.src);
  image.alt = product.photo.alt;
  image.className = "product-card__image";
  image.loading = "lazy";
  image.decoding = "async";

  const badges = document.createElement("div");
  badges.className = "product-card__badges";
  badges.append(createStockBadge(product.availability, "product-card__stock"));

  if (isInSeasonNow(product.availability)) {
    badges.append(
      createTextElement("p", "product-card__season", "In season now"),
    );
  }
  if (isOnlyOneAvailable(product.availability)) {
    badges.append(
      createTextElement("p", "product-card__one-off", onlyOneAvailableText),
    );
  }
  imageWrapper.append(image, badges, createFavoriteButton(product));

  const body = document.createElement("div");
  body.className = "product-card__body";
  body.append(
    createTextElement("h2", "product-card__title", product.name),
    createTextElement("p", "product-card__description", product.summary),
    createTextElement("p", "product-card__price", priceLabel(product)),
  );

  const detailsLink = document.createElement("a");
  detailsLink.className = "btn btn--primary";
  detailsLink.href = `product-details.html#${product.id}`;
  detailsLink.setAttribute("aria-label", `View details for ${product.name}`);
  detailsLink.textContent = "View Details";
  body.append(detailsLink);

  card.append(imageWrapper, body);
  return card;
}

/** A titled block on a product page: "Plant season", "Care and suitability" or "Sizes". */
function createDetailSection(heading: string): HTMLElement {
  const section = document.createElement("div");
  section.className = "product-detail__section";
  section.append(
    createTextElement("h3", "product-detail__section-title", heading),
  );
  return section;
}

/** One tag per season Ama has the plant in: both for regular stock, one if seasonal. */
function createSeasonSection(availability: Regular | Seasonal): HTMLElement {
  const section = createDetailSection("Plant season");
  const list = document.createElement("ul");
  list.className = "product-detail__chips";
  for (const { season, label } of plantSeasons(availability)) {
    list.append(
      createTextElement(
        "li",
        `product-detail__season product-detail__season--${season}`,
        label,
      ),
    );
  }
  section.append(list);
  return section;
}

/** Where the plant can live and how to look after it, in one panel. */
function createCareSection(plant: Plant): HTMLElement {
  const section = createDetailSection("Care and suitability");
  const facts = document.createElement("dl");
  facts.className = "product-detail__facts";
  for (const { label, value } of plantFacts(plant)) {
    const fact = document.createElement("div");
    fact.className = "product-detail__fact";
    fact.append(
      createTextElement("dt", "", label),
      createTextElement("dd", "", value),
    );
    facts.append(fact);
  }
  section.append(facts);
  return section;
}

function createProductDetail(product: Product): HTMLElement {
  const section = document.createElement("section");
  const titleId = `product-${product.id}-title`;
  section.id = product.id;
  section.className = "product-detail";
  section.setAttribute("aria-labelledby", titleId);

  const layout = document.createElement("div");
  layout.className = "product-detail__layout";

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-detail__image-wrapper";

  // The detail photo may be missing; the shop photo is always there.
  const photo = product.detailPhoto ?? product.photo;
  const image = document.createElement("img");
  image.src = imageUrl(photo.src);
  image.alt = photo.alt;
  image.className = "product-detail__image";
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.append(image);

  const title = createTextElement("h2", "product-detail__title", product.name);
  title.id = titleId;

  const meta = document.createElement("div");
  meta.className = "product-detail__meta";
  meta.append(
    createTextElement("p", "product-detail__price", priceLabel(product)),
    createStockBadge(product.availability, "product-detail__stock"),
  );
  const favoriteButton = createFavoriteButton(product);
  favoriteButton.classList.add(
    "product-detail__favorite",
    "btn",
    "btn--primary",
  );
  favoriteButton.append(createTextElement("span", "", "Add to favorites"));
  if (isOnlyOneAvailable(product.availability)) {
    meta.append(
      createTextElement("p", "product-detail__one-off", onlyOneAvailableText),
    );
  }
  meta.append(favoriteButton);

  const content = document.createElement("div");
  content.className = "product-detail__content";
  content.append(
    createTextElement(
      "p",
      "product-detail__category",
      categoryName(product.category),
    ),
    title,
    meta,
    createTextElement(
      "p",
      "product-detail__stock-note",
      stockNote(product.availability),
    ),
    createTextElement("p", "product-detail__description", product.description),
  );

  if (product.category === "houseplants") {
    // A one-off is a single plant, so seasons do not apply to it.
    if (product.availability.kind !== "one-off") {
      content.append(createSeasonSection(product.availability));
    }
    content.append(createCareSection(product));
  } else if (product.pricing.kind === "by-size") {
    const sizes = createDetailSection("Sizes");
    const list = document.createElement("ul");
    list.className = "product-detail__chips";
    for (const size of product.pricing.sizes) {
      list.append(
        createTextElement(
          "li",
          "product-detail__chip",
          `${size.label} · ${formatPrice(size.cedis)}`,
        ),
      );
    }
    sizes.append(list);
    content.append(sizes);
  }

  const backLink = document.createElement("a");
  backLink.className = "btn btn--outline product-detail__back";
  backLink.href = `shop.html#${product.id}`;
  backLink.textContent = "Back to catalogue";
  content.append(backLink);

  layout.append(imageWrapper, content);
  section.append(layout);
  return section;
}

// Short names a link may use in ?category=, mapped to real category ids.
const categoryAliases: Readonly<Record<string, CategoryId>> = {
  soil: "soil-accessories",
  pots: "pots-planters",
  plants: "houseplants",
};

function normalizeCategory(value: string | null): "all" | CategoryId | null {
  if (value === null) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === "all") {
    return "all";
  }
  if (categoryAliases[normalized]) {
    return categoryAliases[normalized];
  }
  return categories.find((category) => category.id === normalized)?.id ?? null;
}

function setUpShop(shopGrid: Element): void {
  const shopSearch = findElement(".shop-search input", HTMLInputElement);
  const shopCategory = findElement(
    '.shop-filters select[name="category"]',
    HTMLSelectElement,
  );
  const shopMinPrice = findElement(
    '.shop-price-range input[name="min-price"]',
    HTMLInputElement,
  );
  const shopPriceLabel = document.querySelector(".shop-price-range label span");
  const shopResultCount = document.querySelector(".shop-results__count");
  const shopEmptyMessage = findElement(".shop-results__empty", HTMLElement);

  if (
    !shopSearch ||
    !shopCategory ||
    !shopMinPrice ||
    !shopPriceLabel ||
    !shopResultCount ||
    !shopEmptyMessage
  ) {
    console.error("Shop search, filter, or results elements are missing.");
    return;
  }

  // Generate the catalogue UI and its filter options from the product data.
  const entries = products.map((product) => ({
    product,
    card: createProductCard(product),
  }));
  shopGrid.replaceChildren(...entries.map(({ card }) => card));

  const allProductsOption = document.createElement("option");
  allProductsOption.value = "all";
  allProductsOption.textContent = "All Products";
  shopCategory.replaceChildren(
    allProductsOption,
    ...categories.map(({ id, name }) => {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = name;
      return option;
    }),
  );

  const prices = products.map(startingPrice);
  const minimumAvailablePrice = prices.length ? Math.min(...prices) : 0;
  const maximumAvailablePrice = prices.length
    ? Math.max(...prices)
    : minimumAvailablePrice;
  shopMinPrice.min = String(minimumAvailablePrice);
  shopMinPrice.max = String(maximumAvailablePrice);
  shopMinPrice.value = String(minimumAvailablePrice);

  const requestedCategory = new URLSearchParams(window.location.search).get(
    "category",
  );
  const normalizedCategory = normalizeCategory(requestedCategory);
  const hasValidRequestedCategory = normalizedCategory !== null;

  if (hasValidRequestedCategory) {
    shopCategory.value = normalizedCategory;
  }

  const updateShopResults = (): void => {
    const searchTerm = shopSearch.value.trim().toLocaleLowerCase();
    const selectedCategory = shopCategory.value;
    const minimumPrice = Number(shopMinPrice.value);
    let visibleProductCount = 0;

    shopPriceLabel.textContent = `Minimum price: ${formatPrice(minimumPrice)}`;

    for (const { product, card } of entries) {
      const searchableText =
        `${product.name} ${product.summary}`.toLocaleLowerCase();
      const matchesSearch = searchableText.includes(searchTerm);
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      // The range is a minimum-price filter; all active criteria must match.
      const matchesMinimumPrice = startingPrice(product) >= minimumPrice;
      const isMatch = matchesSearch && matchesCategory && matchesMinimumPrice;

      card.hidden = !isMatch;
      if (isMatch) {
        visibleProductCount += 1;
      }
    }

    const productLabel = products.length === 1 ? "product" : "products";
    shopResultCount.textContent = `Showing ${visibleProductCount} of ${products.length} ${productLabel}`;
    shopEmptyMessage.hidden = visibleProductCount > 0;
  };

  shopSearch.addEventListener("input", updateShopResults);
  shopCategory.addEventListener("change", () => {
    for (const { card } of entries) {
      card.classList.remove("is-highlighted");
    }
    updateShopResults();
  });
  shopMinPrice.addEventListener("input", updateShopResults);
  updateShopResults();

  if (hasValidRequestedCategory) {
    const matchingCards = entries
      .map(({ card }) => card)
      .filter((card) => !card.hidden);

    if (normalizedCategory !== "all") {
      for (const card of matchingCards) {
        card.classList.add("is-highlighted");
      }
    }

    matchingCards[0]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
}

function setUpProductDetail(productDetailRoot: Element): void {
  const queryId = new URLSearchParams(window.location.search).get("id");
  const hashId = window.location.hash.slice(1);
  const selectedProduct =
    (queryId ? findProduct(queryId) : undefined) ??
    (hashId ? findProduct(hashId) : undefined);

  if (!selectedProduct) {
    const message = createTextElement(
      "p",
      "",
      "Choose a product from the shop to see its details.",
    );
    const shopLink = createTextElement(
      "a",
      "btn btn--outline product-detail__back",
      "Back to shop",
    );
    shopLink.href = "shop.html";
    productDetailRoot.replaceChildren(message, shopLink);
    return;
  }

  productDetailRoot.replaceChildren(createProductDetail(selectedProduct));
  const status = document.createElement("p");
  status.className = "favorite-status";
  status.dataset.favoritesStatus = "";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.hidden = true;
  productDetailRoot.append(status);
  document.getElementById(selectedProduct.id)?.scrollIntoView();
}

function setUpFavorites(favoritesRoot: Element): void {
  const grid = findElement(".product-grid", HTMLElement, favoritesRoot);
  const count = findElement(
    "[data-favorites-count]",
    HTMLElement,
    favoritesRoot,
  );
  const emptyState = findElement(
    "[data-favorites-empty]",
    HTMLElement,
    favoritesRoot,
  );

  if (!grid || !count || !emptyState) {
    console.error("Favorites list elements are missing.");
    return;
  }

  const renderFavorites = (favoriteIds: readonly string[]): void => {
    const favoriteProducts = products.filter((product) =>
      favoriteIds.includes(product.id),
    );
    grid.replaceChildren(...favoriteProducts.map(createProductCard));
    count.textContent = `${favoriteProducts.length} ${
      favoriteProducts.length === 1 ? "product" : "products"
    } saved`;
    emptyState.hidden = favoriteProducts.length > 0;
  };

  favoritesRoot.addEventListener("favoritesrender", (event) => {
    if (event instanceof CustomEvent && isFavoriteIdList(event.detail)) {
      renderFavorites(event.detail);
    }
  });
}

function isFavoriteIdList(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.every((productId: unknown) => typeof productId === "string")
  );
}

function showFavoritesError(error: unknown): void {
  console.error("Unable to read or save favorites.", error);
  const status = document.querySelector<HTMLElement>("[data-favorites-status]");
  if (status) {
    status.textContent =
      "Favorites could not be loaded or saved in this browser. Check your browser storage settings and try again.";
    status.hidden = false;
  }
  const count = document.querySelector<HTMLElement>("[data-favorites-count]");
  if (count) {
    count.textContent = "Favorites unavailable.";
  }
}

function updateFavoriteButtons(favoriteIds: readonly string[]): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    ".favorite-toggle[data-product-id]",
  )) {
    const productId = button.dataset.productId;
    const product = products.find((entry) => entry.id === productId);
    if (!product) {
      continue;
    }

    const isFavorite = favoriteIds.includes(product.id);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute(
      "aria-label",
      `${isFavorite ? "Remove" : "Add"} ${product.name} ${
        isFavorite ? "from" : "to"
      } favorites`,
    );
    const label = button.querySelector("span");
    if (label) {
      label.textContent = isFavorite
        ? "Remove from favorites"
        : "Add to favorites";
    }
  }
}

function updateFavoritesPage(favoriteIds: readonly string[]): void {
  const favoritesRoot = document.querySelector("[data-favorites-page]");
  if (favoritesRoot) {
    favoritesRoot.dispatchEvent(
      new CustomEvent("favoritesrender", { detail: favoriteIds }),
    );
  }
}

function setUpFavoritesControls(): void {
  document.addEventListener("click", (event) => {
    const target = event.target;
    const button =
      target instanceof Element
        ? target.closest<HTMLButtonElement>(".favorite-toggle")
        : null;
    const productId = button?.dataset.productId;
    if (!button || !productId) {
      return;
    }

    try {
      toggleFavoriteProduct(productId);
      const status = document.querySelector<HTMLElement>(
        "[data-favorites-status]",
      );
      if (status) {
        status.textContent = "";
        status.hidden = true;
      }
    } catch (error) {
      showFavoritesError(error);
    }
  });

  window.addEventListener("favoriteschange", (event) => {
    if (!(event instanceof CustomEvent) || !isFavoriteIdList(event.detail)) {
      return;
    }
    updateFavoritesPage(event.detail);
    updateFavoriteButtons(event.detail);
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== favoritesStorageKey) {
      return;
    }
    try {
      const favoriteIds = getFavoriteProductIds();
      updateFavoritesPage(favoriteIds);
      updateFavoriteButtons(favoriteIds);
    } catch (error) {
      showFavoritesError(error);
    }
  });

  try {
    const favoriteIds = getFavoriteProductIds();
    updateFavoritesPage(favoriteIds);
    updateFavoriteButtons(favoriteIds);
  } catch (error) {
    showFavoritesError(error);
  }
}

// Send "Back" to the page the visitor actually came from (shop or Plant Doctor).
function setUpBackLinks(): void {
  const backLinks = document.querySelectorAll(".product-detail__back");
  const previousPage = document.referrer ? new URL(document.referrer) : null;

  if (
    previousPage?.origin !== window.location.origin ||
    !(
      previousPage.pathname.endsWith("/care-tips.html") ||
      previousPage.pathname.endsWith("/shop.html")
    )
  ) {
    return;
  }

  for (const link of backLinks) {
    if (previousPage.pathname.endsWith("/care-tips.html")) {
      link.textContent = "Back to Plant Doctor";
    }

    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.history.back();
    });
  }
}

const shopGrid = document.querySelector(".shop-results .products");
if (shopGrid) setUpShop(shopGrid);

const productDetailRoot = document.querySelector("#product-detail");
if (productDetailRoot) setUpProductDetail(productDetailRoot);

const favoritesRoot = document.querySelector("[data-favorites-page]");
if (favoritesRoot) setUpFavorites(favoritesRoot);

setUpFavoritesControls();
setUpBackLinks();
