export function calculateRecommendations(quiz, answers, cataloguePlants) {
  const maximumScore = quiz.questions.reduce(
    (total, question) => total + question.weight * 4,
    0,
  );

  return quiz.plants
    .map((profile) => {
      const product = cataloguePlants.find(
        (plant) => plant.id === profile.catalogueId,
      );
      if (!product) return null;

      let score = 0;
      const reasons = [];
      quiz.questions.forEach((question) => {
        const answer = answers[question.id];
        const points = profile.scores[question.id]?.[answer] ?? 0;
        score += points * question.weight;
        const reason = profile.reasons[question.id]?.[answer];
        if (reason) reasons.push(reason);
      });

      return {
        ...product,
        ...profile,
        score,
        matchPercent: maximumScore
          ? Math.round((score / maximumScore) * 100)
          : 0,
        reasons,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.price - b.price);
}
