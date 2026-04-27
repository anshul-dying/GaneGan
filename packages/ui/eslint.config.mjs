import { nextjsConfig } from "@repo/eslint-config/nextjs.js";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...nextjsConfig,
  {
    rules: {
      "import/no-anonymous-default-export": "off",
    },
  },
  {
    ignores: ["dist/**", "node_modules/**"],
  },
];
