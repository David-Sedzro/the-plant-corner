import { findById } from "../data/product-catalog";
import type { Plant } from "../types/catalogue";
import type {
  Answers,
  PlantProfile,
  QuestionId,
  Quiz,
} from "../types/plant-quiz";

/** One plant ranked against the shopper's answers. */
export type Recommendation = {
  readonly plant: Plant;
  readonly profile: PlantProfile;
  readonly score: number;
  readonly matchPercent: number;
  readonly reasons: readonly string[];
};

/** The highest value of `Score`: a perfect fit for one answer. */
const bestScore = 4;

type QuestionResult = {
  readonly points: number;
  readonly reason: string | undefined;
};

/**
 * Generic over the question id so the answer and the score table stay
 * linked: a sunlight answer can only look up a sunlight score.
 */
function scoreQuestion<Q extends QuestionId>(
  profile: PlantProfile,
  answers: Answers,
  questionId: Q,
): QuestionResult {
  const answer = answers[questionId];
  if (answer === undefined) return { points: 0, reason: undefined };
  return {
    points: profile.scores[questionId][answer],
    reason: profile.reasons[questionId][answer],
  };
}

function recommend(
  quiz: Quiz,
  answers: Answers,
  plant: Plant,
  profile: PlantProfile,
  maximumScore: number,
): Recommendation {
  let score = 0;
  const reasons: string[] = [];
  for (const question of quiz.questions) {
    const result = scoreQuestion(profile, answers, question.id);
    score += result.points * question.weight;
    if (result.reason) reasons.push(result.reason);
  }
  return {
    plant,
    profile,
    score,
    matchPercent:
      maximumScore > 0 ? Math.round((score / maximumScore) * 100) : 0,
    reasons,
  };
}

/**
 * Ranks every quiz plant that is in the catalogue: best score first,
 * the cheaper plant first when two scores tie.
 */
export function calculateRecommendations(
  quiz: Quiz,
  answers: Answers,
  plants: readonly Plant[],
): Recommendation[] {
  const maximumScore = quiz.questions.reduce(
    (total, question) => total + question.weight * bestScore,
    0,
  );

  return quiz.plants
    .flatMap((profile) => {
      const plant = findById(plants, profile.catalogueId);
      return plant
        ? [recommend(quiz, answers, plant, profile, maximumScore)]
        : [];
    })
    .sort((a, b) => b.score - a.score || a.plant.cedis - b.plant.cedis);
}
