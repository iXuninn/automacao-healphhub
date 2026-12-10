import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import InstituicoesPage from "../pages/InstituicoesPage";
import VerificacaoInstituicaoPage from "../pages/VerificacaoInstituicaoPage";
import { recrutadora, recrutadoraCriaInstituicao } from "../api/VagasApi";
import {
  adminAprovaPedido,
  adminRecusaPedido,
  pedirPorEmailInstitucional,
  recrutadoraReivindicaPorEmail,
} from "../api/InstituicoesApi";

// Verificação de vínculo (selo azul) e reivindicação de páginas. A "outra pessoa" é a recrutadora
// (conta descartável da feature); ela também faz o papel de admin da plataforma que decide os
// pedidos (admin só durante a decisão). Ver cypress/support/api/InstituicoesApi.js.
const SEM_LOG = { log: false };

// Id da instituição aberta na tela (última resposta de GET /institutions/<id>)
function idDaInstituicaoEmTela() {
  return cy.get("@paginaInstituicao", SEM_LOG).its("response.body.institution.id", SEM_LOG);
}

function idDa(alias) {
  return cy.get(alias, SEM_LOG).its("id", SEM_LOG);
}

// ---------- Preparação ----------
Given(/^que outra pessoa administra a instituição( verificada)? "([^"]+)"$/, (verificada, nome) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  recrutadoraCriaInstituicao(nome, { verificada: Boolean(verificada) }).then((instituicao) =>
    cy.wrap(instituicao, SEM_LOG).as("instituicaoDaOutraPessoa")
  );
});

Given("que pedi a verificação da minha instituição pelo e-mail {string}", (email) => {
  idDa("@minhaInstituicao").then((id) =>
    pedirPorEmailInstitucional(id, email, "verification").its("status").should("eq", "pending_review")
  );
});

Given("que pedi a página da outra pessoa pelo e-mail {string}", (email) => {
  idDa("@instituicaoDaOutraPessoa").then((id) =>
    pedirPorEmailInstitucional(id, email, "claim").its("status").should("eq", "pending_review")
  );
});

Given("que a outra pessoa reivindicou a minha instituição pelo e-mail {string}", (email) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  idDa("@minhaInstituicao").then((id) =>
    recrutadoraReivindicaPorEmail(id, email).its("status").should("eq", "pending_review")
  );
});

Given("que a equipe do HealphHub aprovou o pedido da minha instituição", () => {
  idDa("@minhaInstituicao").then((id) => adminAprovaPedido(id));
});

Given("que a equipe do HealphHub recusou o pedido da minha instituição com o motivo {string}", (motivo) => {
  idDa("@minhaInstituicao").then((id) => adminRecusaPedido(id, motivo));
});

Given("que a equipe do HealphHub aprovou o meu pedido da página da outra pessoa", () => {
  idDa("@instituicaoDaOutraPessoa").then((id) => adminAprovaPedido(id));
});

// ---------- Janela de verificação / reivindicação ----------
When("abro o pedido de verificação da página", () => {
  VerificacaoInstituicaoPage.abrirPeloPedidoDeVerificacao();
});

When("clico para reivindicar a página", () => {
  VerificacaoInstituicaoPage.abrirPeloBotaoReivindicar();
});

Then("a janela de verificação deve ter o título {string}", (titulo) => {
  VerificacaoInstituicaoPage.validarTitulo(titulo);
});

Then("o código pela Receita Federal deve estar indisponível com o aviso {string}", (texto) => {
  VerificacaoInstituicaoPage.validarReceitaIndisponivel(texto);
});

When("peço o código no e-mail institucional {string}", (email) => {
  VerificacaoInstituicaoPage.pedirCodigo(email);
  VerificacaoInstituicaoPage.esperarCodigoEnviado().its("response.statusCode").should("eq", 200);
});

When("tento pedir o código no e-mail institucional {string}", (email) => {
  VerificacaoInstituicaoPage.pedirCodigo(email);
  VerificacaoInstituicaoPage.esperarCodigoEnviado().its("response.statusCode").should("eq", 400);
});

When("tento pedir o código sem informar o e-mail institucional", () => {
  cy.intercept("POST", "**/api/web/institutions/*/verification/email", cy.spy().as("pedidoDeCodigo"));
  VerificacaoInstituicaoPage.pedirCodigo("");
});

Then("nenhum código deve ter sido pedido", () => {
  cy.get("@pedidoDeCodigo").should("not.have.been.called");
});

Then("devo ver que o código foi enviado para {string}", (email) => {
  VerificacaoInstituicaoPage.validarCodigoEnviadoPara(email);
});

When("digito o código que chegou no e-mail", () => {
  idDaInstituicaoEmTela().then((id) => VerificacaoInstituicaoPage.digitarCodigoRecebido(id));
});

When("digito o código {string}", (codigo) => {
  VerificacaoInstituicaoPage.confirmarCodigo(codigo).its("response.statusCode").should("eq", 400);
});

Then("devo ver o erro da verificação {string}", (texto) => {
  VerificacaoInstituicaoPage.validarErro(texto);
});

Then("a janela de verificação deve fechar", () => {
  VerificacaoInstituicaoPage.validarJanelaFechada();
});

Then("a janela de verificação deve mostrar {string}", (texto) => {
  VerificacaoInstituicaoPage.validarPedidoAtual(texto);
});

// ---------- Seção "Verificação" das configurações ----------
Then("a verificação da página deve estar {string}", (selo) => {
  VerificacaoInstituicaoPage.validarSelo(selo);
});

Then("a seção de verificação deve mostrar {string}", (texto) => {
  VerificacaoInstituicaoPage.validarDetalhe(texto);
});

Then("não devo ver o botão de pedir verificação", () => {
  VerificacaoInstituicaoPage.validarSemPedirVerificacao();
});

Then("devo ver a reivindicação aberta da outra pessoa {string}", (situacao) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) =>
    VerificacaoInstituicaoPage.validarReivindicacaoAberta([`${nome} está reivindicando esta página`, situacao])
  );
});

// ---------- Página ----------
Then(/^(não )?devo ver o botão de reivindicar a página$/, (nao) => {
  VerificacaoInstituicaoPage.validarBotaoReivindicar(!nao);
});

Then("a página deve mostrar a etiqueta {string}", (texto) => {
  InstituicoesPage.validarEtiquetaDeVerificacao(texto);
});
