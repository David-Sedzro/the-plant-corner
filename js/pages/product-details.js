import { PRODUCT_DETAILS } from "../data/product-details.js";
import { formatPrice, getProductById } from "../data/products.js";

const detailRoot = document.querySelector("#product-detail");

const LEGACY_HASHES = {
  indoor: "snake-plant",
  outdoor: "money-tree",
  pots: "pots-planters",
  accessories: "pots-planters",
  soil: "potting-soil",
};

function resolveProductId() {
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get("id");

  if (queryId && getProductById(queryId)) {
    return queryId;
  }

  const hash = window.location.hash.slice(1);
  return LEGACY_HASHES[hash] ?? null;
}

function createDetail(product) {
  const details = PRODUCT_DETAILS[product.id];
  if (!details) {
    return null;
  }

  const section = document.createElement("section");
  section.className = "product-detail";
  section.setAttribute("aria-labelledby", "product-detail-title");

  const layout = document.createElement("div");
  layout.className = "product-detail__layout";

  const imageWrapper = document.createElement("div");
  imageWrapper.className = "product-detail__image-wrapper";

  const image = document.createElement("img");
  image.src = details.image ?? product.image;
  image.alt = product.alt;
  image.className = "product-detail__image";
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.appendChild(image);

  const content = document.createElement("div");

  const category = document.createElement("p");
  category.className = "product-detail__category";
  category.textContent = product.categoryLabel;

  const title = document.createElement("h2");
  title.id = "product-detail-title";
  title.className = "product-detail__title";
  title.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-detail__price";
  price.textContent = formatPrice(product.price);

  const description = document.createElement("p");
  description.className = "product-detail__description";
  description.textContent = details.description;

  const factsTitle = document.createElement("h3");
  factsTitle.className = "product-detail__section-title";
  factsTitle.textContent = details.factsTitle;

  const facts = document.createElement("dl");
  facts.className = "product-detail__facts";

  for (const fact of details.facts) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const value = document.createElement("dd");
    term.textContent = fact.label;
    value.textContent = fact.value;
    row.append(term, value);
    facts.appendChild(row);
  }

  const backLink = document.createElement("a");
  backLink.className = "btn btn--outline product-detail__back";
  backLink.href = "shop.html";
  backLink.textContent = "Back to catalogue";

  content.append(
    category,
    title,
    price,
    description,
    factsTitle,
    facts,
    backLink,
  );
  layout.append(imageWrapper, content);
  section.appendChild(layout);
  return section;
}

function renderNotFound() {
  const message = document.createElement("p");
  message.textContent =
    "This product could not be found. Please return to the shop.";

  const backLink = document.createElement("a");
  backLink.className = "btn btn--outline product-detail__back";
  backLink.href = "shop.html";
  backLink.textContent = "Back to catalogue";

  detailRoot.replaceChildren(message, backLink);
}

if (detailRoot) {
  const productId = resolveProductId();
  const product = productId ? getProductById(productId) : null;
  const detail = product ? createDetail(product) : null;

  if (detail) {
    detailRoot.replaceChildren(detail);
    document.title = `${product.name} Details | Ama's Plant Corner`;
  } else {
    renderNotFound();
  }
}
