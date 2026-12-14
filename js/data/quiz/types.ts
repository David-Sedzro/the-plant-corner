export type QuizQuestionId =
  "sunlight" | "watering" | "experience" | "placement" | "budget";

export type QuizQuestion = {
  readonly id: QuizQuestionId;
  readonly prompt: string;
  readonly hint: string;
  readonly weight: number;
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    readonly detail: string;
  }[];
};

export type QuizAnswers = Partial<Record<QuizQuestionId, string>>;

export type QuizScores = Record<QuizQuestionId, Record<string, number>>;

export type QuizReasons = Record<QuizQuestionId, Record<string, string>>;

export type QuizProfile = {
  readonly catalogueId: "indoor" | "outdoor";
  readonly difficulty: string;
  readonly sunlight: string;
  readonly watering: string;
  readonly placement: string;
  readonly fitDescription: string;
  readonly tradeOff?: string;
  readonly scores: QuizScores;
  readonly reasons: QuizReasons;
};

export type PlantQuizData = {
  readonly title: string;
  readonly intro: string;
  readonly questions: readonly QuizQuestion[];
  readonly plants: readonly QuizProfile[];
};

export type CataloguePlant = {
  readonly id: string;
  readonly name: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly price: number;
  readonly href: string;
};

export type PlantRecommendation = CataloguePlant &
  Omit<QuizProfile, "reasons"> & {
    readonly score: number;
    readonly matchPercent: number;
    readonly reasons: string[];
  };
