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
  favoritesChangeEvent,
  favoritesStorageKey,
  getFavoriteProductIds,
  toggleFavoriteProduct,
} from "../lib/favorites";
import { products } from "../data/products";
import { createTextElement, findElement } from "../lib/page-elements";
import { handleFormSubmission } from "../lib/web3forms";
import {
  createPickupReference,
  dateInputValue,
  pickupAccessKey,
  savePickupRequest,
} from "../lib/pickup-requests";
import type {
  CategoryId,
  OneOff,
  Plant,
  Product,
  Regular,
  Seasonal,
  Size,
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
  // The name says what a press does ("Add … to favorites"), so it is not
  // also aria-pressed: screen readers would announce the state twice.
  // data-favorite only drives the filled heart.
  button.setAttribute("aria-label", `Add ${product.name} to favorites`);
  button.dataset.favorite = "false";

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

/** How a size reads on a product page and in a pickup request: "Medium · GH₵ 25". */
function sizeText(size: Size): string {
  return `${size.label} · ${formatPrice(size.cedis)}`;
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
  // Its words are its name, so speech users can say what they see (WCAG 2.5.3).
  favoriteButton.removeAttribute("aria-label");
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
        createTextElement("li", "product-detail__chip", sizeText(size)),
      );
    }
    sizes.append(list);
    content.append(sizes);
  }

  const actions = document.createElement("div");
  actions.className = "product-detail__actions";

  // Out of stock or sold: there is nothing for Ama to set aside, so no button.
  if (stockBadge(product.availability).available) {
    const reserveButton = createTextElement(
      "button",
      "btn btn--primary product-detail__reserve",
      "Reserve for pickup",
    );
    reserveButton.type = "button";
    reserveButton.setAttribute("aria-haspopup", "dialog");
    actions.append(reserveButton);
  }

  const backLink = document.createElement("a");
  backLink.className = "btn btn--outline product-detail__back";
  backLink.href = `shop.html#${product.id}`;
  backLink.textContent = "Back to catalogue";
  actions.append(backLink);
  content.append(actions);

  layout.append(imageWrapper, content);
  section.append(layout);
  return section;
}

/** How many days ahead a customer can ask Ama to set something aside. */
const pickupWindowDays = 14;

/** The most of one item a customer can ask for at once, unless it is a one-off. */
const maxPickupQuantity = 5;

/** The shop is closed on Sundays (getUTCDay() 0), as the opening hours in partials/footer.html say. */
const closedDay = 0;

/** The shop closes at 6pm (18:00 on the 24-hour clock), as partials/footer.html says. */
const closingHour = 18;

/** One size button. A radio, so exactly one size is picked and it is sent with the form. */
function createSizeOption(text: string): HTMLLabelElement {
  const option = createTextElement("label", "pickup-form__choice");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "size";
  input.value = text;
  input.required = true;
  option.append(input, createTextElement("span", "", text));
  return option;
}

/** The photo, name and price at the top of the pickup form, so the customer sees what they are requesting. */
function createPickupSummary(product: Product): DocumentFragment {
  const image = document.createElement("img");
  image.src = imageUrl(product.photo.src);
  image.alt = "";
  image.className = "pickup-dialog__image";

  const text = document.createElement("div");
  text.append(
    createTextElement("p", "pickup-dialog__name", product.name),
    createTextElement("p", "pickup-dialog__price", priceLabel(product)),
  );

  const summary = document.createDocumentFragment();
  summary.append(image, text);
  return summary;
}

/** Connects the "Reserve for pickup" button to the pickup form and fills the form for this product. */
function setUpPickupForm(product: Product): void {
  // No button means Ama cannot sell it now, so there is no form to open.
  const reserveButton = findElement(
    ".product-detail__reserve",
    HTMLButtonElement,
  );
  if (!reserveButton) return;

  const dialog = findElement("#pickup-request", HTMLDialogElement);
  if (!dialog) {
    console.error("Pickup request dialog is missing.");
    return;
  }

  const form = findElement(".pickup-form", HTMLFormElement, dialog);
  const closeButton = findElement(
    ".pickup-dialog__close",
    HTMLButtonElement,
    dialog,
  );
  const summary = findElement(".pickup-dialog__product", HTMLElement, dialog);
  if (!form || !closeButton || !summary) {
    console.error("Pickup request dialog is missing.");
    return;
  }

  const accessKey = findElement(
    'input[name="access_key"]',
    HTMLInputElement,
    form,
  );
  const reference = findElement(
    'input[name="reference"]',
    HTMLInputElement,
    form,
  );
  const subject = findElement('input[name="subject"]', HTMLInputElement, form);
  const productField = findElement(
    'input[name="product"]',
    HTMLInputElement,
    form,
  );
  const productPageField = findElement(
    'input[name="product_page"]',
    HTMLInputElement,
    form,
  );
  const sizeGroup = findElement(
    ".pickup-form__size-group",
    HTMLFieldSetElement,
    form,
  );
  const sizeOptions = findElement(".pickup-form__sizes", HTMLElement, form);
  const quantity = findElement(
    'input[name="quantity"]',
    HTMLInputElement,
    form,
  );
  const pickupDate = findElement(
    'input[name="pickup_date"]',
    HTMLInputElement,
    form,
  );
  const pickupDateError = findElement("#pickup-date-error", HTMLElement, form);

  if (
    !accessKey ||
    !reference ||
    !subject ||
    !productField ||
    !productPageField ||
    !sizeGroup ||
    !sizeOptions ||
    !quantity ||
    !pickupDate ||
    !pickupDateError
  ) {
    console.error("Pickup request form fields are missing.");
    return;
  }

  const sizes =
    product.category !== "houseplants" && product.pricing.kind === "by-size"
      ? product.pricing.sizes
      : null;

  accessKey.value = pickupAccessKey;
  // These reach Ama's email, so she knows exactly what to get ready.
  subject.value = `Pickup request: ${product.name}`;
  productField.value = sizes
    ? product.name
    : `${product.name} · ${priceLabel(product)}`;
  // An email cannot carry the photo, so Ama gets a link to the product page instead.
  productPageField.value = new URL(
    `product-details.html#${product.id}`,
    window.location.href,
  ).href;
  summary.replaceChildren(createPickupSummary(product));

  sizeGroup.hidden = sizes === null;
  sizeOptions.replaceChildren(
    ...(sizes ?? []).map((size) => createSizeOption(sizeText(size))),
  );

  quantity.max = String(
    isOnlyOneAvailable(product.availability) ? 1 : maxPickupQuantity,
  );

  const timeOptions = Array.from(
    form.querySelectorAll('input[name="pickup_time"]'),
  ).filter((input) => input instanceof HTMLInputElement);

  // Today can be picked only while the shop is still open. The last day is pickupWindowDays ahead.
  const updatePickupDates = (now: Date): void => {
    const first = new Date(now);
    if (now.getHours() >= closingHour) first.setDate(now.getDate() + 1);
    const last = new Date(now);
    last.setDate(now.getDate() + pickupWindowDays);
    pickupDate.min = dateInputValue(first);
    pickupDate.max = dateInputValue(last);
  };

  // On today's date, a time that has already ended is greyed out and cannot be picked.
  const updatePickupTimes = (now: Date): void => {
    const isToday = pickupDate.value === dateInputValue(now);
    for (const option of timeOptions) {
      const hasPassed =
        isToday && now.getHours() >= Number(option.dataset.endsAt);
      option.disabled = hasPassed;
      if (hasPassed) option.checked = false;
    }
  };

  // Run again whenever it matters, since the clock moves while the page is open.
  const updatePickupChoices = (): void => {
    const now = new Date();
    updatePickupDates(now);
    updatePickupTimes(now);
  };
  updatePickupChoices();

  // A date input cannot grey out one weekday, so a Sunday is caught as soon as
  // it is picked, shown under the field, and also blocks sending.
  const checkPickupDay = (): void => {
    // valueAsDate is midnight UTC on the chosen day, so getUTCDay() is that day's weekday.
    const isClosedDay = pickupDate.valueAsDate?.getUTCDay() === closedDay;
    const message = isClosedDay
      ? "Ama's Plant Corner is closed on Sundays. Please choose Monday to Saturday."
      : "";
    pickupDate.setCustomValidity(message);
    pickupDate.setAttribute("aria-invalid", String(isClosedDay));
    pickupDateError.textContent = message;
    pickupDateError.hidden = !isClosedDay;
  };
  pickupDate.addEventListener("input", () => {
    checkPickupDay();
    updatePickupChoices();
  });

  reserveButton.addEventListener("click", () => {
    updatePickupChoices();
    dialog.showModal();
  });
  // Esc also closes it. A click outside does not, so typed details are never lost by accident.
  closeButton.addEventListener("click", () => dialog.close());

  // Remembered in this browser only once Ama's inbox has accepted it, so the
  // basket page never lists a request she did not get.
  const rememberRequest = (sent: FormData): string => {
    const sentText = (name: string): string | null => {
      const value = sent.get(name);
      return typeof value === "string" && value !== "" ? value : null;
    };
    const time = findElement(
      'input[name="pickup_time"]:checked',
      HTMLInputElement,
      form,
    );
    const thanks = `Thanks! Ama has your request (reference ${reference.value}). She'll call you to confirm before you come.`;

    try {
      savePickupRequest({
        reference: reference.value,
        productId: product.id,
        size: sentText("size"),
        quantity: Number(sentText("quantity")),
        date: sentText("pickup_date") ?? "",
        time: sentText("pickup_time") ?? "",
        startsAt: Number(time?.dataset.startsAt),
      });
      return `${thanks} You can see or cancel it in your basket.`;
    } catch (error) {
      console.error(
        "Unable to save the pickup request in this browser.",
        error,
      );
      return `${thanks} Please note the reference: this browser couldn't save the request to your basket.`;
    }
  };

  handleFormSubmission(
    form,
    findElement(".pickup-form__status", HTMLElement, form),
    "Thanks! Ama has your request. She'll call you to confirm before you come.",
    () => {
      updatePickupChoices();
      checkPickupDay();
      // A new code for each request sent.
      reference.value = createPickupReference();
    },
    rememberRequest,
  );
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
  setUpPickupForm(selectedProduct);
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
    // The number beside "Saved products", only when there is something to count.
    const headingCount = document.querySelector("[data-saved-count]");
    if (headingCount instanceof HTMLElement) {
      headingCount.textContent = String(favoriteProducts.length);
      headingCount.hidden = favoriteProducts.length === 0;
    }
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
    button.dataset.favorite = String(isFavorite);
    const label = button.querySelector("span");
    if (label) {
      // A button with words: the words are its name.
      label.textContent = isFavorite
        ? "Remove from favorites"
        : "Add to favorites";
    } else {
      // A heart only: the name says which product.
      button.setAttribute(
        "aria-label",
        `${isFavorite ? "Remove" : "Add"} ${product.name} ${
          isFavorite ? "from" : "to"
        } favorites`,
      );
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

  window.addEventListener(favoritesChangeEvent, (event) => {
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
