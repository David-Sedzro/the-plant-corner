import { createDefaultEsmPreset } from "ts-jest";

/** @type {import("jest").Config} */
export default {
  ...createDefaultEsmPreset(),
  testEnvironment: "jsdom",
  roots: ["<rootDir>/js"],
  restoreMocks: true,
};
