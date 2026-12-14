import type {
  CataloguePlant,
  PlantQuizData,
  PlantRecommendation,
  QuizAnswers,
} from "./types";

export function calculateRecommendations(
  quiz: PlantQuizData,
  answers: QuizAnswers,
  cataloguePlants: readonly CataloguePlant[],
): PlantRecommendation[] {
  const maximumScore = quiz.questions.reduce(
    (total, question) => total + question.weight * 4,
    0,
  );

  return quiz.plants
    .flatMap((profile) => {
      const product = cataloguePlants.find(
        (plant) => plant.id === profile.catalogueId,
      );
      if (!product) {
        return [];
      }

      let score = 0;
      const reasons: string[] = [];
      quiz.questions.forEach((question) => {
        const answer = answers[question.id];
        if (answer === undefined) {
          return;
        }

        score += (profile.scores[question.id]?.[answer] ?? 0) * question.weight;
        const reason = profile.reasons[question.id]?.[answer];
        if (reason) {
          reasons.push(reason);
        }
      });

      return [
        {
          ...product,
          ...profile,
          score,
          matchPercent: maximumScore
            ? Math.round((score / maximumScore) * 100)
            : 0,
          reasons,
        },
      ];
    })
    .sort((a, b) => b.score - a.score || a.price - b.price);
}
