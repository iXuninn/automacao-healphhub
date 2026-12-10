import { Before, After, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import InstituicoesPage from "../pages/InstituicoesPage";
import { esquecerVagas, limparVagas, recrutadoraCriaInstituicao } from "../api/VagasApi";

// Toda instituição dos testes começa com "[Automação]". Antes e depois de cada cenário, a
// "recrutadora" (conta descartável, admin da plataforma só durante a limpeza) apaga pelo site todas
// elas, com tudo o que tiverem (seguidores, publicações...). Ver cypress/support/api/VagasApi.js.
Before({ tags: "@instituicoes" }, () => {
  esquecerVagas();
  limparVagas();
});

After({ tags: "@instituicoes" }, () => {
  limparVagas();
});

let instituicoesDoCenario = [];

Before({ tags: "@instituicoes" }, () => {
  instituicoesDoCenario = [];
});

// ---------- Instituições prontas (de outra pessoa, pela API) ----------
Given("que existem as instituições:", (tabela) => {
  tabela.hashes().forEach(({ nome, tipo }) => {
    instituicoesDoCenario.push(nome);
    recrutadoraCriaInstituicao(nome, { setor: tipo });
  });
});

Given("que existe a instituição {string} do tipo {string}", (nome, tipo) => {
  instituicoesDoCenario.push(nome);
  recrutadoraCriaInstituicao(nome, { setor: tipo });
});

// ---------- Diretório ----------
When("abro Instituições", () => {
  InstituicoesPage.abrirTela();
});

When("abro a aba {string} das instituições", (aba) => {
  InstituicoesPage.abrirAba(aba);
});

Then("devo ver no Descobrir a instituição {string} com {string}", (nome, texto) => {
  InstituicoesPage.validarCartao(nome, [texto]);
});

When("filtro as instituições pela categoria {string}", (categoria) => {
  InstituicoesPage.filtrarCategoria(categoria);
});

When("pesquiso instituições por {string}", (texto) => {
  InstituicoesPage.buscar(texto);
});

// Lista separada por " | "
Then("devo ver no Descobrir só as instituições {string}", (lista) => {
  InstituicoesPage.validarVisiveisNoDescobrir(instituicoesDoCenario, lista.split(" | "));
});

When("sigo a instituição {string} pelo Descobrir", (nome) => {
  InstituicoesPage.seguirPeloCartao(nome);
});

Then("a instituição {string} não deve aparecer no Descobrir", (nome) => {
  InstituicoesPage.validarForaDoDescobrir(nome);
});

Then(/^devo ver a instituição "([^"]+)" em "Você (administra|segue)"$/, (nome, lista) => {
  InstituicoesPage.validarNaLista(lista, nome);
});

// ---------- Criar instituição ----------
When("crio a instituição:", (tabela) => {
  InstituicoesPage.abrirCriacao();
  InstituicoesPage.preencherCriacao(tabela.rowsHash());
  InstituicoesPage.declararRepresentante();
  InstituicoesPage.salvarCriacao().then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    cy.wrap(request.body, { log: false }).as("instituicaoEnviada");
  });
});

When("tento criar a instituição:", (tabela) => {
  InstituicoesPage.abrirCriacao();
  InstituicoesPage.preencherCriacao(tabela.rowsHash());
  InstituicoesPage.declararRepresentante();
  InstituicoesPage.salvarCriacaoSemEnviar();
});

When("tento criar a instituição sem declarar que sou o representante:", (tabela) => {
  InstituicoesPage.abrirCriacao();
  InstituicoesPage.preencherCriacao(tabela.rowsHash());
  InstituicoesPage.salvarCriacaoSemEnviar();
});

Then("devo ver o erro da criação {string}", (texto) => {
  InstituicoesPage.validarErroCriacao(texto);
});

Then("nenhuma instituição deve ter sido enviada", () => {
  InstituicoesPage.validarNadaEnviado();
});

// ---------- Página da instituição ----------
When("abro a página da instituição {string}", (nome) => {
  InstituicoesPage.abrirPagina(nome);
});

Then("devo estar na página da instituição {string}", (nome) => {
  InstituicoesPage.esperarPagina(nome);
});

Then("a página da instituição deve mostrar {string}", (texto) => {
  InstituicoesPage.validarPagina([texto]);
});

Then(/^a página deve (mostrar|esconder) as abas "([^"]+)"$/, (acao, lista) => {
  InstituicoesPage.validarAbas(lista.split(" | "), acao === "mostrar");
});

Then("o botão de seguir deve mostrar {string} e {string}", (rotulo, seguidores) => {
  InstituicoesPage.validarSeguir(rotulo, seguidores);
});

When(/^clico em "(?:Seguir|Seguindo)" na página da instituição$/, () => {
  InstituicoesPage.alternarSeguir();
});

Then(/^(não )?devo ver as opções de quem administra a página$/, (nao) => {
  InstituicoesPage.validarAreaDoDono(!nao);
});

Then("não devo ver a opção de excluir a instituição", () => {
  InstituicoesPage.validarSemExcluir();
});

When("publico na página da instituição o texto {string}", (texto) => {
  InstituicoesPage.publicar(texto).its("response.statusCode").should("eq", 201);
});

Then("devo ver a publicação {string} no feed da instituição {string}", (texto, nome) => {
  InstituicoesPage.validarPublicacao(texto, nome);
});
