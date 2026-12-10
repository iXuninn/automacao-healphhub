import { After, Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AtleticaPage from "../pages/AtleticaPage";
import OrganogramaPage from "../pages/OrganogramaPage";
import { idDaContaDeTeste } from "../api/PessoaApi";
import { RECRUTADORA, recrutadora, recrutadoraCriaInstituicao } from "../api/VagasApi";
import { EU, adicionarGestorDaAtleticaComo, apagarMinhaPublicacao, criarAtleticaComo } from "../api/InstituicoesApi";

// Aba Atléticas e a janela de cada atlética (Feed, Organograma, Arquivos, Fotos)
const SEM_LOG = { log: false };
const ENSINO = "Ensino superior";
const ORIGEM = () => ({ Origin: Cypress.config("baseUrl") });

// Publicações feitas pela conta de teste no feed de atléticas: excluir a atlética ou a instituição
// não as apaga (bug B-14), então a conta apaga as suas no fim do cenário
let publicacoes = [];
let atleticas = {};
Before(() => {
  publicacoes = [];
  atleticas = {};
});
After(() => {
  publicacoes.forEach((id) => apagarMinhaPublicacao(id));
});

function meuNome() {
  return cy.window(SEM_LOG).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")).name);
}

// ---------- Preparação ----------
Given("que a minha instituição tem a atlética {string}", (nome) => {
  cy.get("@minhaInstituicao", SEM_LOG).then(({ id }) =>
    criarAtleticaComo(EU, id, nome).then((atletica) => {
      atleticas[nome] = atletica.id;
    })
  );
});

Given("que outra pessoa administra a instituição de ensino {string} com a atlética {string}", (instituicao, atletica) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  recrutadoraCriaInstituicao(instituicao, { setor: ENSINO }).then(({ id }) => criarAtleticaComo(RECRUTADORA, id, atletica));
});

Given(
  "que outra pessoa administra a instituição de ensino {string} com a atlética {string}, da qual sou gestor",
  (instituicao, atletica) => {
    recrutadoraCriaInstituicao(instituicao, { setor: ENSINO }).then(({ id }) =>
      criarAtleticaComo(RECRUTADORA, id, atletica).then((criada) =>
        idDaContaDeTeste().then((meuId) => adicionarGestorDaAtleticaComo(RECRUTADORA, id, criada.id, meuId))
      )
    );
  }
);

Given("que publiquei no feed da atlética {string}", (texto) => {
  const [idAtletica] = Object.values(atleticas);
  cy.request({ method: "POST", url: "/api/web/feed", body: { content: texto, athleticsId: idAtletica }, headers: ORIGEM(), ...SEM_LOG })
    .its("body.post.id", SEM_LOG)
    .then((id) => publicacoes.push(id));
});

// ---------- Aba Atléticas ----------
Then("a aba Atléticas deve estar vazia", () => {
  AtleticaPage.validarSemAtleticas();
});

When("crio a atlética:", (tabela) => {
  const dados = tabela.rowsHash();
  AtleticaPage.abrirNovaAtletica();
  AtleticaPage.preencher({ nome: dados.nome, modalidade: dados.modalidade, descricao: dados["descrição"] });
  AtleticaPage.salvar("POST").then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    expect(request.body).to.include({ name: dados.nome, modality: dados.modalidade, description: dados["descrição"] });
  });
});

When("tento criar uma atlética sem nome", () => {
  AtleticaPage.abrirNovaAtletica();
  AtleticaPage.preencher({ modalidade: "Futebol" });
  AtleticaPage.salvarSemEnviar();
});

Then("devo ver o erro da atlética {string}", (texto) => {
  AtleticaPage.validarErro(texto);
});

Then("nenhuma atlética deve ter sido enviada", () => {
  AtleticaPage.validarNadaEnviado();
});

When("edito a atlética {string}:", (nome, tabela) => {
  const dados = tabela.rowsHash();
  AtleticaPage.abrirEdicao(nome);
  AtleticaPage.preencher({ nome: dados.nome, modalidade: dados.modalidade });
  AtleticaPage.salvar("PUT").its("response.statusCode").should("eq", 200);
});

Then("devo ver a atlética {string} com {string} e {string}", (nome, modalidade, descricao) => {
  AtleticaPage.validarCartao(nome, [modalidade, descricao].filter(Boolean));
});

Then("não devo ver a atlética {string}", (nome) => {
  AtleticaPage.validarAusente(nome);
});

When("adiciono a outra pessoa como gestora da atlética {string}", (nome) => {
  cy.get("@pessoa", SEM_LOG).then((pessoa) => {
    AtleticaPage.abrirEdicao(nome);
    AtleticaPage.adicionarGestor(pessoa.nome);
    AtleticaPage.salvar("PUT").its("response.statusCode").should("eq", 200);
    cy.wait("@gestor").then(({ request, response }) => {
      expect(response.statusCode).to.eq(200);
      expect(request.body.userId).to.eq(pessoa.id);
    });
  });
});

Then("a atlética {string} deve mostrar a outra pessoa como gestora", (nome) => {
  cy.get("@pessoa", SEM_LOG).then((pessoa) => AtleticaPage.validarCartao(nome, [`Gestor: ${pessoa.nome}`]));
});

When("excluo a atlética {string}", (nome) => {
  AtleticaPage.excluir(nome).its("response.statusCode").should("eq", 200);
});

Then("não devo poder editar nem excluir a atlética {string}", (nome) => {
  AtleticaPage.validarPermissoesNoCartao(nome, { editar: false, excluir: false });
});

Then("devo poder editar mas não excluir a atlética {string}", (nome) => {
  AtleticaPage.validarPermissoesNoCartao(nome, { editar: true, excluir: false });
});

// ---------- Janela da atlética ----------
When("abro a página da atlética {string}", (nome) => {
  AtleticaPage.abrirPagina(nome);
  OrganogramaPage.usarOrganogramaDaAtletica();
});

When("abro a aba {string} da atlética", (aba) => {
  AtleticaPage.abrirAba(aba);
});

When("publico no feed da atlética {string}", (texto) => {
  AtleticaPage.publicar(texto).then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    expect(request.body.content).to.eq(texto);
    publicacoes.push(response.body.post.id);
  });
});

Then("devo ver no feed da atlética {string}", (texto) => {
  AtleticaPage.validarPublicacao(texto);
});

When("envio o arquivo {string} na atlética", (arquivo) => {
  AtleticaPage.enviarArquivo(arquivo).its("response.statusCode").should("eq", 201);
});

Then("devo ver na atlética o arquivo {string} enviado por mim", (arquivo) => {
  meuNome().then((nome) => AtleticaPage.validarArquivo(arquivo, nome));
});

When("removo da atlética o arquivo {string}", (arquivo) => {
  AtleticaPage.removerArquivo(arquivo).its("response.statusCode").should("eq", 200);
});

Then("a atlética não deve ter arquivos", () => {
  AtleticaPage.validarSemArquivos();
});

When("envio a foto {string} na atlética", (arquivo) => {
  AtleticaPage.enviarFoto(arquivo).its("response.statusCode").should("eq", 201);
});

Then("devo ver {int} foto(s) na atlética", (quantidade) => {
  AtleticaPage.validarFotos(quantidade);
});

When("removo a foto da atlética", () => {
  AtleticaPage.removerPrimeiraFoto().its("response.statusCode").should("eq", 200);
});

Then("a atlética não deve ter fotos", () => {
  AtleticaPage.validarSemFotos();
});

Then("não devo poder gerenciar a página da atlética", () => {
  AtleticaPage.validarJanelaSomenteLeitura();
});

Then("a publicação da atlética não deve continuar no site", () => {
  // Lê uma vez, apaga as publicações (enquanto o bug existir elas ficam no site) e só então confere
  cy.request({ url: `/api/web/feed?ids=${publicacoes.join(",")}`, ...SEM_LOG }).then(({ body }) => {
    publicacoes.forEach((id) => apagarMinhaPublicacao(id));
    cy.wrap(body.posts, SEM_LOG).should("have.length", 0);
  });
});
