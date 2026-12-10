import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import PaginaInstituicaoPage from "../pages/PaginaInstituicaoPage";
import { RECRUTADORA, criarMinhaInstituicao, recrutadoraCriaInstituicao } from "../api/VagasApi";
import { criarItemDeListaComo, criarProfissionalComo } from "../api/InstituicoesApi";

// Listas simples da página (especialidades, convênios, serviços, produtos, exames, rede credenciada)
// e o corpo clínico de hospitais e clínicas
const SEM_LOG = { log: false };

// ---------- Preparação ----------
Given("que administro a instituição {string} do tipo {string}", (nome, tipo) => {
  criarMinhaInstituicao(nome, { setor: tipo }).then((instituicao) => cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao"));
});

Given(
  "que outra pessoa administra o hospital {string} com a especialidade {string} e o profissional {string}",
  (nome, especialidade, profissional) => {
    recrutadoraCriaInstituicao(nome, { verificada: true }).then(({ id }) => {
      criarItemDeListaComo(RECRUTADORA, id, "especialidade", especialidade);
      criarProfissionalComo(RECRUTADORA, id, { nome: profissional, especialidade });
    });
  }
);

// ---------- Listas ----------
When("adiciono {string} na lista {string}", (item, lista) => {
  PaginaInstituicaoPage.adicionarNaLista(lista, item).its("response.statusCode").should("eq", 201);
});

When("adiciono {string} com a descrição {string} na lista {string}", (item, descricao, lista) => {
  PaginaInstituicaoPage.adicionarNaLista(lista, item, descricao).then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    expect(request.body.name, "nome enviado").to.eq(item);
  });
});

When("tento adicionar um item sem nome na lista {string}", (lista) => {
  PaginaInstituicaoPage.adicionarNaListaSemNome(lista);
});

Then("nenhum item deve ter sido enviado", () => {
  PaginaInstituicaoPage.validarNadaEnviadoNaLista();
});

Then("devo ver {string} na lista {string}", (item, lista) => {
  PaginaInstituicaoPage.validarItemDaLista(lista, item);
});

Then("devo ver {string} com a descrição {string} na lista {string}", (item, descricao, lista) => {
  PaginaInstituicaoPage.validarItemDaLista(lista, item, descricao);
});

When("removo {string} da lista {string}", (item, lista) => {
  PaginaInstituicaoPage.removerDaLista(lista, item).its("response.statusCode").should("eq", 200);
});

Then("a lista {string} deve estar vazia", (lista) => {
  PaginaInstituicaoPage.validarListaVazia(lista);
});

Then("não devo poder editar a lista {string}", (lista) => {
  PaginaInstituicaoPage.validarListaSomenteLeitura(lista);
});

// ---------- Corpo clínico ----------
When("adiciono ao corpo clínico:", (tabela) => {
  PaginaInstituicaoPage.adicionarProfissional(tabela.rowsHash()).its("response.statusCode").should("eq", 201);
});

// Página ainda não verificada: o site recusa (403) e mostra o motivo num aviso
When("tento adicionar ao corpo clínico {string}", (nome) => {
  PaginaInstituicaoPage.adicionarProfissional({ nome }).its("response.statusCode").should("eq", 403);
});

When("tento adicionar ao corpo clínico um profissional sem nome, de {string}", (especialidade) => {
  PaginaInstituicaoPage.adicionarProfissionalSemNome(especialidade);
});

Then("nenhum profissional deve ter sido enviado", () => {
  PaginaInstituicaoPage.validarNadaEnviadoDeProfissional();
});

Then("devo ver no corpo clínico {string} com {string}", (nome, detalhes) => {
  PaginaInstituicaoPage.validarProfissional(nome, detalhes);
});

Then("os campos do corpo clínico devem ficar limpos", () => {
  PaginaInstituicaoPage.validarCamposDoProfissionalLimpos();
});

When("removo {string} do corpo clínico", (nome) => {
  PaginaInstituicaoPage.removerProfissional(nome).its("response.statusCode").should("eq", 200);
});

Then("o corpo clínico deve estar vazio", () => {
  PaginaInstituicaoPage.validarCorpoClinicoVazio();
});

Then("não devo poder editar o corpo clínico", () => {
  PaginaInstituicaoPage.validarCorpoClinicoSomenteLeitura();
});
