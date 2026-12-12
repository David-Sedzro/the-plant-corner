import {
  categories,
  formatPrice,
  getProductById,
  products,
} from "./data/catalog/product-catalog.js";

// Build text nodes with textContent so catalog content is treated as plain text.
function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.id = product.shopId;
  card.className = "product-card product-item";
  card.dataset.category = product.category;
  card.dataset.price = String(product.price);

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-card__image-wrapper";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = product.imageAlt;
  image.className = "product-card__image";
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.append(image);

  const body = document.createElement("div");
  body.className = "product-card__body";
  body.append(
    createTextElement("h2", "product-card__title", product.name),
    createTextElement(
      "p",
      "product-card__description",
      product.shopDescription,
    ),
    createTextElement("p", "product-card__price", formatPrice(product.price)),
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

function createProductDetail(product) {
  const section = document.createElement("section");
  const titleId = `product-${product.id}-title`;
  section.id = product.id;
  section.className = "product-detail";
  section.setAttribute("aria-labelledby", titleId);

  const layout = document.createElement("div");
  layout.className = "product-detail__layout";

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-detail__image-wrapper";

  const image = document.createElement("img");
  image.src = product.detailImage || product.image;
  image.alt = product.imageAlt;
  image.className = "product-detail__image";
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.append(image);

  const content = document.createElement("div");
  content.append(
    createTextElement("p", "product-detail__category", product.displayCategory),
    createTextElement("h2", "product-detail__title", product.name),
    createTextElement("p", "product-detail__price", formatPrice(product.price)),
    createTextElement("p", "product-detail__description", product.description),
    createTextElement(
      "h3",
      "product-detail__section-title",
      product.detailsHeading,
    ),
  );
  content.querySelector(".product-detail__title").id = titleId;

  const facts = document.createElement("dl");
  facts.className = "product-detail__facts";
  product.facts.forEach(({ label, value }) => {
    const fact = document.createElement("div");
    fact.append(
      createTextElement("dt", "", label),
      createTextElement("dd", "", value),
    );
    facts.append(fact);
  });
  content.append(facts);

  const backLink = document.createElement("a");
  backLink.className = "btn btn--outline product-detail__back";
  backLink.href = `shop.html#${product.shopId}`;
  backLink.textContent = "Back to catalogue";
  content.append(backLink);

  layout.append(imageWrapper, content);
  section.append(layout);
  return section;
}

const shopGrid = document.querySelector(".shop-results .product-grid");

if (shopGrid) {
  const shopSearch = document.querySelector(".shop-search input");
  const shopCategory = document.querySelector(
    '.shop-filters select[name="category"]',
  );
  const shopMinPrice = document.querySelector(
    '.shop-price-range input[name="min-price"]',
  );
  const shopPriceLabel = document.querySelector(".shop-price-range label span");
  const shopResultCount = document.querySelector(".shop-results__count");
  const shopEmptyMessage = document.querySelector(".shop-results__empty");

  if (
    !shopSearch ||
    !shopCategory ||
    !shopMinPrice ||
    !shopPriceLabel ||
    !shopResultCount ||
    !shopEmptyMessage
  ) {
    console.error("Shop search, filter, or results elements are missing.");
  } else {
    // Generate the catalog UI and its filter options from the shared data file.
    shopGrid.replaceChildren(...products.map(createProductCard));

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

    const productPrices = products.map(({ price }) => price);
    const minimumAvailablePrice = productPrices.length
      ? Math.min(...productPrices)
      : 0;
    const maximumAvailablePrice = productPrices.length
      ? Math.max(...productPrices)
      : minimumAvailablePrice;
    shopMinPrice.min = String(minimumAvailablePrice);
    shopMinPrice.max = String(maximumAvailablePrice);
    shopMinPrice.value = String(minimumAvailablePrice);

    const shopProducts = shopGrid.querySelectorAll(".product-item");
    const categoryAliases = {
      soil: "soil-accessories",
      pots: "pots-planters",
      plants: "houseplants",
    };
    const requestedCategory = new URLSearchParams(window.location.search).get(
      "category",
    );
    const normalizedCategory = requestedCategory
      ? (categoryAliases[requestedCategory.toLowerCase()] ?? requestedCategory)
      : null;
    const hasValidRequestedCategory =
      normalizedCategory &&
      Array.from(shopCategory.options).some(
        (option) => option.value === normalizedCategory,
      );

    if (hasValidRequestedCategory) {
      shopCategory.value = normalizedCategory;
    }

    const updateShopResults = () => {
      const searchTerm = shopSearch.value.trim().toLocaleLowerCase();
      const selectedCategory = shopCategory.value;
      const minimumPrice = Number(shopMinPrice.value);
      let visibleProductCount = 0;

      shopPriceLabel.textContent = `Minimum price: ${formatPrice(minimumPrice)}`;

      shopProducts.forEach((product) => {
        const searchableText = [
          product.querySelector(".product-card__title")?.textContent,
          product.querySelector(".product-card__description")?.textContent,
        ]
          .join(" ")
          .toLocaleLowerCase();
        const matchesSearch = searchableText.includes(searchTerm);
        const matchesCategory =
          selectedCategory === "all" ||
          product.dataset.category === selectedCategory;
        // The range is a minimum-price filter; all active criteria must match.
        const matchesMinimumPrice =
          Number(product.dataset.price) >= minimumPrice;
        const isMatch = matchesSearch && matchesCategory && matchesMinimumPrice;

        product.hidden = !isMatch;
        if (isMatch) {
          visibleProductCount += 1;
        }
      });

      const productLabel = products.length === 1 ? "product" : "products";
      shopResultCount.textContent = `Showing ${visibleProductCount} of ${products.length} ${productLabel}`;
      shopEmptyMessage.hidden = visibleProductCount > 0;
    };

    shopSearch.addEventListener("input", updateShopResults);
    shopCategory.addEventListener("change", () => {
      shopProducts.forEach((product) =>
        product.classList.remove("is-highlighted"),
      );
      updateShopResults();
    });
    shopMinPrice.addEventListener("input", updateShopResults);
    updateShopResults();

    if (hasValidRequestedCategory) {
      const matchingProducts = Array.from(shopProducts).filter(
        (product) => !product.hidden,
      );

      if (normalizedCategory !== "all") {
        matchingProducts.forEach((product) =>
          product.classList.add("is-highlighted"),
        );
      }

      matchingProducts[0]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }
}

const productDetailRoot = document.querySelector("#product-detail");

if (productDetailRoot) {
  const queryId = new URLSearchParams(window.location.search).get("id");
  const hashId = window.location.hash.slice(1);
  const selectedProduct =
    (queryId && getProductById(queryId)) || (hashId && getProductById(hashId));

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
  } else {
    productDetailRoot.replaceChildren(createProductDetail(selectedProduct));
    document.getElementById(selectedProduct.id)?.scrollIntoView();
  }
}

const productDetailBackLinks = document.querySelectorAll(
  ".product-detail__back",
);
const previousPage = document.referrer ? new URL(document.referrer) : null;

if (
  previousPage?.origin === window.location.origin &&
  (previousPage.pathname.endsWith("/care-tips.html") ||
    previousPage.pathname.endsWith("/shop.html"))
) {
  for (const link of productDetailBackLinks) {
    if (previousPage.pathname.endsWith("/care-tips.html")) {
      link.textContent = "Back to Plant Doctor";
    }

    link.addEventListener("click", (event) => {
      event.preventDefault();
      window.history.back();
    });
  }
}
