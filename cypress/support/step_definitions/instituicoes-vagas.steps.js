import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import GerenciarVagasPage from "../pages/GerenciarVagasPage";
import PaginaInstituicaoPage from "../pages/PaginaInstituicaoPage";
import { idDaContaDeTeste } from "../api/PessoaApi";
import {
  entrarNaEquipeDaRecrutadora,
  recrutadora,
  recrutadoraCriaHospitalVerificado,
  recrutadoraPublicaVaga,
  registrarVaga,
  renomearVaga,
  vaga,
} from "../api/VagasApi";

// Aba Vagas da página da instituição (a janela da vaga é a mesma da tela de Vagas)
const SEM_LOG = { log: false };

// ---------- Preparação ----------
Given(
  "que entrei como {string} na equipe do hospital verificado {string} de outra pessoa, que publicou a vaga {string}",
  (papel, nome, titulo) => {
    recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
    recrutadoraCriaHospitalVerificado(nome).then((instituicao) => {
      recrutadoraPublicaVaga(instituicao, {
        title: titulo,
        description: "Vaga criada pelos testes automatizados.",
        employmentType: "CLT",
        location: "Presencial",
      });
      idDaContaDeTeste().then((idDaConta) => entrarNaEquipeDaRecrutadora(instituicao, papel, idDaConta));
    });
  }
);

// ---------- Publicar e gerenciar ----------
Then("devo ver na aba Vagas o aviso {string}", (texto) => {
  PaginaInstituicaoPage.validarAvisoDeVagasSemVerificacao(texto);
});

Then("a aba Vagas deve mostrar que não há vagas", () => {
  PaginaInstituicaoPage.validarSemVagas();
});

When("publico pela página a vaga:", (tabela) => {
  PaginaInstituicaoPage.abrirPublicacaoDeVaga();
  GerenciarVagasPage.validarJanela("Publicar vaga");
  GerenciarVagasPage.preencher(tabela.rowsHash());
  GerenciarVagasPage.salvar("POST").then(({ response }) => {
    expect(response.statusCode).to.eq(201);
    cy.get("@minhaInstituicao", SEM_LOG).then((instituicao) => registrarVaga(response.body.job, instituicao.name));
  });
});

When("tento publicar pela página a vaga sem título", () => {
  PaginaInstituicaoPage.abrirPublicacaoDeVaga();
  GerenciarVagasPage.validarJanela("Publicar vaga");
  GerenciarVagasPage.preencher({ "tipo de contrato": "CLT" });
  GerenciarVagasPage.salvarSemEnviar();
});

When("edito pela página a vaga {string}:", (titulo, tabela) => {
  const dados = tabela.rowsHash();
  PaginaInstituicaoPage.abrirEdicaoDaVaga(titulo);
  GerenciarVagasPage.validarJanela("Editar vaga");
  GerenciarVagasPage.preencher(dados);
  GerenciarVagasPage.salvar("PUT").its("response.statusCode").should("eq", 200);
  if (dados.título) cy.then(() => renomearVaga(titulo, dados.título));
});

// Textos separados por " | "
Then("devo ver na página a vaga {string} {string} com {string}", (titulo, status, textos) => {
  PaginaInstituicaoPage.validarVaga(titulo, status, textos.split(" | ").filter(Boolean));
});

When(/^(?:fecho|reabro) pela página a vaga "([^"]+)"$/, (titulo) => {
  PaginaInstituicaoPage.alternarStatusDaVaga(titulo).its("response.statusCode").should("eq", 200);
});

When("excluo pela página a vaga {string}", (titulo) => {
  PaginaInstituicaoPage.excluirVaga(titulo).its("response.statusCode").should("eq", 200);
});

// ---------- Candidatos ----------
Then("a vaga {string} deve mostrar {string} na página", (titulo, texto) => {
  PaginaInstituicaoPage.validarBotaoDeCandidatos(titulo, texto);
});

When("abro pela página os candidatos da vaga {string}", (titulo) => {
  PaginaInstituicaoPage.abrirCandidatos(titulo).its("response.statusCode").should("be.oneOf", [200, 304]);
  cy.then(() => cy.wrap(vaga(titulo).id, SEM_LOG).as("vagaAberta"));
});

Then("a lista de candidatos da vaga {string} deve mostrar {string}", (titulo, texto) => {
  PaginaInstituicaoPage.validarPainelDeCandidatos(vaga(titulo).id, texto);
});

Then(
  "devo ver a outra pessoa entre os candidatos com a mensagem {string} e o status {string}",
  (mensagem, status) => {
    cy.get("@pessoa", SEM_LOG).then(({ nome }) =>
      cy.get("@vagaAberta", SEM_LOG).then((idVaga) => {
        PaginaInstituicaoPage.candidato(idVaga, nome).should("contain.text", mensagem);
        PaginaInstituicaoPage.candidato(idVaga, nome).find("select option:selected").should("have.text", status);
      })
    );
  }
);

When("mudo pela página o status da outra pessoa para {string}", (rotulo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) =>
    cy.get("@vagaAberta", SEM_LOG).then((idVaga) => {
      PaginaInstituicaoPage.mudarStatusDoCandidato(idVaga, nome, rotulo).its("response.statusCode").should("eq", 200);
      PaginaInstituicaoPage.candidato(idVaga, nome).find("select option:selected").should("have.text", rotulo);
    })
  );
});

// ---------- Candidatar-se ----------
When("me candidato pela página à vaga {string} com a mensagem {string}", (titulo, mensagem) => {
  PaginaInstituicaoPage.candidatarComMensagem(titulo, mensagem);
  PaginaInstituicaoPage.esperarCandidatura().its("response.statusCode").should("be.oneOf", [200, 201]);
});

When("desisto de me candidatar pela página à vaga {string}", (titulo) => {
  PaginaInstituicaoPage.candidatarComMensagem(titulo, null);
});

Then("a vaga {string} deve mostrar na página a candidatura enviada como {string}", (titulo, status) => {
  PaginaInstituicaoPage.validarCandidaturaEnviada(titulo, status);
});

Then("nenhuma candidatura deve ter sido enviada pela página", () => {
  PaginaInstituicaoPage.validarCandidaturaNaoEnviada();
});

// ---------- Papéis ----------
Then("devo poder gerenciar na página a vaga {string}", (titulo) => {
  PaginaInstituicaoPage.validarGestaoDeVagas(titulo);
});

Then("não devo poder gerenciar na página a vaga {string}", (titulo) => {
  PaginaInstituicaoPage.validarSemGestaoDeVagas(titulo);
});
