import { CARE_GUIDE_DATA } from "../data/care-guide.js";

const SHELF_STORAGE_KEY = "amas_plant_shelf";
const MS_PER_DAY = 1000 * 60 * 60 * 24;

let activeGuideCategory = "all";
let guideSearchQuery = "";

// --- Storage helpers ---
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save ${key} to localStorage.`, error);
  }
}

function getShelf() {
  const saved = readStorage(SHELF_STORAGE_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

function saveShelf(items) {
  writeStorage(SHELF_STORAGE_KEY, items);
}

// --- 1. Unified Plant Problems & Care Guides Grid + Filter/Search ---
const catalogGrid = document.querySelector("#common-problems-grid");
const guideDetailRoot = document.querySelector("#care-guide-detail");
const guideFiltersRoot = document.querySelector("#care-guide-filters");
const guideSearchInput = document.querySelector("#care-guide-search");

let activeGuideDetailId = null;

const form = document.querySelector("#care-symptom-form");
const symptomOptions = document.querySelector("#care-symptom-options");
const resultRoot = document.querySelector("#care-checker-result");

function showCatalogList() {
  activeGuideDetailId = null;
  if (catalogGrid) {
    catalogGrid.hidden = false;
  }
  if (guideDetailRoot) {
    guideDetailRoot.hidden = true;
    guideDetailRoot.replaceChildren();
  }
}

function showInPlaceDetail(article) {
  if (!guideDetailRoot) {
    return;
  }
  if (catalogGrid) {
    catalogGrid.hidden = true;
  }
  guideDetailRoot.replaceChildren(article);
  guideDetailRoot.hidden = false;
  document
    .querySelector("#common-problems")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createBackButton() {
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "btn btn--outline";
  backBtn.textContent = "← Back to all guides";
  backBtn.addEventListener("click", showCatalogList);
  return backBtn;
}

function renderProblemDetail(symptom) {
  activeGuideDetailId = null;

  const article = createAdviceCard(symptom);

  const contact = document.createElement("div");
  contact.className = "care-checker__contact";

  const contactMessage = document.createElement("p");
  contactMessage.textContent = `Still unsure? Send this symptom to ${CARE_GUIDE_DATA.shopInfo.name} at ${CARE_GUIDE_DATA.shopInfo.address}.`;
  contact.appendChild(contactMessage);

  const whatsappLink = createWhatsAppLink([symptom]);
  if (whatsappLink) {
    contact.appendChild(whatsappLink);
  }

  const actions = document.createElement("div");
  actions.className = "care-shelf__actions";
  actions.appendChild(createBackButton());

  article.append(contact, actions);
  showInPlaceDetail(article);
}

function toggleShelfItem(guideId) {
  const shelf = getShelf();
  const exists = shelf.some((item) => item.id === guideId);
  const updated = exists
    ? shelf.filter((item) => item.id !== guideId)
    : [...shelf, { id: guideId, lastWateredDate: Date.now() }];

  saveShelf(updated);
  renderShelf();
  if (activeGuideDetailId === guideId) {
    const guide = CARE_GUIDE_DATA.plantGuides.find(
      (item) => item.id === guideId,
    );
    if (guide) {
      renderGuideDetail(guide);
    }
  }
}

function createCardMedia(image, alt) {
  const media = document.createElement("div");
  media.className = "care-problem-card__media";

  const img = document.createElement("img");
  img.src = image;
  img.alt = alt;
  img.loading = "lazy";
  img.decoding = "async";
  media.appendChild(img);
  return media;
}

function createProblemCard(symptom) {
  const card = document.createElement("article");
  card.className = "care-problem-card";

  if (symptom.image) {
    card.appendChild(
      createCardMedia(symptom.image, symptom.imageAlt ?? symptom.label),
    );
  }

  const body = document.createElement("div");
  body.className = "care-problem-card__body";

  const badge = document.createElement("p");
  badge.className = "care-problem-card__category";
  badge.textContent = symptom.category;

  const title = document.createElement("h3");
  title.className = "care-problem-card__title";
  title.textContent = symptom.label;

  const summary = document.createElement("p");
  summary.className = "care-problem-card__summary";
  summary.textContent = symptom.shortSummary;

  const action = document.createElement("button");
  action.type = "button";
  action.className = "care-problem-card__cta";
  action.textContent = "Read more →";

  const handleSelect = () => {
    renderProblemDetail(symptom);
  };

  action.addEventListener("click", (event) => {
    event.stopPropagation();
    handleSelect();
  });
  card.addEventListener("click", handleSelect);

  body.append(badge, title, summary, action);
  card.appendChild(body);
  return card;
}

function renderGuideDetail(guide) {
  if (!guideDetailRoot) {
    return;
  }

  activeGuideDetailId = guide.id;
  const savedIds = new Set(getShelf().map((item) => item.id));
  const isSaved = savedIds.has(guide.id);

  const article = document.createElement("article");
  article.className = "care-checker__card";

  const category = document.createElement("p");
  category.className = "care-checker__category";
  category.textContent = guide.categoryLabel;

  const title = document.createElement("h3");
  title.textContent = guide.name;

  const summary = document.createElement("p");
  summary.textContent = guide.summary;

  const meta = document.createElement("dl");
  meta.className = "care-card__meta";
  for (const [label, value] of [
    ["Light", guide.light],
    ["Watering", guide.watering],
  ]) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    row.append(dt, dd);
    meta.appendChild(row);
  }

  const tipsHeading = document.createElement("h4");
  tipsHeading.textContent = "Care tips";

  const tipsList = document.createElement("ul");
  tipsList.className = "care-card__tips";
  for (const tip of guide.tips) {
    const li = document.createElement("li");
    li.textContent = tip;
    tipsList.appendChild(li);
  }

  const actions = document.createElement("div");
  actions.className = "care-shelf__actions";

  const shelfBtn = document.createElement("button");
  shelfBtn.type = "button";
  shelfBtn.className = `btn btn--primary care-guide__shelf-btn${
    isSaved ? " is-saved" : ""
  }`;
  shelfBtn.setAttribute("aria-pressed", String(isSaved));
  shelfBtn.textContent = isSaved ? "Saved to My Shelf" : "Save to My Shelf";
  shelfBtn.addEventListener("click", () => {
    toggleShelfItem(guide.id);
  });

  actions.append(shelfBtn, createBackButton());
  article.append(
    category,
    title,
    summary,
    meta,
    tipsHeading,
    tipsList,
    actions,
  );

  showInPlaceDetail(article);
}

function createGuideCard(guide) {
  const card = document.createElement("article");
  card.id = guide.id;
  card.className = "care-problem-card";

  if (guide.image) {
    card.appendChild(
      createCardMedia(guide.image, guide.imageAlt ?? guide.name),
    );
  }

  const body = document.createElement("div");
  body.className = "care-problem-card__body";

  const badge = document.createElement("p");
  badge.className = "care-problem-card__category";
  badge.textContent = guide.categoryLabel;

  const title = document.createElement("h3");
  title.className = "care-problem-card__title";
  title.textContent = guide.name;

  const summary = document.createElement("p");
  summary.className = "care-problem-card__summary";
  summary.textContent = guide.summary;

  const action = document.createElement("button");
  action.type = "button";
  action.className = "care-problem-card__cta";
  action.textContent = "Read care guide →";

  const handleOpen = () => {
    renderGuideDetail(guide);
  };

  action.addEventListener("click", (event) => {
    event.stopPropagation();
    handleOpen();
  });
  card.addEventListener("click", handleOpen);

  body.append(badge, title, summary, action);
  card.appendChild(body);
  return card;
}

function getFilteredItems() {
  const query = guideSearchQuery.trim().toLowerCase();

  const matchingProblems = CARE_GUIDE_DATA.symptoms.filter((symptom) => {
    const matchesCategory =
      activeGuideCategory === "all" ||
      activeGuideCategory === "problems" ||
      (symptom.plantTypes && symptom.plantTypes.includes(activeGuideCategory));

    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchable = [
      symptom.label,
      symptom.shortSummary,
      symptom.category,
      symptom.diagnosis,
      ...(symptom.keywords ?? []),
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  const matchingGuides = CARE_GUIDE_DATA.plantGuides.filter((guide) => {
    if (activeGuideCategory === "problems") {
      return false;
    }

    const matchesCategory =
      activeGuideCategory === "all" || guide.category === activeGuideCategory;
    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const searchable = [
      guide.name,
      guide.categoryLabel,
      guide.summary,
      guide.light,
      guide.watering,
      ...guide.tips,
      ...guide.keywords,
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  return { matchingProblems, matchingGuides };
}

function renderCatalogGrid() {
  if (!catalogGrid) {
    return;
  }

  const { matchingProblems, matchingGuides } = getFilteredItems();
  catalogGrid.replaceChildren();

  if (matchingProblems.length === 0 && matchingGuides.length === 0) {
    const empty = document.createElement("p");
    empty.className = "care-checker__error";
    empty.textContent =
      "No plant problems or care guides match your search. Try clearing the search box or choosing All.";
    catalogGrid.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const symptom of matchingProblems) {
    fragment.appendChild(createProblemCard(symptom));
  }

  for (const guide of matchingGuides) {
    fragment.appendChild(createGuideCard(guide));
  }

  catalogGrid.appendChild(fragment);
}

function renderGuideFilters() {
  if (!guideFiltersRoot) {
    return;
  }

  guideFiltersRoot.replaceChildren();
  for (const cat of CARE_GUIDE_DATA.guideCategories) {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = cat.id === activeGuideCategory;
    btn.className = `care-controls__pill${isActive ? " is-active" : ""}`;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.textContent = cat.label;
    btn.addEventListener("click", () => {
      activeGuideCategory = cat.id;
      showCatalogList();
      renderGuideFilters();
      renderCatalogGrid();
    });
    guideFiltersRoot.appendChild(btn);
  }
}

if (guideSearchInput) {
  guideSearchInput.addEventListener("input", () => {
    guideSearchQuery = guideSearchInput.value;
    showCatalogList();
    renderCatalogGrid();
  });
}

// --- 2. "Ask Ama" Interactive Symptom Troubleshooter ---
function populateSymptoms() {
  if (!symptomOptions) {
    return;
  }

  for (const [index, symptom] of CARE_GUIDE_DATA.symptoms.entries()) {
    const optionId = `care-symptom-${symptom.id}`;
    const label = document.createElement("label");
    label.className = "care-checker__symptom";
    label.htmlFor = optionId;

    const input = document.createElement("input");
    input.className = "care-checker__radio";
    input.type = "checkbox";
    input.name = "symptom";
    input.id = optionId;
    input.value = symptom.id;

    const number = document.createElement("span");
    number.className = "care-checker__symptom-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const text = document.createElement("span");
    text.className = "care-checker__symptom-text";

    const title = document.createElement("span");
    title.className = "care-checker__symptom-title";
    title.textContent = symptom.label;

    const category = document.createElement("span");
    category.className = "care-checker__symptom-category";
    category.textContent = symptom.category;

    const indicator = document.createElement("span");
    indicator.className = "care-checker__symptom-indicator";
    indicator.setAttribute("aria-hidden", "true");

    text.append(title, category);
    label.append(input, number, text, indicator);
    symptomOptions.appendChild(label);
  }

  symptomOptions.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    for (const input of symptomOptions.querySelectorAll(
      'input[name="symptom"]',
    )) {
      input.closest("label")?.classList.toggle("is-selected", input.checked);
    }
    if (resultRoot) {
      resultRoot.hidden = true;
    }
  });
}

function createWhatsAppLink(symptoms) {
  const phoneNumber = CARE_GUIDE_DATA.shopInfo.whatsappNumber.replace(
    /\D/g,
    "",
  );

  if (!/^233\d{9}$/.test(phoneNumber) || phoneNumber === "233000000000") {
    return null;
  }

  const symptomList = symptoms.map((s) => s.label).join(", ");
  const itemList = [
    ...new Set(symptoms.map((s) => s.recommendedProduct.name)),
  ].join(", ");

  const message = `Hi Ama! I used your Care Guide for: ${symptomList}. Do you have ${itemList} available at Okaishie Lane?`;

  const link = document.createElement("a");
  link.className = "btn btn--primary";
  link.href = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Ask Ama on WhatsApp";
  return link;
}

function createFollowUpBlock(followUp) {
  const box = document.createElement("div");
  box.className = "care-followup";

  const question = document.createElement("p");
  question.className = "care-followup__question";
  question.textContent = `Quick check: ${followUp.question}`;

  const btnGroup = document.createElement("div");
  btnGroup.className = "care-followup__options";

  const answerBox = document.createElement("p");
  answerBox.className = "care-followup__answer";
  answerBox.hidden = true;

  for (const option of followUp.options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "care-followup__btn";
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = option.label;
    btn.addEventListener("click", () => {
      for (const sibling of btnGroup.querySelectorAll("button")) {
        const active = sibling === btn;
        sibling.setAttribute("aria-pressed", String(active));
        sibling.classList.toggle("is-active", active);
      }
      answerBox.textContent = option.answer;
      answerBox.hidden = false;
    });
    btnGroup.appendChild(btn);
  }

  box.append(question, btnGroup, answerBox);
  return box;
}

function createRecommendation(symptom) {
  const section = document.createElement("section");
  section.className = "care-checker__recommendation";

  const heading = document.createElement("h4");
  heading.textContent = "Recommended from Ama's shop";

  const name = document.createElement("p");
  name.className = "care-checker__product-name";
  name.textContent = symptom.recommendedProduct.name;

  const reason = document.createElement("p");
  reason.textContent = symptom.recommendedProduct.reason;

  const shopLink = document.createElement("a");
  shopLink.className = "btn btn--outline";
  shopLink.href = `shop.html?category=${encodeURIComponent(
    symptom.recommendedProduct.shopCategory,
  )}`;
  shopLink.textContent = "View matching item in Shop";

  section.append(heading, name, reason, shopLink);
  return section;
}

function createAdviceCard(symptom) {
  const article = document.createElement("article");
  article.className = "care-checker__card";

  const category = document.createElement("p");
  category.className = "care-checker__category";
  category.textContent = symptom.category;

  const diagnosis = document.createElement("h3");
  diagnosis.textContent = symptom.diagnosis;

  const adviceHeading = document.createElement("h4");
  adviceHeading.textContent = "Ama's advice";

  const advice = document.createElement("p");
  advice.textContent = symptom.amasAdvice;

  article.append(category, diagnosis, adviceHeading, advice);

  if (symptom.followUp) {
    article.appendChild(createFollowUpBlock(symptom.followUp));
  }

  const stepsHeading = document.createElement("h4");
  stepsHeading.textContent = "Quick fix steps";

  const steps = document.createElement("ol");
  for (const actionStep of symptom.actionSteps) {
    const item = document.createElement("li");
    item.textContent = actionStep;
    steps.appendChild(item);
  }

  article.append(stepsHeading, steps, createRecommendation(symptom));
  return article;
}

function renderAdviceResults(selectedSymptoms) {
  if (!resultRoot) {
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "care-checker__results-list";

  for (const symptom of selectedSymptoms) {
    wrapper.appendChild(createAdviceCard(symptom));
  }

  const contact = document.createElement("div");
  contact.className = "care-checker__contact";

  const contactMessage = document.createElement("p");
  contactMessage.textContent = `Still unsure? Send these exact symptoms to ${CARE_GUIDE_DATA.shopInfo.name} at ${CARE_GUIDE_DATA.shopInfo.address}.`;
  contact.appendChild(contactMessage);

  const whatsappLink = createWhatsAppLink(selectedSymptoms);
  if (whatsappLink) {
    contact.appendChild(whatsappLink);
  }

  wrapper.appendChild(contact);
  resultRoot.replaceChildren(wrapper);
  resultRoot.hidden = false;
}

if (form && symptomOptions && resultRoot) {
  populateSymptoms();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const selectedIds = formData.getAll("symptom");
    const selectedSymptoms = CARE_GUIDE_DATA.symptoms.filter((item) =>
      selectedIds.includes(item.id),
    );

    if (selectedSymptoms.length === 0) {
      const prompt = document.createElement("p");
      prompt.className = "care-checker__error";
      prompt.textContent =
        "Please select at least one symptom above to get Ama's advice.";
      resultRoot.replaceChildren(prompt);
      resultRoot.hidden = false;
      return;
    }

    renderAdviceResults(selectedSymptoms);
  });
}

// --- 3. "My Plant Shelf" (Client-Side Care Tracker) ---
const shelfSection = document.querySelector("#plant-shelf");
const shelfList = document.querySelector("#plant-shelf-list");

function getDaysElapsed(timestamp) {
  return Math.max(0, Math.floor((Date.now() - timestamp) / MS_PER_DAY));
}

function getWateringStatus(guide, daysElapsed) {
  if (daysElapsed === 0) {
    return `Watered today — next soil check in ~${guide.wateringIntervalDays} days.`;
  }
  if (daysElapsed >= guide.wateringIntervalDays) {
    return `Last watered ${daysElapsed} day${daysElapsed === 1 ? "" : "s"} ago — check the soil today.`;
  }
  return `Last watered ${daysElapsed} day${daysElapsed === 1 ? "" : "s"} ago.`;
}

function renderShelf() {
  if (!shelfSection || !shelfList) {
    return;
  }

  const shelf = getShelf();

  if (shelf.length === 0) {
    shelfSection.hidden = true;
    shelfList.replaceChildren();
    return;
  }

  shelfSection.hidden = false;
  shelfList.replaceChildren();

  for (const entry of shelf) {
    const guide = CARE_GUIDE_DATA.plantGuides.find(
      (item) => item.id === entry.id,
    );
    if (!guide) {
      continue;
    }

    const li = document.createElement("li");
    li.className = "care-shelf__item";

    const info = document.createElement("div");
    info.className = "care-shelf__info";

    const title = document.createElement("strong");
    title.textContent = guide.name;

    const status = document.createElement("p");
    status.className = "care-shelf__status";
    status.textContent = getWateringStatus(
      guide,
      getDaysElapsed(entry.lastWateredDate),
    );

    info.append(title, status);

    const actions = document.createElement("div");
    actions.className = "care-shelf__actions";

    const waterBtn = document.createElement("button");
    waterBtn.type = "button";
    waterBtn.className = "btn btn--primary care-shelf__btn";
    waterBtn.textContent = "Mark as Watered Today";
    waterBtn.addEventListener("click", () => {
      const updated = getShelf().map((item) =>
        item.id === entry.id ? { ...item, lastWateredDate: Date.now() } : item,
      );
      saveShelf(updated);
      renderShelf();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn--outline care-shelf__btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      const updated = getShelf().filter((item) => item.id !== entry.id);
      saveShelf(updated);
      renderShelf();
      if (activeGuideDetailId === entry.id) {
        renderGuideDetail(guide);
      }
    });

    actions.append(waterBtn, removeBtn);
    li.append(info, actions);
    shelfList.appendChild(li);
  }
}

// Initial render
renderGuideFilters();
renderCatalogGrid();
renderShelf();
