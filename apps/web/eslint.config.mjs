import { nextjsConfig } from "@repo/eslint-config/nextjs.js";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
  ...nextjsConfig,
];

export default eslintConfig;
