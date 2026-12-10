import { Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import LoginPage from "../pages/LoginPage";
import CadastroPage from "../pages/CadastroPage";
import AppPage from "../pages/AppPage";
import { gerarConta } from "../utils/dados";
import { criarContaViaApi } from "../api/ContaApi";

// A conta do cenário atual fica no alias "@conta"; depois de confirmado o login, ela também fica
// salva no processo do Cypress (task "salvarConta") para os próximos cenários da mesma execução.

// Estes cenários criam contas de verdade: só podem rodar contra o ambiente local
const HOSTS_LOCAIS = ["localhost", "127.0.0.1"];

Before({ tags: "@conta" }, () => {
  const host = new URL(Cypress.config("baseUrl")).hostname;
  if (!HOSTS_LOCAIS.includes(host)) {
    throw new Error(
      `Cenários @conta criam contas reais e só rodam em ambiente local. baseUrl atual: ${Cypress.config("baseUrl")}`
    );
  }
});

// ---------- Cadastro pela tela ----------
When("preencho o cadastro completo com dados aleatórios", () => {
  const conta = gerarConta();
  cy.wrap(conta).as("conta");

  CadastroPage.validarEtapa(1, "Conta");
  CadastroPage.preencherConta({ ...conta, confirmacao: conta.senha });
  CadastroPage.avancar();

  CadastroPage.validarEtapa(2, "Dados pessoais");
  CadastroPage.preencherDadosPessoais(conta);
  CadastroPage.avancar();

  CadastroPage.validarEtapa(3, "Profissional");
  CadastroPage.selecionarPrimeiraProfissao();
  CadastroPage.avancar();

  CadastroPage.validarEtapa(4, "Formação");
  CadastroPage.avancar();

  CadastroPage.validarEtapa(5, "Competências");
  CadastroPage.avancar();

  CadastroPage.validarEtapa(6, "Fotos");
  CadastroPage.aceitarTermos();
});

When("envio o cadastro", () => {
  CadastroPage.validarBotaoCriarContaHabilitado();
  CadastroPage.avancar();
});

When("confirmo a verificação em duas etapas com o código do autenticador", () => {
  CadastroPage.obterSegredo2FA().then((segredo) => {
    cy.get("@conta").then((conta) => {
      cy.wrap({ ...conta, segredo2FA: segredo }).as("conta");
    });
    cy.task("gerarCodigo2FA", segredo).then((codigo) => CadastroPage.confirmarCodigo2FA(codigo));
  });
});

// ---------- Login com a conta criada ----------
Given("que existe uma conta criada", () => {
  cy.task("obterConta").then((conta) => {
    // Rodando este cenário sozinho, não há conta do cenário de cadastro: cria uma pela API
    if (conta) cy.wrap(conta).as("conta");
    else criarContaViaApi().as("conta");
  });
});

When("informo o email e a senha da conta criada", () => {
  cy.get("@conta").then((conta) => {
    LoginPage.preencherEmail(conta.email);
    LoginPage.preencherSenha(conta.senha);
  });
});

When("confirmo o código do autenticador no login", () => {
  cy.get("@conta").then((conta) => {
    cy.task("gerarCodigo2FA", conta.segredo2FA).then((codigo) => {
      LoginPage.preencherCodigo2FA(codigo);
      LoginPage.confirmarCodigo2FA();
    });
  });
});

Then("devo estar logado no HealphHub com a conta criada", () => {
  cy.get("@conta").then((conta) => {
    AppPage.validarUsuarioLogado(conta.email);
    // Só depois do login confirmado: os próximos cenários recebem uma conta com 2FA ativo
    cy.task("salvarConta", conta);
  });
});
