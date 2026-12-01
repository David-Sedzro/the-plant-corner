import { PRODUCTS, formatPrice } from "../data/products.js";

const productGrid = document.querySelector(".product-grid");
const resultsCount = document.querySelector(".shop-results__count");
const categorySelect = document.querySelector('select[name="category"]');
const minPriceInput = document.querySelector('input[name="min-price"]');
const minPriceLabel = document.querySelector(".shop-price-range span");
const searchInput = document.querySelector('input[name="search"]');

function createProductCard(product) {
  const article = document.createElement("article");
  article.id = product.id;
  article.className = "product-card product-item";
  article.dataset.category = product.category;
  article.dataset.price = String(product.price);

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-card__image-wrapper";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.alt;
  img.className = "product-card__image";
  img.loading = "lazy";
  img.decoding = "async";
  imageWrapper.appendChild(img);

  const body = document.createElement("div");
  body.className = "product-card__body";

  const title = document.createElement("h2");
  title.className = "product-card__title";
  title.textContent = product.name;

  const description = document.createElement("p");
  description.className = "product-card__description";
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "product-card__price";
  price.textContent = formatPrice(product.price);

  const link = document.createElement("a");
  link.className = "btn btn--primary";
  link.href = product.detailsUrl;
  link.setAttribute("aria-label", `View details for ${product.name}`);
  link.textContent = "View Details";

  body.append(title, description, price, link);
  article.append(imageWrapper, body);
  return article;
}

function getFilteredProducts() {
  const selectedCategory = categorySelect ? categorySelect.value : "all";
  const minPrice = minPriceInput ? Number(minPriceInput.value) : 0;
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  return PRODUCTS.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    const matchesPrice = product.price >= minPrice;

    if (!matchesCategory || !matchesPrice) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchableText = [
      product.name,
      product.description,
      product.categoryLabel,
      ...product.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });
}

function renderProducts() {
  if (!productGrid) {
    return;
  }

  const filtered = getFilteredProducts();
  productGrid.replaceChildren();

  if (filtered.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "shop-results__empty";
    emptyMessage.textContent =
      "No products match your current filters. Try clearing your search or lowering the minimum price.";
    productGrid.appendChild(emptyMessage);
  } else {
    const fragment = document.createDocumentFragment();
    for (const product of filtered) {
      fragment.appendChild(createProductCard(product));
    }
    productGrid.appendChild(fragment);
  }

  if (resultsCount) {
    resultsCount.textContent =
      filtered.length === 0
        ? `Showing 0 of ${PRODUCTS.length} products`
        : `Showing 1\u2013${filtered.length} of ${PRODUCTS.length} products`;
  }
}

function updatePriceLabel() {
  if (minPriceInput && minPriceLabel) {
    minPriceLabel.textContent = `Price: ${formatPrice(minPriceInput.value)}`;
  }
}

if (productGrid) {
  updatePriceLabel();
  renderProducts();

  if (categorySelect) {
    categorySelect.addEventListener("change", renderProducts);
  }

  if (minPriceInput) {
    minPriceInput.addEventListener("input", () => {
      updatePriceLabel();
      renderProducts();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", renderProducts);
  }
}
