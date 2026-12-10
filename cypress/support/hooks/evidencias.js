import { AfterStep, After } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-js-commons";

// Prints de evidência anexados ao Allure (o allure-cypress anexa todo cy.screenshot ao teste atual).
// Modo controlado por Cypress.expose("evidencia"): "step" | "cenario" | "nenhuma".

function nomeArquivo(texto) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function modo() {
  return Cypress.expose("evidencia") || "step";
}

const STATUS_ALLURE = { PASSED: "passed", FAILED: "failed", SKIPPED: "skipped", PENDING: "skipped" };

AfterStep(function ({ pickle, pickleStep, result }) {
  const indice = pickle.steps.findIndex((s) => s.id === pickleStep.id) + 1;
  const numero = String(indice).padStart(2, "0");

  // Passo do Gherkin no relatório (os passos automáticos do Allure estão desligados: ver cypress.config.js)
  allure.logStep(`${numero} - ${pickleStep.text}`, STATUS_ALLURE[result?.status] || "passed");

  if (modo() !== "step") return;
  if (result && result.status !== "PASSED") return; // falhas já geram print automático

  cy.screenshot(`${numero} - ${nomeArquivo(pickleStep.text)}`, { capture: "viewport", log: false });
});

After(function ({ pickle, result }) {
  if (modo() !== "cenario") return;
  if (result && result.status !== "PASSED") return;
  cy.screenshot(`Final - ${nomeArquivo(pickle.name)}`, { capture: "viewport", log: false });
});
