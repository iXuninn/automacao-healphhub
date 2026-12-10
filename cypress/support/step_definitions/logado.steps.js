import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import { entrarComUsuarioDeTeste, guardarSessaoAtual, esquecerSessao } from "../sessao";

const COOKIE_SESSAO = "healphhub_token";

// Cenários @logado usam a conta de teste (cypress.env.json) e criam/alteram dados de verdade:
// só rodam contra o ambiente local, nunca contra produção.
const HOSTS_LOCAIS = ["localhost", "127.0.0.1"];

Before({ tags: "@logado" }, () => {
  const host = new URL(Cypress.config("baseUrl")).hostname;
  if (!HOSTS_LOCAIS.includes(host)) {
    throw new Error(
      `Cenários @logado alteram a conta de teste e só rodam em ambiente local. baseUrl atual: ${Cypress.config("baseUrl")}`
    );
  }
});

// No fim de cada cenário, guarda os cookies atuais (o site renova o token de tempos em tempos).
// Depois de "Sair", a sessão foi encerrada no servidor: descarta para o próximo cenário entrar de novo.
After({ tags: "@logado" }, ({ pickle }) => {
  const saiu = pickle.tags.some((tag) => tag.name === "@sair");
  if (saiu) {
    esquecerSessao();
    return;
  }
  cy.getCookie(COOKIE_SESSAO, { log: false }).then((cookie) => {
    if (!cookie) return esquecerSessao();
    return cy.task("obterSessao", null, { log: false }).then((sessao) => {
      if (!sessao) return null;
      // Só guarda se o navegador ainda estiver na conta de teste: se o cenário falhou no meio de
      // uma ação como outra pessoa, os cookies são dela e não podem virar a "sessão da conta".
      return cy
        .request({ url: "/api/web/users/me", failOnStatusCode: false, log: false })
        .then(({ status, body }) => {
          if (status === 200 && body.user?.email === sessao.email) return guardarSessaoAtual(sessao.email);
          return esquecerSessao();
        });
    });
  });
});

Given("que estou logado no HealphHub", () => {
  entrarComUsuarioDeTeste().then((sessao) => {
    cy.wrap(sessao.email, { log: false }).as("emailUsuario");
    AppPage.acessarAreaLogada(sessao.usuario);
  });
});

// ---------- Navegação ----------
When("acesso a aba {string}", (aba) => {
  AppPage.navegarPara(aba);
});

Then("devo ver a tela {string}", (aba) => {
  AppPage.validarTelaAberta(aba);
});

// ---------- Tema ----------
When("alterno o tema", () => {
  AppPage.alternarTema();
});

Then("o tema deve ficar {string}", (tema) => {
  AppPage.validarTema(tema);
});

// ---------- Menu do usuário ----------
When("abro o menu do usuário", () => {
  AppPage.abrirMenuUsuario();
});

When("escolho {string} no menu do usuário", (opcao) => {
  AppPage.clicarNoMenuUsuario(opcao);
});

Then("devo ver meu nome e email no menu do usuário", () => {
  cy.get("@emailUsuario").then((email) => AppPage.validarMenuUsuario(email));
});

Then("devo voltar para a tela de login", () => {
  AppPage.validarTelaDeLoginAposSair();
});

// ---------- Componentes globais ----------
Then("devo ver o aviso {string}", (mensagem) => {
  AppPage.validarAviso(mensagem);
});

When("confirmo a exclusão", () => {
  AppPage.confirmarDialogo();
});
