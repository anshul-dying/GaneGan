import { defineConfig, globalIgnores } from "eslint/config";
import { nextjsConfig } from "@repo/eslint-config/nextjs.js";

const eslintConfig = defineConfig([
  ...nextjsConfig,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
