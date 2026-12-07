import plantCareData from "../data/plant-care.json";
import { getProductById } from "../data/product-catalog.js";

const diagnostic = plantCareData.interactiveDiagnostic;
const problems = plantCareData.plantProblems;
const causes = plantCareData.causes;
const stageStatus = document.querySelector("#plant-doctor-step");
const progressRoot = document.querySelector("#plant-doctor-progress");
const stageContentRoot = document.querySelector("#plant-doctor-stage-content");
const backButton = document.querySelector("#plant-doctor-back");
const continueButton = document.querySelector("#plant-doctor-continue");
const resetButton = document.querySelector("#plant-doctor-reset");

if (
  !Array.isArray(problems) ||
  problems.length === 0 ||
  !causes ||
  !diagnostic?.soilQuestion ||
  !stageStatus ||
  !progressRoot ||
  !stageContentRoot ||
  !backButton ||
  !continueButton ||
  !resetButton
) {
  throw new Error("Plant Doctor data or page elements are missing.");
}

const stepNames = ["Plant", "Symptoms", "Soil", "Diagnosis"];
const lastStage = stepNames.length;
const returnStateKey = "plantDoctorReturnState";
let stage = 1;
let plantName = "";
const selectedSymptoms = new Set();
let soilAnswer = "normal";

// When the user opens a recommended product and comes back, show their
// diagnosis again. sessionStorage can be blocked by the browser, so every
// call is wrapped in try/catch and simply does nothing if it fails.
let savedReturnState;
try {
  savedReturnState = sessionStorage.getItem(returnStateKey);
  sessionStorage.removeItem(returnStateKey);
} catch {
  savedReturnState = null;
}

if (savedReturnState) {
  try {
    const savedState = JSON.parse(savedReturnState);
    const validSymptoms =
      savedState.selectedSymptoms.length > 0 &&
      savedState.selectedSymptoms.every((id) =>
        problems.some((problem) => problem.id === id),
      );
    const validSoil = diagnostic.soilQuestion.options.some(
      (option) => option.id === savedState.soilAnswer,
    );

    if (savedState.version === 2 && validSymptoms && validSoil) {
      stage = lastStage;
      plantName = savedState.plantName;
      savedState.selectedSymptoms.forEach((id) => selectedSymptoms.add(id));
      soilAnswer = savedState.soilAnswer;
    }
  } catch (error) {
    console.warn("Ignored invalid Plant Doctor return state.", error);
  }
}

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    try {
      sessionStorage.removeItem(returnStateKey);
    } catch {
      // Storage blocked: nothing was saved.
    }
  }
});

function saveReturnState() {
  try {
    sessionStorage.setItem(
      returnStateKey,
      JSON.stringify({
        version: 2,
        plantName,
        selectedSymptoms: [...selectedSymptoms],
        soilAnswer,
      }),
    );
  } catch {
    // Storage blocked: the user starts again when they come back.
  }
}

function createTextList(items, tagName = "ul") {
  const list = document.createElement(tagName);
  for (const text of items) {
    const item = document.createElement("li");
    item.textContent = text;
    list.appendChild(item);
  }
  return list;
}

// A disabled button can't get keyboard focus, so keyboard and screen reader
// users would skip it without knowing it exists. aria-disabled keeps it
// focusable, and the click handler explains what to do instead.
function setButtonAvailable(button, available) {
  button.setAttribute("aria-disabled", String(!available));
}

function createStepHeading(text) {
  const heading = document.createElement("h3");
  heading.className = "plant-doctor__question";
  heading.tabIndex = -1;
  heading.textContent = text;
  return heading;
}

// --- Step 1: plant name -------------------------------------------------

function createPlantStep() {
  const heading = createStepHeading("Which plant is it?");

  const label = document.createElement("label");
  label.className = "plant-doctor__field-label";
  label.htmlFor = "plant-doctor-plant-name";
  label.textContent = "Plant name (optional)";

  const input = document.createElement("input");
  input.id = "plant-doctor-plant-name";
  input.className = "plant-doctor__text-input";
  input.type = "text";
  input.autocomplete = "off";
  input.placeholder = "For example: Snake Plant";
  input.value = plantName;
  input.addEventListener("input", () => {
    plantName = input.value;
  });

  const helper = document.createElement("p");
  helper.className = "plant-doctor__hint";
  helper.textContent = "Don't know the name? Leave it blank.";

  stageContentRoot.append(heading, label, input, helper);
  return heading;
}

// --- Step 2: symptoms -----------------------------------------------------

function createSymptomStep() {
  const heading = createStepHeading("What do you see on your plant?");

  const prompt = document.createElement("p");
  prompt.className = "plant-doctor__prompt";
  prompt.id = "plant-doctor-symptom-help";
  prompt.textContent = `Choose up to ${diagnostic.maxSymptoms}.`;

  const fieldset = document.createElement("fieldset");
  fieldset.className = "plant-doctor__symptom-group";
  fieldset.setAttribute("aria-describedby", prompt.id);

  const legend = document.createElement("legend");
  legend.textContent = "Plant symptoms";
  fieldset.appendChild(legend);

  const selectionStatus = document.createElement("p");
  selectionStatus.id = "plant-doctor-symptom-status";
  selectionStatus.className = "plant-doctor__hint";
  selectionStatus.setAttribute("role", "status");
  selectionStatus.setAttribute("aria-live", "polite");

  const checkboxes = [];
  function updateSelectionStatus() {
    const selectedCount = selectedSymptoms.size;
    selectionStatus.textContent = `${selectedCount} of ${diagnostic.maxSymptoms} chosen.`;

    // Once the limit is reached, mark the unticked boxes as unavailable.
    // We use aria-disabled instead of disabled so keyboard and screen
    // reader users can still reach them and hear why they can't tick them.
    for (const checkbox of checkboxes) {
      const full = selectedCount >= diagnostic.maxSymptoms && !checkbox.checked;
      checkbox.setAttribute("aria-disabled", String(full));
    }

    setButtonAvailable(continueButton, selectedCount > 0);
  }

  for (const problem of problems) {
    const label = document.createElement("label");
    label.className = "plant-doctor__symptom-option";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "plant-doctor-symptoms";
    checkbox.value = problem.id;
    checkbox.checked = selectedSymptoms.has(problem.id);
    checkbox.setAttribute("aria-describedby", selectionStatus.id);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked && selectedSymptoms.size >= diagnostic.maxSymptoms) {
        checkbox.checked = false;
        selectionStatus.textContent = `You can choose up to ${diagnostic.maxSymptoms}. Untick one first.`;
        return;
      }
      if (checkbox.checked) {
        selectedSymptoms.add(problem.id);
      } else {
        selectedSymptoms.delete(problem.id);
      }
      updateSelectionStatus();
    });
    // Checkboxes normally tick with Space. Many people try Enter first,
    // so let Enter tick them too.
    checkbox.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        checkbox.click();
      }
    });
    checkboxes.push(checkbox);

    const copy = document.createElement("span");
    copy.className = "plant-doctor__symptom-copy";

    const title = document.createElement("strong");
    title.textContent = problem.title;

    const summary = document.createElement("span");
    summary.textContent = problem.shortSummary;

    copy.append(title, summary);
    label.append(checkbox, copy);
    fieldset.appendChild(label);
  }

  updateSelectionStatus();
  stageContentRoot.append(heading, prompt, fieldset, selectionStatus);
  return heading;
}

// --- Step 3: soil ---------------------------------------------------------
// The soil tells overwatering and underwatering apart. They look the same
// but need opposite fixes.

function createSoilStep() {
  const heading = createStepHeading("How does the soil feel?");

  const helper = document.createElement("p");
  helper.className = "plant-doctor__hint";
  helper.textContent = "Push your finger about 5 cm into the soil.";

  const fieldset = document.createElement("fieldset");
  fieldset.className = "plant-doctor__symptom-group";

  const legend = document.createElement("legend");
  legend.textContent = diagnostic.soilQuestion.label;
  fieldset.appendChild(legend);

  for (const option of diagnostic.soilQuestion.options) {
    const label = document.createElement("label");
    label.className = "plant-doctor__symptom-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "plant-doctor-soil";
    radio.value = option.id;
    radio.checked = option.id === soilAnswer;
    radio.addEventListener("change", () => {
      soilAnswer = option.id;
    });

    const text = document.createElement("span");
    text.textContent = option.label;

    label.append(radio, text);
    fieldset.appendChild(label);
  }

  stageContentRoot.append(heading, helper, fieldset);
  return heading;
}

// --- Step 4: diagnosis ----------------------------------------------------

// Scoring:
// 1. Every cause listed under a chosen symptom gets `symptomPoints`.
// 2. The soil answer gives `soilPoints` to the causes it supports and
//    removes the causes it rules out (e.g. dry soil rules out overwatering).
// 3. The highest score is the diagnosis. If two causes tie, the one that
//    appears first in the data wins, because each symptom lists its most
//    common cause first (and Array.sort keeps that order for ties).
function getDiagnosis() {
  const scores = new Map(); // causeId → points

  for (const problem of problems) {
    if (!selectedSymptoms.has(problem.id)) {
      continue;
    }
    for (const cause of problem.possibleCauses) {
      const id = cause.diagnosticCauseId;
      scores.set(id, (scores.get(id) ?? 0) + diagnostic.symptomPoints);
    }
  }

  const soil = diagnostic.soilQuestion.options.find(
    (option) => option.id === soilAnswer,
  );
  for (const id of soil.supports) {
    if (scores.has(id)) {
      scores.set(id, scores.get(id) + diagnostic.soilPoints);
    }
  }
  // Only rule a cause out if another one is left, so there's always an answer.
  for (const id of soil.rulesOut) {
    if (scores.size > 1) {
      scores.delete(id);
    }
  }

  const rankedIds = [...scores.keys()].sort(
    (first, second) => scores.get(second) - scores.get(first),
  );

  return {
    main: causes[rankedIds[0]],
    others: rankedIds.slice(1, 4).map((id) => causes[id]),
  };
}

function createHeading(text) {
  const heading = document.createElement("h4");
  heading.textContent = text;
  return heading;
}

function createProductCards(products) {
  const grid = document.createElement("div");
  grid.className = "plant-doctor__products";

  for (const { id, reason } of products) {
    const product = getProductById(id);
    if (!product) {
      continue;
    }

    const link = document.createElement("a");
    link.className = "plant-doctor__product-link";
    link.href = product.detailsUrl;
    link.addEventListener("click", saveReturnState);

    const image = document.createElement("img");
    image.src = product.image;
    // The product name is already in the link, so the image is decorative.
    image.alt = "";
    image.loading = "lazy";

    const details = document.createElement("div");
    details.className = "plant-doctor__product-details";

    const name = document.createElement("h5");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "plant-doctor__product-price";
    price.textContent = `GH₵ ${product.price}`;

    const viewLink = document.createElement("span");
    viewLink.className = "plant-doctor__product-action";
    viewLink.textContent = "View product";

    details.append(name, price, viewLink);
    link.append(image, details);

    // Why this product helps with the problem.
    const card = document.createElement("article");
    card.className = "plant-doctor__product";
    card.append(link, createTextList([reason]));
    grid.appendChild(card);
  }

  return grid;
}

// Other possible causes, closed by default so the main answer stays clear.
function createRelatedProblem(cause) {
  const details = document.createElement("details");
  details.className = "plant-doctor__related";

  const summary = document.createElement("summary");
  summary.textContent = cause.name;

  const explanation = document.createElement("p");
  explanation.textContent = cause.explanation;

  details.append(summary, explanation, createTextList(cause.steps, "ol"));
  return details;
}

function createShopVisitCard() {
  const { name, address } = plantCareData.shopInfo;
  const mapQuery = encodeURIComponent(`${name}, ${address}`);

  const section = document.createElement("section");
  section.className = "plant-doctor__shop-visit";

  const heading = document.createElement("h4");
  heading.textContent = name;

  const addressLink = document.createElement("a");
  addressLink.className = "plant-doctor__shop-address";
  addressLink.setAttribute(
    "aria-label",
    `Find ${name} on Google Maps at ${address} (opens in a new tab)`,
  );
  addressLink.href = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  addressLink.target = "_blank";
  addressLink.rel = "noopener noreferrer";
  addressLink.textContent = address;

  section.append(heading, addressLink);
  return section;
}

function createDiagnosisResult() {
  const { main, others } = getDiagnosis();
  const section = document.createElement("section");
  section.className = "plant-diagnosis";

  if (!main) {
    const message = document.createElement("p");
    message.textContent =
      "We couldn't find a match. Go back and check your answers.";
    section.append(message, createShopVisitCard());
    return section;
  }

  const problem = document.createElement("p");
  problem.className = "plant-diagnosis__problem";
  problem.textContent = main.name;

  const explanation = document.createElement("p");
  explanation.textContent = main.explanation;

  section.append(
    createHeading("Problem"),
    problem,
    createHeading("Possible cause"),
    explanation,
    createHeading("Steps to fix"),
    createTextList(main.steps, "ol"),
  );

  if (main.products.length > 0) {
    section.append(
      createHeading("Recommended products"),
      createProductCards(main.products),
    );
  }

  if (others.length > 0) {
    section.append(
      createHeading("Related problems"),
      ...others.map(createRelatedProblem),
    );
  }

  section.append(
    createHeading("Prevention tips"),
    createTextList(main.prevention),
    createShopVisitCard(),
  );
  return section;
}

function createResultStep() {
  const heading = createStepHeading(
    plantName.trim()
      ? `Plant Diagnosis: ${plantName.trim()}`
      : "Plant Diagnosis",
  );
  stageContentRoot.append(heading, createDiagnosisResult());
  return heading;
}

// --- Drawing the current step ---------------------------------------------

function renderStage({ focus = false } = {}) {
  stageContentRoot.replaceChildren();
  stageStatus.textContent = `Step ${stage} of ${lastStage}: ${stepNames[stage - 1]}`;

  for (const item of progressRoot.querySelectorAll("[data-step]")) {
    const active = Number(item.dataset.step) === stage;
    const complete = Number(item.dataset.step) < stage;
    item.classList.toggle("is-active", active);
    item.classList.toggle("is-complete", complete);
    if (active) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  }

  backButton.hidden = stage === 1;
  resetButton.hidden = stage !== lastStage;
  continueButton.hidden = stage === lastStage;
  setButtonAvailable(
    continueButton,
    !(stage === 2 && selectedSymptoms.size === 0),
  );
  continueButton.textContent = stage === 3 ? "See diagnosis" : "Continue";

  let heading;
  if (stage === 1) {
    heading = createPlantStep();
  } else if (stage === 2) {
    heading = createSymptomStep();
  } else if (stage === 3) {
    heading = createSoilStep();
  } else {
    heading = createResultStep();
  }

  if (focus) {
    heading.focus();
  }
}

continueButton.addEventListener("click", () => {
  if (stage === 2 && selectedSymptoms.size === 0) {
    const status = document.querySelector("#plant-doctor-symptom-status");
    status.textContent = "Choose at least one symptom to continue.";
    return;
  }
  stage += 1;
  renderStage({ focus: true });
});

backButton.addEventListener("click", () => {
  if (stage > 1) {
    stage -= 1;
  }
  renderStage({ focus: true });
});

resetButton.addEventListener("click", () => {
  stage = 1;
  plantName = "";
  selectedSymptoms.clear();
  soilAnswer = "normal";
  renderStage({ focus: true });
});

renderStage();
