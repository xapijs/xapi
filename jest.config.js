require("dotenv").config();

// Set on each project: Jest does not pass top-level transform options down to
// projects.
const transform = {
  "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
};

module.exports = {
  collectCoverage: true,
  coverageThreshold: {
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0,
    },
  },
  projects: [
    {
      displayName: "dom-axios-unit",
      transform,
      testMatch: ["**/*.unit.test.ts"],
      testEnvironment: "jsdom",
      setupFiles: [
        "./test/polyfillTextEncoding.ts",
        "./test/mockAxios.ts",
        "./test/mockFetch.ts",
        "./test/setupAxios.ts",
      ],
    },
    {
      displayName: "dom-fetch-unit",
      transform,
      testMatch: ["**/*.unit.test.ts"],
      testEnvironment: "jsdom",
      setupFiles: [
        "./test/polyfillTextEncoding.ts",
        "./test/mockAxios.ts",
        "./test/mockFetch.ts",
        "./test/setupFetch.ts",
      ],
    },
    {
      displayName: "node-axios-unit",
      transform,
      testMatch: ["**/*.unit.test.ts"],
      testEnvironment: "node",
      setupFiles: [
        "./test/mockAxios.ts",
        "./test/mockFetch.ts",
        "./test/setupAxios.ts",
      ],
    },
    {
      displayName: "node-fetch-unit",
      transform,
      testMatch: ["**/*.unit.test.ts"],
      testEnvironment: "node",
      setupFiles: [
        "./test/mockAxios.ts",
        "./test/mockFetch.ts",
        "./test/setupFetch.ts",
      ],
    },
    {
      displayName: "dom-axios-int",
      transform,
      testMatch: ["**/*.int.test.ts"],
      testEnvironment: "jsdom",
      setupFiles: ["./test/polyfillTextEncoding.ts"],
      setupFilesAfterEnv: ["./test/setupInt.ts"],
    },
    {
      displayName: "dom-fetch-int",
      transform,
      testMatch: ["**/*.int.test.ts"],
      testEnvironment: "jsdom",
      setupFiles: ["./test/polyfillTextEncoding.ts"],
      setupFilesAfterEnv: [
        "./test/setupInt.ts",
        "./test/polyfillFetch.ts",
        "./test/setupFetch.ts",
      ],
    },
    {
      displayName: "node-axios-int",
      transform,
      testMatch: ["**/*.int.test.ts"],
      testEnvironment: "node",
      setupFilesAfterEnv: ["./test/setupInt.ts", "./test/setupAxios.ts"],
    },
    {
      displayName: "node-fetch-int",
      transform,
      testMatch: ["**/*.int.test.ts"],
      testEnvironment: "node",
      setupFilesAfterEnv: ["./test/setupInt.ts", "./test/setupFetch.ts"],
    },
  ],
};
