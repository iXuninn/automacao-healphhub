import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import ItensSalvosPage from "../pages/ItensSalvosPage";
import AppPage from "../pages/AppPage";

// A publicação vem do passo "que tenho uma publicação minha no feed" (feed.steps.js),
// que também a apaga no fim do cenário.

When("salvo a publicação", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.alternarSalvoDaPublicacao(id));
});

When("removo a publicação dos salvos pelo feed", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.alternarSalvoDaPublicacao(id));
});

When("removo a publicação dos salvos na tela de itens salvos", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.alternarSalvoDaPublicacao(id, "#view-itens-salvos"));
});

Then("a publicação deve ficar marcada como salva", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.validarPublicacaoSalvaNoFeed(id, true));
});

Then("a publicação não deve ficar marcada como salva", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.validarPublicacaoSalvaNoFeed(id, false));
});

When("abro meus itens salvos", () => {
  AppPage.abrirMenuUsuario();
  AppPage.clicarNoMenuUsuario("Itens salvos");
  ItensSalvosPage.validarTelaAberta();
});

When("abro a aba {string} dos itens salvos", (aba) => {
  ItensSalvosPage.abrirAba(aba);
});

Then("devo ver a publicação nos itens salvos", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.validarPublicacaoNaLista(id));
});

Then("a publicação deve aparecer desmarcada nos itens salvos", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.validarPublicacaoDesmarcadaNaLista(id));
});

Then("não devo ver a publicação nos itens salvos", () => {
  cy.get("@publicacao").then((id) => ItensSalvosPage.validarPublicacaoForaDaLista(id));
});
