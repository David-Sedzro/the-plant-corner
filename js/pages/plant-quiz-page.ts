import { plantQuiz } from "../data/plant-quiz-data";
import { formatPrice, imageUrl } from "../data/product-catalog";
import { products } from "../data/products";
import { createTextElement, findElement } from "../lib/page-elements";
import {
  calculateRecommendations,
  type Recommendation,
} from "../lib/plant-recommendations";
import type { Plant } from "../types/catalogue";
import type {
  AnswerFor,
  Answers,
  PlantProfile,
  QuestionId,
  QuizOption,
} from "../types/plant-quiz";

/** The parts of the quiz card that change while the shopper answers. */
type QuizFrame = {
  readonly progress: HTMLElement;
  readonly progressValue: HTMLElement;
  readonly progressLabel: HTMLElement;
  readonly content: HTMLElement;
};

const questionTotal = plantQuiz.questions.length;
let answers: Answers = {};
let questionIndex = 0;

/**
 * Generic over the question id, so an answer is only ever saved under
 * its own question: a sunlight answer cannot be stored as watering.
 */
function saveAnswer<Q extends QuestionId>(id: Q, value: AnswerFor<Q>): void {
  answers = { ...answers, [id]: value };
}

function buildQuizFrame(root: HTMLElement): QuizFrame {
  root.replaceChildren();
  const card = createTextElement("div", "plant-quiz__card");
  const intro = createTextElement("div", "plant-quiz__intro");
  intro.append(
    createTextElement("h2", "", plantQuiz.title),
    createTextElement("p", "plant-quiz__intro-copy", plantQuiz.intro),
  );
  card.append(intro);

  const progress = createTextElement("div", "plant-quiz__progress");
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "Quiz progress");
  const progressTrack = createTextElement("div", "plant-quiz__progress-track");
  const progressValue = createTextElement("span", "plant-quiz__progress-value");
  progressTrack.append(progressValue);
  const progressLabel = createTextElement("p", "plant-quiz__progress-label");
  progress.append(progressTrack, progressLabel);
  card.append(progress);

  const content = createTextElement("div", "plant-quiz__content");
  content.id = "plant-quiz-content";
  content.setAttribute("aria-live", "polite");
  card.append(content);

  root.append(card);
  return { progress, progressValue, progressLabel, content };
}

function updateProgress(frame: QuizFrame, step: number): void {
  const percent = Math.round((step / questionTotal) * 100);
  frame.progress.setAttribute("aria-valuemin", "0");
  frame.progress.setAttribute("aria-valuemax", "100");
  frame.progress.setAttribute("aria-valuenow", String(percent));
  frame.progressValue.style.width = `${percent}%`;
  frame.progressLabel.textContent = `Question ${step} of ${questionTotal}`;
}

/** The radio choices for one question; `onChoose` runs when one is picked. */
function createChoices<Q extends QuestionId>(
  id: Q,
  options: readonly QuizOption<Q>[],
  onChoose: () => void,
): HTMLElement {
  const choiceGrid = createTextElement("div", "plant-quiz__choice-grid");
  const choices = options.map((option) => {
    const choice = createTextElement("label", "plant-quiz__choice");
    const radio = createTextElement("input", "plant-quiz__radio");
    radio.type = "radio";
    radio.name = `plant-quiz-${id}`;
    radio.value = option.value;
    radio.checked = answers[id] === option.value;
    choice.classList.toggle("is-selected", radio.checked);
    const copy = createTextElement("span", "plant-quiz__choice-copy");
    copy.append(
      createTextElement("span", "plant-quiz__choice-label", option.label),
      createTextElement("span", "plant-quiz__choice-detail", option.detail),
    );
    choice.append(radio, copy);
    radio.addEventListener("change", () => {
      saveAnswer(id, option.value);
      for (const item of choices) {
        item.choice.classList.toggle("is-selected", item.radio.checked);
      }
      onChoose();
    });
    choiceGrid.append(choice);
    return { choice, radio };
  });
  return choiceGrid;
}

function renderQuestion(
  frame: QuizFrame,
  focusTarget: "none" | "question" = "none",
): void {
  const question = plantQuiz.questions[questionIndex];
  if (question === undefined) return;
  const step = questionIndex + 1;
  updateProgress(frame, step);

  const panel = createTextElement("div", "plant-quiz__step");
  const heading = createTextElement(
    "h3",
    "plant-quiz__question",
    question.prompt,
  );
  heading.id = `question-${question.id}`;
  const hint = createTextElement("p", "plant-quiz__hint", question.hint);
  const fieldset = createTextElement("fieldset", "plant-quiz__answers");
  fieldset.setAttribute("aria-labelledby", heading.id);
  fieldset.append(
    createTextElement("legend", "visually-hidden", question.prompt),
  );

  const backButton = createTextElement(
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

  const nextButton = createTextElement(
    "button",
    "btn btn--primary plant-quiz__next",
    step === questionTotal ? "See my plant match" : "Next",
  );
  nextButton.type = "button";
  nextButton.disabled = answers[question.id] === undefined;
  nextButton.addEventListener("click", () => {
    if (answers[question.id] === undefined) return;
    if (questionIndex < questionTotal - 1) {
      questionIndex += 1;
      renderQuestion(frame, "question");
    } else {
      showRecommendationResults(frame);
    }
  });

  fieldset.append(
    createChoices(question.id, question.options, () => {
      nextButton.disabled = false;
    }),
  );
  panel.append(heading, hint, fieldset);

  const controls = createTextElement("div", "plant-quiz__controls");
  controls.append(backButton, nextButton);
  panel.append(controls);

  frame.content.replaceChildren(panel);
  if (focusTarget === "question") {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function createPlantFacts(profile: PlantProfile): HTMLElement {
  const facts = createTextElement("dl", "plant-quiz__facts");
  const rows: readonly (readonly [label: string, value: string])[] = [
    ["Care level", profile.difficulty],
    ["Sunlight", profile.sunlight],
    ["Watering", profile.watering],
    ["Placement", profile.placement],
  ];
  for (const [label, value] of rows) {
    const row = createTextElement("div");
    row.append(
      createTextElement("dt", "", label),
      createTextElement("dd", "", value),
    );
    facts.append(row);
  }
  return facts;
}

function createPlantCard({
  plant,
  profile,
  reasons,
}: Recommendation): HTMLElement {
  const card = createTextElement("article", "plant-result");
  const imageWrapper = createTextElement("div", "plant-result__image-wrapper");
  const image = createTextElement("img", "plant-result__image");
  image.src = imageUrl(plant.photo.src);
  image.alt = plant.photo.alt;
  image.loading = "lazy";
  image.decoding = "async";
  imageWrapper.append(image);

  const details = createTextElement("div", "plant-result__details");
  details.append(
    createTextElement("p", "plant-result__eyebrow", "Your closest match"),
    createTextElement("h3", "plant-result__name", plant.name),
    createTextElement("p", "plant-result__price", formatPrice(plant.cedis)),
    createTextElement("p", "plant-result__summary", profile.fitDescription),
    createPlantFacts(profile),
  );

  const reasonList = createTextElement("ul", "plant-result__reasons");
  for (const reason of reasons) {
    reasonList.append(createTextElement("li", "", reason));
  }
  details.append(
    createTextElement("h4", "plant-result__why-heading", "Why it suits you"),
    reasonList,
  );
  if (profile.tradeOff) {
    details.append(
      createTextElement(
        "h4",
        "plant-result__tradeoff-heading",
        "Worth knowing",
      ),
      createTextElement("p", "plant-result__tradeoff", profile.tradeOff),
    );
  }

  const link = createTextElement(
    "a",
    "btn btn--primary plant-result__link",
    "View plant details",
  );
  link.href = `product-details.html#${plant.id}`;
  link.setAttribute("aria-label", `View details for ${plant.name}`);
  details.append(link);
  card.append(imageWrapper, details);
  return card;
}

function renderEmptyResults(frame: QuizFrame): void {
  const panel = createTextElement("div", "plant-quiz__step plant-quiz__empty");
  panel.append(
    createTextElement("h2", "", "Let’s find another way to help"),
    createTextElement(
      "p",
      "",
      "We couldn’t match your answers to a plant that’s currently listed in the shop. Please browse the catalogue or try the quiz again soon.",
    ),
  );
  const actions = createTextElement("div", "plant-quiz__controls");
  const restart = createTextElement(
    "button",
    "btn btn--primary",
    "Restart quiz",
  );
  restart.type = "button";
  restart.addEventListener("click", () => restartQuiz(frame));
  const shopLink = createTextElement(
    "a",
    "btn btn--outline plant-quiz__back",
    "Browse the shop",
  );
  shopLink.href = "shop.html";
  actions.append(restart, shopLink);
  panel.append(actions);
  frame.content.replaceChildren(panel);
}

function showRecommendationResults(frame: QuizFrame): void {
  updateProgress(frame, questionTotal);
  const loading = createTextElement("div", "plant-quiz__result-loading");
  loading.setAttribute("role", "status");
  loading.append(createTextElement("p", "", "Finding your best match…"));
  frame.content.replaceChildren(loading);

  window.setTimeout(() => {
    const [topMatch] = calculateRecommendations(plantQuiz, answers, plants);
    if (topMatch === undefined) {
      renderEmptyResults(frame);
      return;
    }

    const panel = createTextElement(
      "div",
      "plant-quiz__step plant-quiz__results",
    );
    panel.append(
      createTextElement(
        "p",
        "plant-quiz__eyebrow",
        "A little green, picked for you",
      ),
      createTextElement(
        "h2",
        "plant-quiz__results-title",
        "We Found Your Plant Match!",
      ),
      createTextElement(
        "p",
        "plant-quiz__results-intro",
        "Here’s the closest fit from the plants currently available in Ama’s shop.",
      ),
      createPlantCard(topMatch),
    );

    const actions = createTextElement("div", "plant-quiz__result-actions");
    const changeAnswers = createTextElement(
      "button",
      "btn btn--outline plant-quiz__back",
      "Change my answers",
    );
    changeAnswers.type = "button";
    changeAnswers.addEventListener("click", () => {
      questionIndex = questionTotal - 1;
      renderQuestion(frame, "question");
    });
    const restart = createTextElement(
      "button",
      "btn btn--primary",
      "Start over",
    );
    restart.type = "button";
    restart.addEventListener("click", () => restartQuiz(frame));
    actions.append(changeAnswers, restart);
    panel.append(actions);
    frame.content.replaceChildren(panel);

    const link = panel.querySelector(".plant-result__link");
    if (link instanceof HTMLElement) link.focus({ preventScroll: true });
  }, 450);
}

function restartQuiz(frame: QuizFrame): void {
  answers = {};
  questionIndex = 0;
  renderQuestion(frame, "question");
}

function renderCatalogueError(root: HTMLElement): void {
  const message = createTextElement(
    "p",
    "plant-quiz__error",
    "We couldn’t load the shop plants just now. Please try again or browse the shop.",
  );
  const shopLink = createTextElement(
    "a",
    "btn btn--primary",
    "Browse the shop",
  );
  shopLink.href = "shop.html";
  root.replaceChildren(message, shopLink);
}

const plants: readonly Plant[] = products.filter(
  (product) => product.category === "houseplants",
);

const quizRoot = findElement("#plant-quiz", HTMLElement);
if (quizRoot) {
  if (plants.length === 0) {
    renderCatalogueError(quizRoot);
  } else {
    renderQuestion(buildQuizFrame(quizRoot));
  }
}
