import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * A shared ESLint configuration for Node.js projects.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const nodeConfig = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
];
