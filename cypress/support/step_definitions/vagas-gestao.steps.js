import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import VagasPage from "../pages/VagasPage";
import GerenciarVagasPage from "../pages/GerenciarVagasPage";
import {
  STATUS_CANDIDATURA,
  candidaturasDaRecrutadora,
  criarMinhaInstituicao,
  criarMinhaInstituicaoVerificada,
  publicarMinhaVaga,
  recrutadora,
  recrutadoraSeCandidata,
  registrarVaga,
  renomearVaga,
  vaga,
} from "../api/VagasApi";

const SEM_LOG = { log: false };

// Campos da janela da vaga -> campos enviados ao site
const CAMPOS_ENVIADOS = {
  título: "title",
  descrição: "description",
  requisitos: "requirements",
  modalidade: "location",
  "tipo de contrato": "employmentType",
  "salário mínimo": "salaryMin",
  "salário máximo": "salaryMax",
  período: "salaryPeriod",
  profissão: "targetProfession",
};

// ---------- Minha instituição (pela API) ----------
Given("que administro a instituição {string}, ainda não verificada", (nome) => {
  criarMinhaInstituicao(nome).then((instituicao) => cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao"));
});

Given("que administro a instituição verificada {string}", (nome) => {
  criarMinhaInstituicaoVerificada(nome).then((instituicao) => cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao"));
});

function publicarNaMinhaInstituicao(titulo) {
  cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) =>
    publicarMinhaVaga(instituicao, {
      title: titulo,
      description: "Vaga criada pelos testes automatizados.",
      employmentType: "CLT",
      location: "Presencial",
    })
  );
}

Given("que publiquei na minha instituição a vaga {string}", (titulo) => publicarNaMinhaInstituicao(titulo));

Given("que publiquei na minha instituição as vagas:", (tabela) => {
  tabela.hashes().forEach(({ título: titulo }) => publicarNaMinhaInstituicao(titulo));
});

Given("que outra pessoa se candidatou à minha vaga {string} com a mensagem {string}", (titulo, mensagem) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  recrutadoraSeCandidata(titulo, mensagem);
});

// ---------- Publicar pela tela de Vagas ----------
When("publico pela tela de Vagas a vaga:", (tabela) => {
  const dados = tabela.rowsHash();
  GerenciarVagasPage.abrirPublicacaoPeloMural();
  GerenciarVagasPage.preencher(dados);
  GerenciarVagasPage.salvar("POST").then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) => registrarVaga(response.body.job, instituicao.name));
    cy.wrap(request.body, SEM_LOG).as("vagaEnviada");
  });
});

When("tento publicar pela tela de Vagas a vaga:", (tabela) => {
  GerenciarVagasPage.abrirPublicacaoPeloMural();
  GerenciarVagasPage.preencher(tabela.rowsHash());
  GerenciarVagasPage.salvarSemEnviar();
});

When("tento publicar pela tela de Vagas a vaga {string}", (titulo) => {
  GerenciarVagasPage.abrirPublicacaoPeloMural();
  GerenciarVagasPage.preencher({ título: titulo, "tipo de contrato": "CLT" });
  GerenciarVagasPage.salvar("POST").its("response.statusCode").should("eq", 403);
});

Then("a janela da vaga deve fechar", () => {
  GerenciarVagasPage.validarJanelaFechada();
});

Then("a vaga deve ter sido enviada com:", (tabela) => {
  cy.get("@vagaEnviada").then((corpo) => {
    Object.entries(tabela.rowsHash()).forEach(([campo, valor]) => {
      expect(String(corpo[CAMPOS_ENVIADOS[campo]]), campo).to.eq(valor);
    });
  });
});

Then("devo ver o erro da vaga {string}", (texto) => {
  GerenciarVagasPage.validarErro(texto);
});

Then("nenhuma vaga deve ter sido enviada", () => {
  GerenciarVagasPage.validarNadaEnviado();
});

// ---------- Gerenciar vagas ----------
When("abro Gerenciar vagas", () => {
  VagasPage.abrirTela();
  GerenciarVagasPage.abrirGestao();
});

Then("devo ver na gestão a vaga {string} com {string}", (titulo, texto) => {
  GerenciarVagasPage.validarVaga(titulo, [texto]);
});

Then("a vaga {string} não deve aparecer na gestão", (titulo) => {
  GerenciarVagasPage.validarForaDaLista(titulo);
});

Then("a gestão deve mostrar {string}", (texto) => {
  GerenciarVagasPage.validarMensagem(texto);
});

When("filtro a gestão pelas vagas {string}", (filtro) => {
  GerenciarVagasPage.filtrar(filtro);
});

When(/^(?:fecho|reabro) a vaga "([^"]+)" na gestão$/, (titulo) => {
  GerenciarVagasPage.alternarStatus(titulo);
});

When("edito na gestão a vaga {string}:", (titulo, tabela) => {
  const dados = tabela.rowsHash();
  GerenciarVagasPage.editar(titulo);
  GerenciarVagasPage.preencher(dados);
  GerenciarVagasPage.salvar("PUT").its("response.statusCode").should("eq", 200);
  if (dados.título) cy.then(() => renomearVaga(titulo, dados.título));
});

When("excluo na gestão a vaga {string}", (titulo) => {
  GerenciarVagasPage.excluir(titulo, `Excluir a vaga "${titulo}"? Essa ação não pode ser desfeita.`);
});

// ---------- Candidatos ----------
When("abro os candidatos da vaga {string}", (titulo) => {
  GerenciarVagasPage.abrirCandidatos(titulo, vaga(titulo).id);
  cy.wrap(titulo, SEM_LOG).as("vagaAberta");
});

Then("devo ver essa pessoa entre os candidatos com a mensagem {string}", (mensagem) => {
  cy.get("@vagaAberta").then((titulo) =>
    cy.get("@pessoa").then(({ nome }) => GerenciarVagasPage.candidato(vaga(titulo).id, nome).should("contain.text", mensagem))
  );
});

When("mudo o status dessa pessoa para {string}", (rotulo) => {
  cy.get("@vagaAberta").then((titulo) =>
    cy.get("@pessoa").then(({ nome }) => {
      GerenciarVagasPage.mudarStatus(vaga(titulo).id, nome, rotulo);
      GerenciarVagasPage.validarStatusDoCandidato(vaga(titulo).id, nome, rotulo);
    })
  );
});

Then("essa pessoa deve ver a candidatura à vaga {string} como {string}", (titulo, rotulo) => {
  candidaturasDaRecrutadora().then((candidaturas) => {
    const dela = candidaturas.find((item) => item.job_title === titulo);
    expect(dela, "candidatura da pessoa").to.exist;
    expect(dela.status).to.eq(STATUS_CANDIDATURA[rotulo]);
  });
});
