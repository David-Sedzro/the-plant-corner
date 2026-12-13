import type { NonEmpty, PlantId } from "./catalogue";

/** Every question the quiz asks, and the only answers each one allows. */
type AnswersByQuestion = {
  readonly sunlight: "low" | "indirect" | "bright" | "direct";
  readonly watering: "forget" | "weekly" | "often" | "regular";
  readonly experience: "beginner" | "some" | "experienced";
  readonly placement: "bedroom" | "living" | "office" | "outdoor";
  readonly budget: "up-to-15" | "16-to-25" | "over-25" | "any";
};

export type QuestionId = keyof AnswersByQuestion;
export type AnswerFor<Q extends QuestionId> = AnswersByQuestion[Q];

/** How well a plant suits one answer. The match percentage assumes 4 is the top. */
export type Score = 0 | 1 | 2 | 3 | 4;

export type QuizOption<Q extends QuestionId> = {
  readonly value: AnswerFor<Q>;
  readonly label: string;
  readonly detail: string;
};

/** A question whose options can only be answers to that same question. */
export type QuizQuestion = {
  [Q in QuestionId]: {
    readonly id: Q;
    readonly prompt: string;
    readonly hint: string;
    readonly weight: number;
    readonly options: NonEmpty<QuizOption<Q>>;
  };
}[QuestionId];

/** A value for every answer to every question: none can be left out or made up. */
type ForEveryAnswer<V> = {
  readonly [Q in QuestionId]: { readonly [A in AnswerFor<Q>]: V };
};

/** How the quiz describes and scores one plant from the shop. */
export type PlantProfile = {
  /** The quiz only ever recommends a plant, never a pot or soil. */
  readonly catalogueId: PlantId;
  readonly difficulty: string;
  readonly sunlight: string;
  readonly watering: string;
  readonly placement: string;
  readonly fitDescription: string;
  readonly tradeOff: string;
  readonly scores: ForEveryAnswer<Score>;
  readonly reasons: ForEveryAnswer<string>;
};

export type Quiz = {
  readonly title: string;
  readonly intro: string;
  readonly questions: NonEmpty<QuizQuestion>;
  readonly plants: NonEmpty<PlantProfile>;
};

/** What the visitor has picked so far: a question has no answer until it is chosen. */
export type Answers = { [Q in QuestionId]?: AnswerFor<Q> };
