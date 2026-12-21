import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import { products } from "../data/products";

function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Test fixture is missing ${selector}.`);
  }
  return element;
}

function setUpPlantDoctorPage(): void {
  document.body.innerHTML = `
    <p id="plant-doctor-step"></p>
    <ol id="plant-doctor-progress">
      <li data-step="1"></li>
      <li data-step="2"></li>
      <li data-step="3"></li>
      <li data-step="4"></li>
    </ol>
    <div id="plant-doctor-stage-content"></div>
    <button id="plant-doctor-back" type="button">Back</button>
    <button id="plant-doctor-continue" type="button">Continue</button>
    <button id="plant-doctor-reset" type="button">Start again</button>
  `;
}

async function loadPage(): Promise<void> {
  jest.resetModules();
  jest.unstable_mockModule("../lib/product-catalog", () => ({
    findProduct: (id: string) => products.find((product) => product.id === id),
    imageUrl: (path: string) => `/${path.replace(/^\/+/, "")}`,
    priceLabel: (product: (typeof products)[number]) =>
      product.category === "houseplants"
        ? `GH₵ ${"cedis" in product ? product.cedis : 0}`
        : "GH₵ 25",
  }));
  await import("./plant-doctor");
}

describe("Plant Diagnosis", () => {
  beforeEach(() => {
    setUpPlantDoctorPage();
    sessionStorage.clear();
  });

  test("requires at least one symptom before continuing", async () => {
    await loadPage();

    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();
    expect(document.querySelector("#plant-doctor-step")?.textContent).toBe(
      "Step 2 of 4: Symptoms",
    );

    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();

    expect(document.querySelector("#plant-doctor-step")?.textContent).toBe(
      "Step 2 of 4: Symptoms",
    );
    expect(
      document.querySelector("#plant-doctor-symptom-status")?.textContent,
    ).toBe("Choose at least one symptom to continue.");
  });

  test("rejects a fourth symptom and keeps the selected set unchanged", async () => {
    await loadPage();
    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();

    const checkboxes = Array.from(
      document.querySelectorAll<HTMLInputElement>(
        'input[name="plant-doctor-symptoms"]',
      ),
    );
    checkboxes.slice(0, 4).forEach((checkbox) => checkbox.click());

    expect(
      checkboxes
        .filter((checkbox) => checkbox.checked)
        .map((checkbox) => checkbox.value),
    ).toEqual(["yellowing-leaves", "brown-leaf-tips", "drooping-plants"]);
    expect(
      document.querySelector("#plant-doctor-symptom-status")?.textContent,
    ).toBe("You can choose up to 3. Untick one first.");
  });

  test("uses a wet-soil answer and selected symptoms to rank overwatering first", async () => {
    await loadPage();

    const plantName = requireElement<HTMLInputElement>(
      "#plant-doctor-plant-name",
    );
    plantName.value = "Office Fern";
    plantName.dispatchEvent(new Event("input"));

    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();
    requireElement<HTMLInputElement>(
      'input[name="plant-doctor-symptoms"][value="yellowing-leaves"]',
    ).click();
    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();
    requireElement<HTMLInputElement>(
      'input[name="plant-doctor-soil"][value="wet"]',
    ).click();
    requireElement<HTMLButtonElement>("#plant-doctor-continue").click();

    expect(
      document.querySelector(".plant-diagnosis__problem")?.textContent,
    ).toBe("Overwatering");
    expect(
      document.querySelector("#plant-doctor-stage-content")?.textContent,
    ).toContain("Stop watering until the top 5 cm of soil is dry");
    expect(
      document.querySelector("#plant-doctor-stage-content")?.textContent,
    ).toContain("Office Fern");
  });

  test("reset returns to a blank first step after a diagnosis", async () => {
    await loadPage();
    sessionStorage.setItem(
      "plantDoctorReturnState",
      JSON.stringify({
        version: 2,
        plantName: "Saved Plant",
        selectedSymptoms: ["yellowing-leaves"],
        soilAnswer: "wet",
      }),
    );
    await loadPage();

    expect(document.querySelector("#plant-doctor-step")?.textContent).toBe(
      "Step 4 of 4: Diagnosis",
    );
    expect(
      document.querySelector(".plant-diagnosis__problem")?.textContent,
    ).toBe("Overwatering");

    requireElement<HTMLButtonElement>("#plant-doctor-reset").click();
    expect(document.querySelector("#plant-doctor-step")?.textContent).toBe(
      "Step 1 of 4: Plant",
    );
    expect(
      requireElement<HTMLInputElement>("#plant-doctor-plant-name").value,
    ).toBe("");
  });
});
