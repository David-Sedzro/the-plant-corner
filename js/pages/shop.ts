import {
  categories,
  categoryName,
  detailsHeading,
  findProduct,
  formatPrice,
  imageUrl,
  priceLabel,
  productFacts,
  startingPrice,
} from "../data/product-catalog";
import { products } from "../data/products";
import type { CategoryId, Product } from "../types/catalogue";

// Build text nodes with textContent so catalogue content is treated as plain text.
function createTextElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className: string,
  text: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Finds an element and checks it is the kind the code expects, instead of assuming. */
function findElement<T extends Element>(
  selector: string,
  type: { new (): T },
): T | null {
  const element = document.querySelector(selector);
  return element instanceof type ? element : null;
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
  imageWrapper.append(image);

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

  const content = document.createElement("div");
  content.append(
    createTextElement(
      "p",
      "product-detail__category",
      categoryName(product.category),
    ),
    title,
    createTextElement("p", "product-detail__price", priceLabel(product)),
    createTextElement("p", "product-detail__description", product.description),
    createTextElement(
      "h3",
      "product-detail__section-title",
      detailsHeading(product),
    ),
  );

  const facts = document.createElement("dl");
  facts.className = "product-detail__facts";
  for (const { label, value } of productFacts(product)) {
    const fact = document.createElement("div");
    fact.append(
      createTextElement("dt", "", label),
      createTextElement("dd", "", value),
    );
    facts.append(fact);
  }
  content.append(facts);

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
  const normalizedCategory = requestedCategory
    ? (categoryAliases[requestedCategory.toLowerCase()] ?? requestedCategory)
    : null;
  const hasValidRequestedCategory =
    normalizedCategory !== null &&
    (normalizedCategory === "all" ||
      categories.some((category) => category.id === normalizedCategory));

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
  document.getElementById(selectedProduct.id)?.scrollIntoView();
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

const shopGrid = document.querySelector(".shop-results .product-grid");
if (shopGrid) setUpShop(shopGrid);

const productDetailRoot = document.querySelector("#product-detail");
if (productDetailRoot) setUpProductDetail(productDetailRoot);

setUpBackLinks();
