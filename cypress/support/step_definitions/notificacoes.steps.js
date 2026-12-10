import { After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import NotificacoesPage from "../pages/NotificacoesPage";
import AppPage from "../pages/AppPage";
import BuscaPage from "../pages/BuscaPage";
import { comoOutraPessoa } from "../sessao";
import { pessoaNovaPedeAmizade, desfazerAmizade } from "../api/ContaApi";

const TEXTO_PEDIDO_AMIZADE = "quer ser seu amigo.";

// Pessoas que pediram amizade no cenário: o pedido é desfeito no fim, para não acumular
// pedidos pendentes na conta de teste
let pessoasDoCenario = [];

After({ tags: "@notificacoes" }, () => {
  pessoasDoCenario.forEach((id) => desfazerAmizade(id));
  pessoasDoCenario = [];
});

// Uma pessoa nova (criada pela API) pede amizade para a conta de teste; depois a área logada é
// reaberta com a sessão da conta de teste, já com a notificação nova.
Given("que uma pessoa nova me enviou um pedido de amizade", () => {
  AppPage.lerUsuarioSalvo().then((salvo) => {
    const { id } = JSON.parse(salvo);
    comoOutraPessoa(() => {
      pessoaNovaPedeAmizade(id).then((pessoa) => {
        pessoasDoCenario.push(pessoa.id);
        cy.wrap(pessoa, { log: false }).as("pessoa");
      });
    });
  });
});

When("abro as notificações", () => {
  NotificacoesPage.abrirPainel();
});

When("abro a aba {string} das notificações", (aba) => {
  NotificacoesPage.abrirAba(aba);
});

Then("a aba {string} das notificações deve estar selecionada", (aba) => {
  NotificacoesPage.validarAbaAtiva(aba);
});

Then("devo ver o contador de notificações novas", () => {
  NotificacoesPage.validarContadorVisivel();
});

Then("devo ver a notificação do pedido de amizade dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => NotificacoesPage.validarNotificacao(nome, TEXTO_PEDIDO_AMIZADE));
});

Then("não devo ver a notificação dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => NotificacoesPage.validarSemNotificacaoDe(nome));
});

When("clico na notificação dessa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) => NotificacoesPage.clicarNaNotificacao(nome));
});

When("recuso o pedido de amizade pela notificação", () => {
  cy.get("@pessoa").then(({ nome }) => NotificacoesPage.recusarAmizadePelaNotificacao(nome));
});

When("limpo todas as notificações", () => {
  NotificacoesPage.limparTudo();
});

Then("a lista de notificações deve mostrar {string}", (mensagem) => {
  NotificacoesPage.validarListaVazia(mensagem);
});

// Reaproveita a validação do perfil público da busca
Then("devo ver o perfil público da pessoa que pediu amizade", () => {
  cy.get("@pessoa").then(({ nome }) => BuscaPage.validarPerfilPublico(nome));
});
