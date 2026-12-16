import { defineConfig } from "rolldown";
import pkg from "./package.json" with { type: "json" };

const input = "./src/XAPI.ts";

const transform = { target: "es2022" };

export default defineConfig([
  {
    input,
    platform: "browser",
    transform,
    output: [
      { file: pkg.browser, format: "umd", name: "XAPI", minify: true },
      { file: pkg.module, format: "esm", exports: "default", minify: true },
    ],
  },
  {
    input,
    platform: "node",
    transform,
    output: [
      { file: pkg.main, format: "cjs", exports: "default", minify: true },
    ],
  },
]);
