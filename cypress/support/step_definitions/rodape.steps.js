import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import RodapePage from "../pages/RodapePage";

Then("o rodapé deve ter o link {string} para {string}", (texto, destino) => {
  RodapePage.validarLink(texto, destino);
});

Then("a página {string} deve estar disponível", (destino) => {
  RodapePage.validarPaginaDisponivel(destino);
});

When("clico no link {string} do rodapé", (texto) => {
  RodapePage.clicarLink(texto);
});

Then("devo ser direcionado para {string}", (destino) => {
  RodapePage.validarUrl(destino);
});
