import { plantCare } from "../data/plant-care-data";
import { findElement } from "../lib/page-elements";
import type {
  CareFilterId,
  PlantProblem,
  PlantTypeGuide,
} from "../types/plant-care";
import defaultPlantIllustration from "../../images/plant-care-illustration.svg";

/** One card in the grid: either a symptom or a plant-type care guide. */
type CatalogItem =
  | { readonly kind: "problem"; readonly data: PlantProblem }
  | { readonly kind: "guide"; readonly data: PlantTypeGuide };

// The care data stores image paths (e.g. "symptoms/roots-out-bottom.jpg"), so
// load the image folders with Vite and look each path up when building a card.
const images: Record<string, unknown> = import.meta.glob(
  "/images/{symptoms,products,hero}/*.{jpg,webp}",
  { eager: true, import: "default" },
);

function getImageUrl(path: string): string {
  const url = images[`/images/${path}`];
  return typeof url === "string"
    ? url
    : `${import.meta.env.BASE_URL}images/${path}`;
}

let activeGuideCategory: CareFilterId = "all";
let guideSearchQuery = "";

// --- 1. Unified Plant Problems & Care Guides Grid + Filter/Search ---
const catalogGrid = findElement("#common-problems-grid", HTMLElement);
const guideDetailRoot = findElement("#care-guide-detail", HTMLElement);
const guideFiltersRoot = findElement("#care-guide-filters", HTMLElement);
const guideSearchInput = findElement("#care-guide-search", HTMLInputElement);
const paginationRoot = findElement("#care-pagination", HTMLElement);
const previousPageButton = findElement(
  "#care-pagination-previous",
  HTMLButtonElement,
);
const nextPageButton = findElement("#care-pagination-next", HTMLButtonElement);
const pageStatus = findElement("#care-pagination-status", HTMLElement);

const resultsStatus = findElement("#care-results-status", HTMLElement);

const PAGE_SIZE = 3;
let currentPage = 1;
let currentPageCount = 0;
// The "Read more" button that opened the detail view, so the Back button
// can return keyboard focus to it.
let lastOpenedButton: HTMLButtonElement | null = null;

function showCatalogList(): void {
  if (catalogGrid) {
    catalogGrid.hidden = false;
  }
  if (paginationRoot) {
    paginationRoot.hidden = currentPageCount <= 1;
  }
  if (guideDetailRoot) {
    guideDetailRoot.hidden = true;
    guideDetailRoot.replaceChildren();
  }
}

function showInPlaceDetail(article: HTMLElement): void {
  if (!guideDetailRoot) {
    return;
  }
  if (catalogGrid) {
    catalogGrid.hidden = true;
  }
  if (paginationRoot) {
    paginationRoot.hidden = true;
  }
  guideDetailRoot.replaceChildren(article);
  guideDetailRoot.hidden = false;
  document
    .querySelector("#common-problems")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

  // The button that was clicked is now hidden, so move focus to the
  // detail heading. Screen readers then read the new content.
  const heading = article.querySelector("h3");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function createBackButton(): HTMLButtonElement {
  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "btn btn--outline";
  backBtn.setAttribute("aria-label", "Back to all guides");
  backBtn.textContent = "← Back to all guides";
  backBtn.addEventListener("click", () => {
    showCatalogList();
    lastOpenedButton?.focus();
  });
  return backBtn;
}

function renderProblemDetail(problem: PlantProblem): void {
  const article = createAdviceCard(problem);

  const actions = document.createElement("div");
  actions.className = "care-detail__actions";
  actions.appendChild(createBackButton());

  article.appendChild(actions);
  showInPlaceDetail(article);
}

/** The card photo, or Ama's illustration when the entry has no photo. */
function createCardMedia(item: PlantProblem | PlantTypeGuide): HTMLElement {
  const media = document.createElement("div");
  media.className = "care-problem-card__media";

  const img = document.createElement("img");
  if (item.image === undefined) {
    img.src = defaultPlantIllustration;
    img.alt = "";
  } else {
    img.src = getImageUrl(item.image);
    img.alt = item.imageAlt;
  }
  img.loading = "lazy";
  img.decoding = "async";
  media.appendChild(img);
  return media;
}

function createProblemCard(problem: PlantProblem): HTMLElement {
  const card = document.createElement("article");
  card.className = "care-problem-card";
  card.appendChild(createCardMedia(problem));

  const body = document.createElement("div");
  body.className = "care-problem-card__body";

  const badge = document.createElement("p");
  badge.className = "care-problem-card__category";
  badge.textContent = problem.category;

  const title = document.createElement("h3");
  title.className = "care-problem-card__title";
  title.textContent = problem.title;

  const summary = document.createElement("p");
  summary.className = "care-problem-card__summary";
  summary.textContent = problem.shortSummary;

  const action = document.createElement("button");
  action.type = "button";
  action.className = "care-problem-card__cta";
  action.textContent = "Read more →";
  // Every card has a "Read more" button, so give each one a unique name.
  action.setAttribute("aria-label", `Read more about ${problem.title}`);

  const handleSelect = (): void => {
    lastOpenedButton = action;
    renderProblemDetail(problem);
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

function renderGuideDetail(guide: PlantTypeGuide): void {
  if (!guideDetailRoot) {
    return;
  }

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
  const rows: readonly (readonly [label: string, value: string])[] = [
    ["Light", guide.light],
    ["Watering", guide.watering],
  ];
  for (const [label, value] of rows) {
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
  actions.className = "care-detail__actions";

  actions.appendChild(createBackButton());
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

function createGuideCard(guide: PlantTypeGuide): HTMLElement {
  const card = document.createElement("article");
  card.id = guide.id;
  card.className = "care-problem-card";
  card.appendChild(createCardMedia(guide));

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
  action.setAttribute("aria-label", `Read the ${guide.name} care guide`);

  const handleOpen = (): void => {
    lastOpenedButton = action;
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

function matchesSearch(fields: readonly string[], query: string): boolean {
  return !query || fields.join(" ").toLowerCase().includes(query);
}

function getFilteredItems(): {
  matchingProblems: readonly PlantProblem[];
  matchingGuides: readonly PlantTypeGuide[];
} {
  const query = guideSearchQuery.trim().toLowerCase();

  // "all" shows both kinds; each tab hides the other kind.
  const matchingProblems =
    activeGuideCategory === "guides"
      ? []
      : plantCare.plantProblems.filter((problem) =>
          matchesSearch(
            [
              problem.title,
              problem.shortSummary,
              problem.category,
              problem.quickCheck,
              ...problem.tags,
            ],
            query,
          ),
        );

  const matchingGuides =
    activeGuideCategory === "problems"
      ? []
      : plantCare.plantTypeGuides.filter((guide) =>
          matchesSearch(
            [
              guide.name,
              guide.categoryLabel,
              guide.summary,
              guide.light,
              guide.watering,
              ...guide.tips,
              ...guide.keywords,
            ],
            query,
          ),
        );

  return { matchingProblems, matchingGuides };
}

function createCatalogCard(item: CatalogItem): HTMLElement {
  switch (item.kind) {
    case "problem":
      return createProblemCard(item.data);
    case "guide":
      return createGuideCard(item.data);
    default: {
      const unhandled: never = item;
      return unhandled;
    }
  }
}

function renderCatalogGrid(): void {
  if (!catalogGrid) {
    return;
  }

  const { matchingProblems, matchingGuides } = getFilteredItems();
  const items: readonly CatalogItem[] = [
    ...matchingProblems.map((data): CatalogItem => ({ kind: "problem", data })),
    ...matchingGuides.map((data): CatalogItem => ({ kind: "guide", data })),
  ];
  currentPageCount = Math.ceil(items.length / PAGE_SIZE);
  currentPage = Math.min(currentPage, Math.max(currentPageCount, 1));
  catalogGrid.replaceChildren();

  // Tell screen reader users how many results the search or filter found.
  if (resultsStatus) {
    resultsStatus.textContent =
      items.length === 1 ? "1 result" : `${items.length} results`;
  }

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "care-checker__error";
    empty.textContent =
      "No symptoms or care guides match your search. Clear the search or choose All.";
    catalogGrid.appendChild(empty);
    updatePagination();
    return;
  }

  const fragment = document.createDocumentFragment();

  const pageItems = items.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  for (const item of pageItems) {
    fragment.appendChild(createCatalogCard(item));
  }

  catalogGrid.appendChild(fragment);
  updatePagination();
}

function updatePagination(): void {
  if (!paginationRoot || !pageStatus) {
    return;
  }

  paginationRoot.hidden = currentPageCount <= 1;
  pageStatus.textContent = currentPageCount
    ? `Page ${currentPage} of ${currentPageCount}`
    : "";
  // aria-disabled (not disabled) keeps the buttons in the Tab order, so
  // keyboard users can always find both. The click handlers do nothing
  // on the first or last page.
  previousPageButton?.setAttribute("aria-disabled", String(currentPage <= 1));
  nextPageButton?.setAttribute(
    "aria-disabled",
    String(currentPage >= currentPageCount),
  );
}

function renderGuideFilters(): void {
  if (!guideFiltersRoot) {
    return;
  }

  guideFiltersRoot.replaceChildren();
  for (const cat of plantCare.guideCategories) {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = cat.id === activeGuideCategory;
    btn.className = `care-controls__pill${isActive ? " is-active" : ""}`;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.textContent = cat.label;
    btn.addEventListener("click", () => {
      activeGuideCategory = cat.id;
      currentPage = 1;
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
    currentPage = 1;
    showCatalogList();
    renderCatalogGrid();
  });
}

if (previousPageButton) {
  previousPageButton.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage -= 1;
      renderCatalogGrid();
    }
  });
}

if (nextPageButton) {
  nextPageButton.addEventListener("click", () => {
    if (currentPage < currentPageCount) {
      currentPage += 1;
      renderCatalogGrid();
    }
  });
}

function createAdviceCard(problem: PlantProblem): HTMLElement {
  const article = document.createElement("article");
  article.className = "care-checker__card";

  const category = document.createElement("p");
  category.className = "care-checker__category";
  category.textContent = problem.category;

  const title = document.createElement("h3");
  title.textContent = problem.title;

  const quickCheck = document.createElement("p");
  quickCheck.textContent = `Quick check: ${problem.quickCheck}`;

  article.append(category, title, quickCheck);

  if (problem.amasTips) {
    const adviceHeading = document.createElement("h4");
    adviceHeading.textContent = "Ama's advice";

    const advice = document.createElement("ul");
    for (const tip of problem.amasTips) {
      const item = document.createElement("li");
      item.textContent = tip;
      advice.appendChild(item);
    }
    article.append(adviceHeading, advice);
  }

  const stepsHeading = document.createElement("h4");
  stepsHeading.textContent = "Possible causes and quick fix steps";
  article.appendChild(stepsHeading);

  for (const cause of problem.possibleCauses) {
    const causeTitle = document.createElement("h5");
    causeTitle.textContent = cause.cause;

    const howToIdentify = document.createElement("p");
    howToIdentify.textContent = cause.howToIdentify;

    const steps = document.createElement("ol");
    for (const solution of cause.solutions) {
      const item = document.createElement("li");
      item.textContent = solution;
      steps.appendChild(item);
    }

    article.append(causeTitle, howToIdentify, steps);
  }

  return article;
}

// Initial render
renderGuideFilters();
renderCatalogGrid();
