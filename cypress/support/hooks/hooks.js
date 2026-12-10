import { Before } from "@badeball/cypress-cucumber-preprocessor";
import * as allure from "allure-js-commons";

// Severidade usada nos gráficos do dashboard (Allure): cenários @smoke são críticos
function severidadePorTags(tags) {
  if (tags.includes("@smoke")) return "critical";
  return "normal";
}

Before(({ pickle, gherkinDocument }) => {
  const tags = pickle.tags.map((t) => t.name);

  // Rótulos que alimentam o relatório e os gráficos de métricas
  allure.epic("HealphHub");
  allure.feature(gherkinDocument.feature.name);
  allure.severity(severidadePorTags(tags));
  allure.label("layer", tags.includes("@mock") ? "UI + API mock" : "UI");

  // A página busca a chave do Cloudflare Turnstile (captcha), o idioma e o país em
  // /api/web/config/public. Fixamos essa resposta para que os testes sejam determinísticos:
  // sem captcha (o front libera o botão "Entrar"), em português e com país Brasil (DDI +55).
  cy.intercept("GET", "**/api/web/config/public", {
    statusCode: 200,
    body: { turnstileSiteKey: null, detectedLanguage: "pt", detectedCountry: "BR" },
  }).as("configPublica");
});
