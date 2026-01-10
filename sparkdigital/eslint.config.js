import react from "@eslint-react/eslint-plugin";
import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig({
  files: ["**/*.{ts,tsx}"],
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname,
    },
  },
  extends: [
    js.configs.recommended,
    ...tseslint.configs.recommended,
    eslintConfigPrettier,
    reactHooks.configs.flat.recommended,
    react.configs["recommended-type-checked"],
  ],
  rules: {
    // You can override any rules here
    "@typescript-eslint/no-deprecated": "warn",
  },
  ignores: ["dist", ".wrangler", ".vercel", ".netlify", ".output", "build/"],
});
