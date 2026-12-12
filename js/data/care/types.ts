export type CareGuideCategory = {
  readonly id: string;
  readonly label: string;
};

export type ProblemCause = {
  readonly cause: string;
  readonly diagnosticCauseId: string;
  readonly howToIdentify: string;
  readonly solutions: string[];
};

export type PlantProblem = {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly shortSummary: string;
  readonly image?: string;
  readonly imageAlt?: string;
  readonly tags: string[];
  readonly quickCheck: string;
  readonly possibleCauses: ProblemCause[];
  readonly preventionTips: string[];
  readonly amasTips?: string[];
};

export type PlantTypeGuide = {
  readonly id: string;
  readonly name: string;
  readonly categoryLabel: string;
  readonly image?: string;
  readonly imageAlt?: string;
  readonly light: string;
  readonly watering: string;
  readonly summary: string;
  readonly tips: string[];
  readonly keywords: string[];
};

export type DiagnosticSoilOption = {
  readonly id: string;
  readonly label: string;
  readonly supports: string[];
  readonly rulesOut: string[];
};

export type DiagnosticProduct = {
  readonly id: string;
  readonly reason: string;
};

export type PlantCause = {
  readonly name: string;
  readonly explanation: string;
  readonly steps: string[];
  readonly prevention: string[];
  readonly products: DiagnosticProduct[];
};

export type PlantCareData = {
  readonly metadata: {
    readonly version: string;
    readonly lastUpdated: string;
    readonly description: string;
  };
  readonly shopInfo: {
    readonly name: string;
    readonly address: string;
  };
  readonly guideCategories: CareGuideCategory[];
  readonly plantProblems: PlantProblem[];
  readonly plantTypeGuides: PlantTypeGuide[];
  readonly interactiveDiagnostic: {
    readonly maxSymptoms: number;
    readonly symptomPoints: number;
    readonly soilPoints: number;
    readonly soilQuestion: {
      readonly label: string;
      readonly options: DiagnosticSoilOption[];
    };
  };
  readonly causes: Record<string, PlantCause>;
};
