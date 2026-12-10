import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import CookiesPage from "../pages/CookiesPage";
import ComumPage from "../pages/ComumPage";

Then("devo ver o banner de consentimento de cookies", () => {
  CookiesPage.validarBannerVisivel();
});

When("aceito os cookies", () => {
  CookiesPage.aceitar();
});

When("recuso os cookies não essenciais", () => {
  CookiesPage.recusarNaoEssenciais();
});

Then("o banner de cookies deve ser fechado", () => {
  CookiesPage.validarBannerOculto();
});

Then("minha escolha {string} deve ser salva no navegador", (escolha) => {
  ComumPage.validarConsentimentoSalvo(escolha);
});
