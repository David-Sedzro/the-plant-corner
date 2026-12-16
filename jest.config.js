import { createDefaultEsmPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultEsmPreset({
  tsconfig: "tsconfig.test.json",
});

export default {
  ...tsJestTransformCfg,
  testEnvironment: "jsdom",
  testMatch: ["**/?(*.)+(spec|test).ts"],
};
