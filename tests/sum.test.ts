import { test, expect, describe } from "@jest/globals";
import { sum } from "../js/lib/sum";

describe("sum", () => {
  test("adds two numbers", () => {
    const result = sum(2, 3);
    expect(result).toBe(5);
  });

  test("adds negative numbers", () => {
    const result = sum(-2, -3);
    expect(result).toBe(-5);
  });

  test("adds a positive and a negative number", () => {
    const result = sum(5, -3);
    expect(result).toBe(2);
  });

  test("adds zero correctly", () => {
    const result = sum(0, 5);
    expect(result).toBe(5);
  });

  test("adds decimal numbers correctly", () => {
    const result = sum(2.5, 3.1);
    expect(result).toBeCloseTo(5.6);
  });
});
