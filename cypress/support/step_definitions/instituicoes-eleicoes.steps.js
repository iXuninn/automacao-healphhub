import { Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import VotacoesPage from "../pages/VotacoesPage";
import {
  RECRUTADORA,
  criarMinhaInstituicao,
  criarMinhaInstituicaoVerificada,
  recrutadora,
  recrutadoraCriaInstituicao,
} from "../api/VagasApi";
import {
  EU,
  criarAtleticaComo,
  criarChapaComo,
  criarVotacaoComo,
  mudarStatusDaVotacaoComo,
  recrutadoraSeVinculaA,
  recrutadoraVota,
} from "../api/InstituicoesApi";

// Votações da atlética. Quem cria pela API guarda aqui os ids (votação e chapas pelo nome)
const SEM_LOG = { log: false };
const ENSINO = "Ensino superior";
const estado = { quem: EU, instituicao: null, atletica: null, votacoes: {}, chapas: {} };

Before(() => {
  Object.assign(estado, { quem: EU, instituicao: null, atletica: null, votacoes: {}, chapas: {} });
});

function prepararAtletica(quem, instituicao, nomeAtletica) {
  estado.quem = quem;
  estado.instituicao = instituicao;
  return criarAtleticaComo(quem, instituicao.id, nomeAtletica).then((atletica) => {
    estado.atletica = atletica.id;
  });
}

function criarVotacao(titulo, chapas = [], status) {
  const { quem, instituicao, atletica } = estado;
  return criarVotacaoComo(quem, instituicao.id, atletica, titulo).then((votacao) => {
    estado.votacoes[titulo] = votacao.id;
    chapas.forEach((nome) =>
      criarChapaComo(quem, instituicao.id, atletica, votacao.id, { nome }).then((chapa) => {
        estado.chapas[nome] = chapa.id;
      })
    );
    if (status) mudarStatusDaVotacaoComo(quem, instituicao.id, atletica, votacao.id, status);
  });
}

// ---------- Preparação ----------
Given("que administro a instituição de ensino {string} com a atlética {string}", (nome, atletica) => {
  criarMinhaInstituicao(nome, { setor: ENSINO }).then((instituicao) => {
    cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao");
    prepararAtletica(EU, instituicao, atletica);
  });
});

Given("que administro a instituição de ensino verificada {string} com a atlética {string}", (nome, atletica) => {
  criarMinhaInstituicaoVerificada(nome, { setor: ENSINO }).then((instituicao) => {
    cy.wrap(instituicao, SEM_LOG).as("minhaInstituicao");
    prepararAtletica(EU, instituicao, atletica);
  });
});

Given("que outra pessoa administra a instituição de ensino verificada {string} com a atlética {string}", (nome, atletica) => {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  recrutadoraCriaInstituicao(nome, { setor: ENSINO, verificada: true }).then((instituicao) =>
    prepararAtletica(RECRUTADORA, instituicao, atletica)
  );
});

Given("que a atlética tem a votação {string}", (titulo) => {
  criarVotacao(titulo);
});

Given("que a atlética tem a votação {string} com as chapas {string} e {string}", (titulo, primeira, segunda) => {
  criarVotacao(titulo, [primeira, segunda]);
});

Given("que a atlética da outra pessoa tem a votação aberta {string} com a chapa {string}", (titulo, chapa) => {
  criarVotacao(titulo, [chapa], "aberta");
});

Given("que a atlética da outra pessoa tem a votação {string} em rascunho", (titulo) => {
  criarVotacao(titulo);
});

Given("que a votação {string} está aberta", (titulo) => {
  mudarStatusDaVotacaoComo(estado.quem, estado.instituicao.id, estado.atletica, estado.votacoes[titulo], "aberta");
});

Given("que a outra pessoa, vinculada à instituição, votou na {string}", (chapa) => {
  const votacao = Object.values(estado.votacoes)[0];
  recrutadoraSeVinculaA(estado.instituicao);
  recrutadoraVota(estado.instituicao.id, estado.atletica, votacao, estado.chapas[chapa]);
});

// ---------- Abrir ----------
When("abro as votações da atlética {string}", (nome) => {
  VotacoesPage.abrirVotacoesDaAtletica(nome);
});

// ---------- Votação ----------
When("tento criar a votação {string}", (titulo) => {
  VotacoesPage.abrirNovaVotacao();
  VotacoesPage.preencherVotacao({ titulo });
  VotacoesPage.salvarVotacao("POST").its("response.statusCode").should("eq", 403);
});

When("crio a votação {string} com a descrição {string}", (titulo, descricao) => {
  VotacoesPage.abrirNovaVotacao();
  VotacoesPage.preencherVotacao({ titulo, descricao });
  VotacoesPage.esperarListaDepoisDe(() =>
    VotacoesPage.salvarVotacao("POST").its("response.statusCode").should("eq", 201)
  );
});

When("tento criar uma votação sem título", () => {
  VotacoesPage.abrirNovaVotacao();
  VotacoesPage.preencherVotacao({ titulo: "" });
  VotacoesPage.salvarVotacaoSemEnviar();
});

Then("devo ver o erro da votação {string}", (texto) => {
  VotacoesPage.validarErroDaVotacao(texto);
});

Then("nenhuma votação deve ter sido enviada", () => {
  VotacoesPage.validarNadaEnviadoDeVotacao();
});

When("mudo o título da votação {string} para {string}", (titulo, novo) => {
  VotacoesPage.abrirEdicaoDaVotacao(titulo);
  VotacoesPage.preencherVotacao({ titulo: novo });
  VotacoesPage.salvarVotacao("PUT").its("response.statusCode").should("eq", 200);
});

Then("devo ver a votação {string} em {string}", (titulo, status) => {
  VotacoesPage.validarVotacao(titulo, status);
});

// Textos separados por " | "
Then("a votação {string} deve mostrar {string}", (titulo, textos) => {
  VotacoesPage.validarVotacao(titulo, null, textos.split(" | "));
});

Then("não devo ver a votação {string}", (titulo) => {
  VotacoesPage.validarVotacaoAusente(titulo);
});

Then("devo ver que não há votações", () => {
  VotacoesPage.validarSemVotacoes();
});

When("excluo a votação {string}", (titulo) => {
  VotacoesPage.excluirVotacao(titulo).its("response.statusCode").should("eq", 200);
});

When("abro a votação {string} para os eleitores", (titulo) => {
  VotacoesPage.mudarStatus(titulo, "aberta").its("response.statusCode").should("eq", 200);
});

When("encerro a votação {string}", (titulo) => {
  VotacoesPage.mudarStatus(titulo, "encerrada").its("response.statusCode").should("eq", 200);
});

Then("a votação {string} deve ter o botão de encerrar", (titulo) => {
  VotacoesPage.votacao(titulo).find('[data-cy="handle-change-election-status-encerrada"]').should("be.visible");
  VotacoesPage.votacao(titulo).find('[data-cy="handle-change-election-status-aberta"]').should("not.exist");
});

Then("a votação {string} não deve ter mais opções de edição", (titulo) => {
  VotacoesPage.validarVotacaoSemEdicao(titulo);
});

// ---------- Chapas ----------
When(
  "começo a chapa {string} de número {string} na votação {string} com a descrição {string}",
  (nome, numero, titulo, descricao) => {
    VotacoesPage.abrirNovaChapa(titulo);
    VotacoesPage.preencherChapa({ nome, numero, descricao });
  }
);

When("adiciono à chapa o candidato {string} para {string}", (nome, cargo) => {
  VotacoesPage.adicionarCandidato({ nome, cargo });
  if (nome) VotacoesPage.validarCandidatoPendente(`${nome} — ${cargo}`);
});

When("vinculo à chapa o perfil da outra pessoa para {string}", (cargo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => {
    VotacoesPage.vincularCandidato(nome, cargo);
    VotacoesPage.validarCandidatoPendente(`${nome} — ${cargo}`);
  });
});

When("salvo a chapa", () => {
  VotacoesPage.esperarListaDepoisDe(() => VotacoesPage.salvarChapa().its("response.statusCode").should("eq", 201));
});

When("tento salvar a chapa", () => {
  VotacoesPage.salvarChapaSemEnviar();
});

Then("devo ver o erro da chapa {string}", (texto) => {
  VotacoesPage.validarErroDaChapa(texto);
});

Then("nenhuma chapa deve ter sido enviada", () => {
  VotacoesPage.validarNadaEnviadoDeChapa();
});

Then("devo ver na votação {string} a chapa {string} com {string}", (titulo, chapa, textos) => {
  VotacoesPage.validarChapa(titulo, chapa, textos.split(" | ").filter(Boolean));
});

Then("devo ver a outra pessoa como candidata com o perfil vinculado na chapa {string}", (chapa) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) =>
    VotacoesPage.validarCandidatoVinculado(Object.keys(estado.votacoes)[0], chapa, nome)
  );
});

Then("a votação {string} deve estar sem chapas", (titulo) => {
  VotacoesPage.validarSemChapas(titulo);
});

When("removo a chapa {string} da votação {string}", (chapa, titulo) => {
  VotacoesPage.excluirChapa(titulo, chapa).its("response.statusCode").should("eq", 200);
});

Then("a votação {string} não deve ter a chapa {string}", (titulo, chapa) => {
  VotacoesPage.votacao(titulo).should("not.contain.text", chapa);
});

// ---------- Permissões ----------
Then("não devo ver o botão de votar na votação {string}", (titulo) => {
  VotacoesPage.validarSemBotaoDeVotar(titulo);
});

Then("a votação {string} não deve mostrar o resultado parcial", (titulo) => {
  VotacoesPage.validarSemResultadoParcial(titulo);
});

Then("não devo ver as opções de gerenciar a votação {string}", (titulo) => {
  VotacoesPage.validarVisitanteSemGestao(titulo);
});
