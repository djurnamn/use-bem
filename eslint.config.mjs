// The recommended JavaScript and typescript-eslint rules across the source,
// tests and configs, plus React's hook rules for the hook entry point.
// Formatting is Prettier's job, so the stylistic rules are switched off last.
import javascript from "@eslint/js";
import { defineConfig } from "eslint/config";
import prettier from "eslint-config-prettier";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import typescript from "typescript-eslint";

export default defineConfig(
  {
    ignores: ["dist/"],
  },
  javascript.configs.recommended,
  typescript.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
  },
  {
    files: ["src/react.ts", "tests/**/*.tsx"],
    plugins: { "react-hooks": reactHooks },
    // The two classic hook rules. The plugin's React Compiler rules are left
    // out: nothing here is compiled by the React Compiler, and those rules
    // judge compatibility with it.
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  prettier,
);
