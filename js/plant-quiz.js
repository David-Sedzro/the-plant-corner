import quizData from "../data/plant-quiz.json";
import { calculateRecommendations } from "./plant-recommendations.js";

const quizRoot = document.querySelector("#plant-quiz");
const questionTotal = quizData.questions.length;
const answers = {};
let questionIndex = 0;
let cataloguePlants = [];

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

async function loadCatalogue() {
  const response = await fetch(new URL("./shop.html", window.location.href));
  if (!response.ok) {
    throw new Error(`Shop catalogue request failed (${response.status}).`);
  }

  const markup = await response.text();
  const shopDocument = new DOMParser().parseFromString(markup, "text/html");
  return [
    ...shopDocument.querySelectorAll(
      ".product-card[data-category='houseplants']",
    ),
  ]
    .map((card) => {
      const link = card.querySelector(".product-card__body a[href]");
      const image = card.querySelector(".product-card__image");
      const priceText = card.querySelector(".product-card__price")?.textContent;
      const priceMatch = priceText?.match(/[\d,.]+/);
      const price = Number(priceMatch?.[0].replaceAll(",", ""));
      if (!card.id || !link || !image || !Number.isFinite(price)) return null;

      return {
        id: card.id,
        name: card.querySelector(".product-card__title")?.textContent.trim(),
        image: new URL(image.getAttribute("src"), window.location.href).href,
        imageAlt: image.alt,
        price,
        href: new URL(link.getAttribute("href"), window.location.href).href,
      };
    })
    .filter((plant) => plant?.name);
}

function buildQuizFrame() {
  quizRoot.replaceChildren();
  const card = makeElement("div", "plant-quiz__card");
  const intro = makeElement("div", "plant-quiz__intro");
  intro.append(
    makeElement("h2", "", quizData.title),
    makeElement("p", "plant-quiz__intro-copy", quizData.intro),
  );
  card.append(intro);

  const progress = makeElement("div", "plant-quiz__progress");
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Quiz progress");
  const progressTrack = makeElement("div", "plant-quiz__progress-track");
  const progressValue = makeElement("span", "plant-quiz__progress-value");
  progressTrack.append(progressValue);
  const progressLabel = makeElement("p", "plant-quiz__progress-label");
  progress.append(progressTrack, progressLabel);
  card.append(progress);

  const content = makeElement("div", "plant-quiz__content");
  content.id = "plant-quiz-content";
  content.setAttribute("aria-live", "polite");
  card.append(content);

  quizRoot.append(card);
  return { card, progress, progressValue, progressLabel, content };
}

function updateProgress(frame, step) {
  const percent = Math.round((step / questionTotal) * 100);
  frame.progress.setAttribute("aria-valuemin", "0");
  frame.progress.setAttribute("aria-valuemax", "100");
  frame.progress.setAttribute("aria-valuenow", String(percent));
  frame.progressValue.style.width = `${percent}%`;
  frame.progressLabel.textContent = `Question ${step} of ${questionTotal}`;
}

function renderQuestion(frame, focusTarget = "none") {
  const question = quizData.questions[questionIndex];
  const step = questionIndex + 1;
  updateProgress(frame, step);

  const panel = makeElement("div", "plant-quiz__step");
  const heading = makeElement("h3", "plant-quiz__question", question.prompt);
  heading.id = `question-${question.id}`;
  const hint = makeElement("p", "plant-quiz__hint", question.hint);
  const fieldset = makeElement("fieldset", "plant-quiz__answers");
  fieldset.setAttribute("aria-labelledby", heading.id);
  const legend = makeElement("legend", "visually-hidden", question.prompt);
  fieldset.append(legend);

  const choiceGrid = makeElement("div", "plant-quiz__choice-grid");
  question.options.forEach((option) => {
    const choice = makeElement("label", "plant-quiz__choice");
    const radio = makeElement("input", "plant-quiz__radio");
    radio.type = "radio";
    radio.name = `plant-quiz-${question.id}`;
    radio.value = option.value;
    radio.checked = answers[question.id] === option.value;
    choice.classList.toggle("is-selected", radio.checked);
    const label = makeElement("span", "plant-quiz__choice-label", option.label);
    const detail = makeElement(
      "span",
      "plant-quiz__choice-detail",
      option.detail,
    );
    const copy = makeElement("span", "plant-quiz__choice-copy");
    copy.append(label, detail);
    choice.append(radio, copy);
    radio.addEventListener("change", () => {
      answers[question.id] = option.value;
      choiceGrid
        .querySelectorAll(".plant-quiz__choice")
        .forEach((item) =>
          item.classList.toggle(
            "is-selected",
            item.querySelector(".plant-quiz__radio").checked,
          ),
        );
      nextButton.disabled = false;
    });
    choiceGrid.append(choice);
  });
  fieldset.append(choiceGrid);
  panel.append(heading, hint, fieldset);

  const controls = makeElement("div", "plant-quiz__controls");
  const backButton = makeElement(
    "button",
    "btn btn--outline plant-quiz__back",
    "Back",
  );
  backButton.type = "button";
  backButton.disabled = questionIndex === 0;
  backButton.addEventListener("click", () => {
    questionIndex -= 1;
    renderQuestion(frame, "question");
  });
  const nextButton = makeElement(
    "button",
    "btn btn--primary plant-quiz__next",
    step === questionTotal ? "See my plant match" : "Next",
  );
  nextButton.type = "button";
  nextButton.disabled = !answers[question.id];
  nextButton.addEventListener("click", () => {
    if (!answers[question.id]) return;
    if (questionIndex < questionTotal - 1) {
      questionIndex += 1;
      renderQuestion(frame, "question");
    } else {
      showRecommendationResults(frame);
    }
  });
  controls.append(backButton, nextButton);
  panel.append(controls);

  frame.content.replaceChildren(panel);
  if (focusTarget === "question") {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function addPlantFacts(container, plant) {
  const facts = makeElement("dl", "plant-quiz__facts");
  [
    ["Care level", plant.difficulty],
    ["Sunlight", plant.sunlight],
    ["Watering", plant.watering],
    ["Placement", plant.placement],
  ].forEach(([label, value]) => {
    const row = makeElement("div");
    row.append(makeElement("dt", "", label), makeElement("dd", "", value));
    facts.append(row);
  });
  container.append(facts);
}

function makePlantCard(plant) {
  const card = makeElement("article", "plant-result");
  const imageWrapper = makeElement("div", "plant-result__image-wrapper");
  const image = makeElement("img", "plant-result__image");
  image.src = plant.image;
  image.alt = plant.imageAlt;
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.append(image);

  const details = makeElement("div", "plant-result__details");
  details.append(
    makeElement("p", "plant-result__eyebrow", "Your closest match"),
  );
  const name = makeElement("h3", "plant-result__name", plant.name);
  const price = makeElement("p", "plant-result__price", `GH₵ ${plant.price}`);
  const summary = makeElement(
    "p",
    "plant-result__summary",
    plant.fitDescription,
  );
  details.append(name, price, summary);

  addPlantFacts(details, plant);
  const whyHeading = makeElement(
    "h4",
    "plant-result__why-heading",
    "Why it suits you",
  );
  const reasonList = makeElement("ul", "plant-result__reasons");
  plant.reasons.forEach((reason) =>
    reasonList.append(makeElement("li", "", reason)),
  );
  details.append(whyHeading, reasonList);
  if (plant.tradeOff) {
    details.append(
      makeElement("h4", "plant-result__tradeoff-heading", "Worth knowing"),
      makeElement("p", "plant-result__tradeoff", plant.tradeOff),
    );
  }

  const link = makeElement(
    "a",
    "btn btn--primary plant-result__link",
    "View plant details",
  );
  link.href = plant.href;
  link.setAttribute("aria-label", `View details for ${plant.name}`);
  details.append(link);
  card.append(imageWrapper, details);
  return card;
}

function renderEmptyResults(frame) {
  const panel = makeElement("div", "plant-quiz__step plant-quiz__empty");
  panel.append(
    makeElement("h2", "", "Let’s find another way to help"),
    makeElement(
      "p",
      "",
      "We couldn’t match your answers to a plant that’s currently listed in the shop. Please browse the catalogue or try the quiz again soon.",
    ),
  );
  const actions = makeElement("div", "plant-quiz__controls");
  const restart = makeElement("button", "btn btn--primary", "Restart quiz");
  restart.type = "button";
  restart.addEventListener("click", restartQuiz);
  const shopLink = makeElement(
    "a",
    "btn btn--outline plant-quiz__back",
    "Browse the shop",
  );
  shopLink.href = "shop.html";
  actions.append(restart, shopLink);
  panel.append(actions);
  frame.content.replaceChildren(panel);
}

function showRecommendationResults(frame) {
  updateProgress(frame, questionTotal);
  const panel = makeElement("div", "plant-quiz__step plant-quiz__results");
  const loading = makeElement("div", "plant-quiz__result-loading");
  loading.setAttribute("role", "status");
  loading.append(makeElement("p", "", "Finding your best match…"));
  frame.content.replaceChildren(loading);

  window.setTimeout(() => {
    const recommendations = calculateRecommendations(
      quizData,
      answers,
      cataloguePlants,
    );
    panel.append(
      makeElement("p", "plant-quiz__eyebrow", "A little green, picked for you"),
      makeElement(
        "h2",
        "plant-quiz__results-title",
        "We Found Your Plant Match!",
      ),
      makeElement(
        "p",
        "plant-quiz__results-intro",
        "Here’s the closest fit from the plants currently available in Ama’s shop.",
      ),
    );

    if (!recommendations.length) {
      renderEmptyResults(frame);
      return;
    }

    const topMatch = recommendations[0];
    panel.append(makePlantCard(topMatch));

    const actions = makeElement("div", "plant-quiz__result-actions");
    const changeAnswers = makeElement(
      "button",
      "btn btn--outline plant-quiz__back",
      "Change my answers",
    );
    changeAnswers.type = "button";
    changeAnswers.addEventListener("click", () => {
      questionIndex = questionTotal - 1;
      renderQuestion(frame, "question");
    });
    const restart = makeElement("button", "btn btn--primary", "Start over");
    restart.type = "button";
    restart.addEventListener("click", restartQuiz);
    actions.append(changeAnswers, restart);
    panel.append(actions);
    frame.content.replaceChildren(panel);
    panel.querySelector(".plant-result__link")?.focus({ preventScroll: true });
  }, 450);
}

function restartQuiz() {
  Object.keys(answers).forEach((key) => delete answers[key]);
  questionIndex = 0;
  renderQuestion(quizFrame, "question");
}

const quizFrame = buildQuizFrame();

try {
  cataloguePlants = await loadCatalogue();
  if (!cataloguePlants.length) {
    throw new Error("No purchasable plants were found in the Shop catalogue.");
  }
  renderQuestion(quizFrame);
} catch (error) {
  console.error("Unable to load the plant quiz catalogue.", error);
  const message = makeElement(
    "p",
    "plant-quiz__error",
    "We couldn’t load the shop plants just now. Please try again or browse the shop.",
  );
  const shopLink = makeElement("a", "btn btn--primary", "Browse the shop");
  shopLink.href = "shop.html";
  quizRoot.replaceChildren(message, shopLink);
}
