import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import LoginPage from "../pages/LoginPage";

const ROTA_LOGIN = "**/api/web/auth/login";
const ROTA_2FA = "**/api/web/auth/2fa/verify-login";

Then("devo ver a tela de login com todos os elementos", () => {
  LoginPage.validarTelaLogin();
});

When("informo o email {string} e a senha {string}", (email, senha) => {
  LoginPage.preencherEmail(email);
  LoginPage.preencherSenha(senha);
});

When("informo a senha {string}", (senha) => {
  LoginPage.preencherSenha(senha);
});

When("clico em entrar", () => {
  LoginPage.clicarEntrar();
});

When("clico no ícone de visualizar senha", () => {
  LoginPage.alternarVisibilidadeSenha();
});

Then("a senha deve ficar visível", () => {
  LoginPage.validarTipoCampoSenha("text");
});

Then("a senha deve ficar oculta", () => {
  LoginPage.validarTipoCampoSenha("password");
});

When("clico em continuar com {string}", (provedor) => {
  LoginPage.clicarLoginSocial(provedor);
});

// ---------- Simulações da API (@mock) ----------
Given("que a API de login responde com erro {string}", (mensagem) => {
  cy.intercept("POST", ROTA_LOGIN, { statusCode: 401, body: { error: mensagem } }).as("login");
});

Given("que a API de login exige verificação em duas etapas", () => {
  cy.intercept("POST", ROTA_LOGIN, {
    statusCode: 200,
    body: { requires2FA: true, tempToken: "token-temporario-teste" },
  }).as("login");
});

Given("que a API de verificação do 2FA responde com erro {string}", (mensagem) => {
  cy.intercept("POST", ROTA_2FA, { statusCode: 400, body: { error: mensagem } }).as("verificar2FA");
});

Then("a requisição de login deve ser enviada com o email {string}", (email) => {
  LoginPage.validarRequisicaoLogin(email);
});

// ---------- 2FA ----------
Then("devo ver a tela de verificação em duas etapas", () => {
  LoginPage.validarTela2FA();
});

Given("que estou na tela de verificação em duas etapas", () => {
  cy.intercept("POST", ROTA_LOGIN, {
    statusCode: 200,
    body: { requires2FA: true, tempToken: "token-temporario-teste" },
  }).as("login");
  LoginPage.preencherEmail("usuario.teste@exemplo.com");
  LoginPage.preencherSenha("Senha123");
  LoginPage.clicarEntrar();
  LoginPage.validarTela2FA();
});

When("confirmo o código {string} no 2FA", (codigo) => {
  LoginPage.preencherCodigo2FA(codigo);
  LoginPage.confirmarCodigo2FA();
});

When("clico em voltar ao login", () => {
  LoginPage.voltarAoLogin();
});
