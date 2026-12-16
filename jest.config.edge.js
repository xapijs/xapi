require("dotenv").config();

// Set on each project: Jest does not pass top-level transform options down to
// projects.
const transform = {
  "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
};

module.exports = {
  projects: [
    {
      displayName: "edge-fetch-unit",
      transform,
      testMatch: ["**/*.unit.test.ts"],
      testEnvironment: "@edge-runtime/jest-environment",
      setupFiles: ["./test/mockFetch.ts", "./test/setupFetch.ts"],
    },
    {
      displayName: "edge-fetch-int",
      transform,
      testMatch: ["**/*.int.test.ts"],
      testEnvironment: "@edge-runtime/jest-environment",
      setupFilesAfterEnv: ["./test/setupInt.ts", "./test/setupFetch.ts"],
    },
  ],
};
