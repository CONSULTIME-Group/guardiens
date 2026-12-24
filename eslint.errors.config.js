import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

/**
 * Lot HYG4 : les erreurs de code seulement, jouées en CI. La mise en forme (prettier) et les
 * types `any`, choix assumés du dépôt, restent dans eslint.config.js.
 */
export default tseslint.config(
  { ignores: ["dist", ".output", "**/__tests__/**", "**/*.test.*", "src/test/**", "src/integrations/supabase/**", "src/routeTree.gen.ts", "src/components/ui/**"] },
  { linterOptions: { reportUnusedDisableDirectives: "off" } },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: { ecmaVersion: 2020, globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-explicit-any": "off",
      // Mesure d'audience et stockage du navigateur : un échec y est sans effet, voulu.
      "no-empty": ["error", { allowEmptyCatch: true }],
      // Expressions régulières d'émojis et d'espaces insécables, voulues et testées.
      "no-misleading-character-class": "off",
      "no-irregular-whitespace": ["error", { skipStrings: true, skipTemplates: true, skipRegExps: true, skipComments: true }],
      "no-control-regex": "off",
    },
  },
);
