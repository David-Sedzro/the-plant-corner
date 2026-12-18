import { createDefaultEsmPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultEsmPreset();

export default {
  ...tsJestTransformCfg,
  testEnvironment: "jsdom",
  testMatch: ["**/?(*.)+(spec|test).ts"],
  restoreMocks: true,
};
