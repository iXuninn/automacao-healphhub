import { Given, Then } from "@badeball/cypress-cucumber-preprocessor";
import ComumPage from "../pages/ComumPage";

Given("que acesso o HealphHub", () => {
  ComumPage.acessar("accepted");
});

Given("que acesso o HealphHub sem ter decidido sobre os cookies", () => {
  ComumPage.acessar(null);
});

Then("devo ver a mensagem de erro {string}", (mensagem) => {
  ComumPage.validarMensagemErro(mensagem);
});
