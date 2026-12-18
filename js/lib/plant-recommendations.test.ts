import { describe, expect, test } from "@jest/globals";
import { plantQuiz } from "../data/plant-quiz-data";
import { products } from "../data/products";
import type { Plant } from "../types/catalogue";
import type { Answers } from "../types/plant-quiz";
import { calculateRecommendations } from "./plant-recommendations";

const shopPlants: readonly Plant[] = products.filter(
  (product) => product.category === "houseplants",
);

function rankedPlantIds(
  answers: Answers,
  plants: readonly Plant[] = shopPlants,
): string[] {
  return calculateRecommendations(plantQuiz, answers, plants).map(
    (recommendation) => recommendation.plant.id,
  );
}

describe("calculateRecommendations", () => {
  test("lets a heavily weighted answer count more than a lightly weighted one", () => {
    const answers: Answers = { sunlight: "low", budget: "up-to-15" };

    const ranking = rankedPlantIds(answers);

    expect(ranking).toEqual(["snake-plant", "money-tree"]);
  });

  test("puts the cheaper plant first when both fit equally well", () => {
    const answers: Answers = { experience: "beginner" };

    const ranking = rankedPlantIds(answers);

    expect(ranking).toEqual(["money-tree", "snake-plant"]);
  });

  test("scores a plant out of the best possible score and gives its match percentage", () => {
    const answers: Answers = {
      sunlight: "low",
      watering: "forget",
      experience: "beginner",
      placement: "bedroom",
      budget: "16-to-25",
    };

    const [topMatch] = calculateRecommendations(plantQuiz, answers, shopPlants);

    // 4×3 + 4×3 + 4×2 + 3×1 + 4×2 = 43 of 44
    expect(topMatch?.score).toBe(43);
    expect(topMatch?.matchPercent).toBe(98);
  });

  test("gives the plant's reason for each answer", () => {
    const answers: Answers = { sunlight: "low", watering: "forget" };

    const [topMatch] = calculateRecommendations(plantQuiz, answers, shopPlants);

    expect(topMatch?.reasons).toEqual([
      topMatch?.profile.reasons.sunlight.low,
      topMatch?.profile.reasons.watering.forget,
    ]);
  });

  test("leaves out a quiz plant that the shop no longer sells", () => {
    const answers: Answers = { sunlight: "low" };
    const withoutSnakePlant = shopPlants.filter(
      (plant) => plant.id !== "snake-plant",
    );

    const ranking = rankedPlantIds(answers, withoutSnakePlant);

    expect(ranking).toEqual(["money-tree"]);
  });
});
