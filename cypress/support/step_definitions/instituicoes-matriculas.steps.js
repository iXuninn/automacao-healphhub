import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import InstituicoesPage from "../pages/InstituicoesPage";
import ConfiguracoesInstituicaoPage from "../pages/ConfiguracoesInstituicaoPage";
import RecursosInstituicaoPage from "../pages/RecursosInstituicaoPage";
import el from "../elements/InstituicoesElements";
import { recrutadora } from "../api/VagasApi";
import { cadastrarMatriculas, recrutadoraInformaMatricula } from "../api/InstituicoesApi";

// Matrículas (Configurações de uma instituição de ensino → "Cadastrar matrículas")
const SEM_LOG = { log: false };

function lista(texto) {
  return texto.split(",").map((numero) => numero.trim());
}

function minhaInstituicao() {
  return cy.get("@minhaInstituicao", SEM_LOG);
}

// ---------- Preparação ----------
Given("que a minha instituição tem as matrículas {string}", (numeros) => {
  minhaInstituicao().then(({ id }) => cadastrarMatriculas(id, lista(numeros)));
});

Given("que a minha instituição tem {int} matrículas a partir de {string}", (quantidade, primeira) => {
  const numeros = Array.from({ length: quantidade }, (_, indice) => String(Number(primeira) + indice));
  minhaInstituicao().then(({ id }) => cadastrarMatriculas(id, numeros));
});

Given("que a outra pessoa informou no perfil a matrícula {string} no curso {string}", (matricula, curso) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  minhaInstituicao().then((instituicao) => recrutadoraInformaMatricula(instituicao, matricula, curso));
});

// ---------- Abrir ----------
When("abro as matrículas da minha instituição {string}", (nome) => {
  InstituicoesPage.abrirTela();
  InstituicoesPage.abrirPagina(nome);
  ConfiguracoesInstituicaoPage.abrir();
  RecursosInstituicaoPage.abrirMatriculas();
});

// ---------- Cadastrar ----------
When("cadastro as matrículas {string}", (numeros) => {
  RecursosInstituicaoPage.cadastrarMatriculas(lista(numeros)).then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    expect(request.body.numbers).to.deep.equal(lista(numeros));
  });
});

When("tento cadastrar matrículas em branco", () => {
  RecursosInstituicaoPage.cadastrarNadaNasMatriculas();
});

When("tento cadastrar uma matrícula com {int} caracteres", (tamanho) => {
  RecursosInstituicaoPage.cadastrarMatriculas(["9".repeat(tamanho)]).its("response.statusCode").should("eq", 400);
});

Then("nenhuma matrícula deve ter sido enviada", () => {
  RecursosInstituicaoPage.validarNadaEnviadoDeMatriculas();
});

Then("o campo de matrículas deve ficar vazio", () => {
  RecursosInstituicaoPage.validarCampoDeMatriculas("");
});

// ---------- Lista ----------
Then("a lista de matrículas deve mostrar {string}", (texto) => {
  RecursosInstituicaoPage.validarListaDeMatriculas(texto);
});

Then("devo ver as matrículas em ordem:", (tabela) => {
  RecursosInstituicaoPage.validarMatriculas(
    tabela.hashes().map((linha) => ({ numero: linha["número"], situacao: linha["situação"], vinculo: linha["vínculo"] }))
  );
});

When(/^(?:desativo|reativo) a matrícula "([^"]+)"$/, (numero) => {
  RecursosInstituicaoPage.alternarMatricula(numero).its("response.statusCode").should("eq", 200);
});

Then("a matrícula {string} deve estar {string}", (numero, situacao) => {
  RecursosInstituicaoPage.validarMatricula(numero, { situacao });
});

Then("a matrícula {string} deve mostrar a outra pessoa no curso {string}", (numero, curso) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => RecursosInstituicaoPage.validarMatricula(numero, { vinculo: nome, curso }));
});

Then("a matrícula {string} deve continuar sem vínculo", (numero) => {
  RecursosInstituicaoPage.validarMatricula(numero, { vinculo: "Ainda sem vínculo" });
});

// ---------- Busca e páginas ----------
When("busco a matrícula {string}", (termo) => {
  RecursosInstituicaoPage.buscarMatricula(termo);
});

When("busco pelo nome da outra pessoa nas matrículas", () => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => RecursosInstituicaoPage.buscarMatricula(nome));
});

Then("devo ver só a matrícula {string}", (numero) => {
  cy.get(el.matriculas.item).should("have.length", 1);
  RecursosInstituicaoPage.matricula(numero).should("be.visible");
});

Then("devo ver {int} matrículas e a indicação {string}", (quantidade, pagina) => {
  cy.get(el.matriculas.item).should("have.length", quantidade);
  RecursosInstituicaoPage.validarPagina(pagina);
});

When("vou para a próxima página de matrículas", () => {
  RecursosInstituicaoPage.proximaPagina();
});

Then("não devo ver a opção de cadastrar matrículas", () => {
  RecursosInstituicaoPage.validarSemMatriculas();
});
