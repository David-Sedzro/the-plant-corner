import type { CareGuideId, NonEmpty, ProductId } from "./catalogue";

// ── Fixed lists: only these values can ever be written ──────────────

/** Every cause the Plant Doctor can explain. */
export type CauseId =
  | "overwatering"
  | "underwatering"
  | "insufficient-light"
  | "nutrient-deficiency"
  | "natural-aging"
  | "low-humidity"
  | "tap-water-minerals"
  | "fertilizer-burn"
  | "inconsistent-watering"
  | "temperature-shock-or-drafts"
  | "rootbound-pot"
  | "oversized-pot"
  | "mealybugs"
  | "spider-mites"
  | "fungus-gnats"
  | "scale-insects";

/** The filter tabs above the care guides grid. */
export type CareFilterId = "all" | "problems" | "guides";

/** The groups a plant symptom is filed under. */
export type ProblemCategory =
  | "Watering & Drainage"
  | "Humidity & Air"
  | "Roots & Soil"
  | "Pests"
  | "Light & Growth";

// ── Shared pieces ───────────────────────────────────────────────────

/** A photo always comes with its description. Some entries have no photo at all. */
type CarePhoto =
  | { readonly image: string; readonly imageAlt: string }
  | { readonly image?: never; readonly imageAlt?: never };

// ── Care guides grid ────────────────────────────────────────────────

export type PossibleCause = {
  readonly cause: string;
  readonly diagnosticCauseId: CauseId;
  readonly howToIdentify: string;
  readonly solutions: NonEmpty<string>;
};

/** A symptom a shopper might see, such as yellowing leaves. */
export type PlantProblem = CarePhoto & {
  readonly id: string;
  readonly title: string;
  readonly category: ProblemCategory;
  readonly shortSummary: string;
  readonly tags: NonEmpty<string>;
  readonly quickCheck: string;
  readonly possibleCauses: NonEmpty<PossibleCause>;
  readonly preventionTips: NonEmpty<string>;
  /** Not every symptom has a tip from Ama, but one that does has at least one. */
  readonly amasTips?: NonEmpty<string>;
};

/** A care guide for one type of plant; products link to it by `careGuide`. */
export type PlantTypeGuide = CarePhoto & {
  readonly id: CareGuideId;
  readonly name: string;
  readonly categoryLabel: string;
  readonly light: string;
  readonly watering: string;
  readonly summary: string;
  readonly tips: NonEmpty<string>;
  readonly keywords: NonEmpty<string>;
};

// ── Plant Doctor ────────────────────────────────────────────────────

/** A shop product suggested for a cause. The id must be a real product. */
export type ProductSuggestion = {
  readonly id: ProductId;
  readonly reason: string;
};

export type Cause = {
  readonly name: string;
  readonly explanation: string;
  readonly steps: NonEmpty<string>;
  readonly prevention: NonEmpty<string>;
  /** Empty when nothing in the shop helps with this cause. */
  readonly products: readonly ProductSuggestion[];
};

export type SoilOption = {
  readonly id: "normal" | "wet" | "dry";
  readonly label: string;
  readonly supports: readonly CauseId[];
  readonly rulesOut: readonly CauseId[];
};

export type Diagnostic = {
  readonly maxSymptoms: number;
  readonly symptomPoints: number;
  readonly soilPoints: number;
  readonly soilQuestion: {
    readonly label: string;
    readonly options: NonEmpty<SoilOption>;
  };
};

// ── Everything on the Plant Care Tips page ──────────────────────────

export type PlantCare = {
  readonly shopInfo: { readonly name: string; readonly address: string };
  readonly guideCategories: NonEmpty<{
    readonly id: CareFilterId;
    readonly label: string;
  }>;
  readonly plantProblems: NonEmpty<PlantProblem>;
  readonly plantTypeGuides: NonEmpty<PlantTypeGuide>;
  readonly interactiveDiagnostic: Diagnostic;
  /** Exactly one entry per `CauseId`: none missing, none extra. */
  readonly causes: { readonly [C in CauseId]: Cause };
};
