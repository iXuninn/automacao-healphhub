import { Before, After, AfterAll, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import VagasPage from "../pages/VagasPage";
import { idDaContaDeTeste } from "../api/PessoaApi";
import {
  STATUS_CANDIDATURA,
  esquecerVagas,
  excluirRecrutadora,
  limparVagas,
  meCandidatar,
  recrutadoraCriaHospitalVerificado,
  recrutadoraMudaStatusDaCandidatura,
  recrutadoraMudaVaga,
  recrutadoraPublicaVaga,
  recrutadoraVeCandidaturas,
  vaga,
  vagasDoCenario,
} from "../api/VagasApi";

// Toda instituição dos testes começa com "[Automação]". No fim do cenário, a "recrutadora" (conta
// descartável) apaga pelo site as instituições de teste (minhas e dela), levando junto vagas e
// candidaturas. No fim da feature, a recrutadora apaga a própria conta. Ver cypress/support/api/VagasApi.js.
// A limpeza também roda no Before (não usa a sessão do navegador): se um cenário falha, o After dele
// não roda, e as sobras não podem atrapalhar o cenário seguinte.
Before({ tags: "@vagas" }, () => {
  esquecerVagas();
  limparVagas();
});

After({ tags: "@vagas" }, () => {
  limparVagas();
});

// A recrutadora (uma só por feature) apaga a conta no fim. Nas outras features não há recrutadora.
AfterAll(() => {
  excluirRecrutadora();
});

// Vaga padrão: CLT presencial, sem remuneração (aparece "A combinar")
function dadosDaVaga({ título: titulo, tipo = "CLT", modalidade = "Presencial", profissão: profissao }) {
  return {
    title: titulo,
    description: "Vaga criada pelos testes automatizados.",
    employmentType: tipo,
    location: modalidade,
    ...(profissao ? { targetProfession: profissao } : {}),
  };
}

// ---------- Vagas prontas (pela API) ----------
Given("que o hospital {string} publicou as vagas:", (hospital, tabela) => {
  recrutadoraCriaHospitalVerificado(hospital).then((instituicao) =>
    tabela.hashes().forEach((linha) => recrutadoraPublicaVaga(instituicao, dadosDaVaga(linha)))
  );
});

Given("que o hospital {string} publicou a vaga {string}", (hospital, titulo) => {
  recrutadoraCriaHospitalVerificado(hospital).then((instituicao) =>
    recrutadoraPublicaVaga(instituicao, dadosDaVaga({ título: titulo }))
  );
});

Given("que me candidatei à vaga {string} com a mensagem {string}", (titulo, mensagem) => {
  meCandidatar(titulo, mensagem);
});

Given("que o hospital marcou minha candidatura à vaga {string} como {string}", (titulo, status) => {
  idDaContaDeTeste().then((meuId) => recrutadoraMudaStatusDaCandidatura(titulo, meuId, STATUS_CANDIDATURA[status]));
});

// Com a tela já aberta (o mural não se atualiza sozinho) ou antes de abrir
Given(/^(?:que )?o hospital (?:fechou|fecha) a vaga "([^"]+)"$/, (titulo) => {
  recrutadoraMudaVaga(titulo, { status: "fechada" });
});

// ---------- Mural ----------
When("abro a tela de Vagas", () => {
  VagasPage.abrirTela();
});

Then("devo ver a vaga {string} do hospital {string} com {string}", (titulo, hospital, detalhe) => {
  VagasPage.validarCartao(vaga(titulo).id, [hospital, titulo, detalhe]);
});

Then("a vaga {string} deve mostrar {string}", (titulo, texto) => {
  VagasPage.validarCartao(vaga(titulo).id, [texto]);
});

When("filtro as vagas pela categoria {string}", (categoria) => {
  VagasPage.filtrarCategoria(categoria);
});

When("filtro as vagas pela profissão {string}", (profissao) => {
  VagasPage.filtrarProfissao(profissao);
});

When("busco vagas por {string}", (texto) => {
  VagasPage.buscar(texto);
});

// Lista separada por " | " (dá para usar nos Exemplos de um Esquema do Cenário)
Then("devo ver só as vagas {string}", (lista) => {
  VagasPage.validarVisiveis(vagasDoCenario(), lista.split(" | "));
});

// ---------- Candidatura ----------
function abrirCandidatura(titulo) {
  const { id, nomeInstituicao } = vaga(titulo);
  VagasPage.abrirCandidatura(id, `${titulo} - ${nomeInstituicao}`);
}

When("me candidato à vaga {string} com a mensagem {string}", (titulo, mensagem) => {
  abrirCandidatura(titulo);
  VagasPage.enviarCandidatura(mensagem).its("response.statusCode").should("eq", 201);
});

When("me candidato à vaga {string} anexando o currículo {string}", (titulo, arquivo) => {
  abrirCandidatura(titulo);
  VagasPage.anexarCurriculo(arquivo);
  VagasPage.enviarCandidatura("Segue meu currículo.").then(({ request }) =>
    cy.wrap(request.body, { log: false }).as("candidaturaEnviada")
  );
});

Then("a candidatura enviada deve levar o currículo {string}", (arquivo) => {
  cy.get("@candidaturaEnviada").then((corpo) => {
    const texto = typeof corpo === "string" ? corpo : JSON.stringify(corpo);
    expect(texto, "candidatura enviada ao site").to.include(arquivo);
  });
});

When("tento me candidatar à vaga {string}", (titulo) => {
  abrirCandidatura(titulo);
  VagasPage.enviarCandidatura();
});

Then("devo ver a confirmação da candidatura", () => {
  VagasPage.validarSucessoCandidatura();
});

When("fecho a confirmação da candidatura", () => {
  VagasPage.fecharSucessoCandidatura();
});

Then("a vaga {string} deve mostrar que já me candidatei", (titulo) => {
  VagasPage.validarJaCandidatado(vaga(titulo).id);
});

Then("devo ver o erro da candidatura {string}", (texto) => {
  VagasPage.validarErroCandidatura(texto);
});

Then("o hospital deve receber minha candidatura à vaga {string} com a mensagem {string}", (titulo, mensagem) => {
  idDaContaDeTeste().then((meuId) =>
    recrutadoraVeCandidaturas(titulo).then((candidaturas) => {
      const minha = candidaturas.find((item) => item.applicant_user_id === meuId);
      expect(minha, "minha candidatura").to.exist;
      expect(minha.message).to.eq(mensagem);
      expect(minha.status).to.eq("pendente");
    })
  );
});

// ---------- Minhas candidaturas ----------
When("abro minhas candidaturas na tela de Vagas", () => {
  VagasPage.abrirTela();
  VagasPage.abrirMinhasCandidaturas();
});

Then("devo ver minha candidatura à vaga {string} com o status {string}", (titulo, status) => {
  VagasPage.validarCandidatura(titulo, [vaga(titulo).nomeInstituicao, status]);
});

Then("minha candidatura à vaga {string} deve mostrar {string}", (titulo, texto) => {
  VagasPage.validarCandidatura(titulo, [texto]);
});

When("retiro minha candidatura à vaga {string}", (titulo) => {
  VagasPage.retirarCandidatura(titulo);
});

Then("não devo ter nenhuma candidatura", () => {
  VagasPage.validarSemCandidaturas();
});

Then("não devo poder retirar a candidatura à vaga {string}", (titulo) => {
  VagasPage.validarSemRetirar(titulo);
});

// ---------- Cabeçalho (publicar vagas) ----------
Then("devo ver o convite {string}", (texto) => {
  VagasPage.validarConvite(texto);
});

Then("não devo ver o convite para publicar vagas", () => {
  VagasPage.validarSemConvite();
});

Then(/^(não )?devo ver o botão "(Publicar vaga|Gerenciar vagas)"$/, (nao, nome) => {
  VagasPage.validarBotao(nome, !nao);
});
