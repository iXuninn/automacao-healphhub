import js from "@eslint/js";
import cypress from "eslint-plugin-cypress";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

// Teto de linhas por arquivo: acima disso, quebrar o arquivo por responsabilidade
const MAX_LINES = 350;

export default defineConfig([
  // Saídas geradas pela execução dos testes e relatórios
  globalIgnores([
    "allure-results/",
    "allure-report/",
    "historico/",
    "cypress/screenshots/",
    "cypress/videos/",
    "cypress/downloads/",
  ]),

  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    rules: {
      "max-lines": ["error", { max: MAX_LINES }],
    },
  },

  // Configuração do Cypress e scripts de terminal: Node.js com require/module.exports
  {
    files: ["cypress.config.js", "scripts/**/*.js", "cypress/plugins/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
  },

  // Testes (features, steps, pages, hooks): rodam no navegador do Cypress, com import/export
  {
    files: ["cypress/**/*.js"],
    extends: [cypress.configs.recommended],
    languageOptions: {
      sourceType: "module",
      globals: globals.browser,
    },
    rules: {
      // Nos testes, log vai para o Cypress (cy.log) ou para o Allure, não para o console
      "no-console": "error",
    },
  },
]);
