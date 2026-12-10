import { After, Before, Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";
import RecursosInstituicaoPage from "../pages/RecursosInstituicaoPage";
import el from "../elements/InstituicoesElements";
import { pessoaFaz } from "../api/PessoaApi";
import { RECRUTADORA, recrutadora, recrutadoraCriaInstituicao } from "../api/VagasApi";
import { EU, apagarMinhasAvaliacoes, avaliarComo } from "../api/InstituicoesApi";

// Abas Arquivos e Avaliações da página da instituição
const SEM_LOG = { log: false };
const ARQUIVO_HOSPEDADO = "/assets/img/icon-192.png";
const MOTIVOS_DE_DENUNCIA = {
  Spam: "spam",
  Desinformação: "misinformation",
  Assédio: "harassment",
  "Conteúdo inapropriado": "inappropriate",
};

// Instituições avaliadas pela conta de teste no cenário (as avaliações são apagadas no fim: B-13)
let avaliadas = [];
Before(() => {
  avaliadas = [];
});
After(() => {
  avaliadas.forEach((id) => apagarMinhasAvaliacoes(id));
});

function meuNome() {
  return cy.window(SEM_LOG).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")).name);
}

function instituicaoDaOutraPessoa() {
  return cy.get("@instituicaoDaOutraPessoa", SEM_LOG);
}

function prepararHospitalDaOutraPessoa(nome) {
  recrutadora().then((pessoa) => cy.wrap(pessoa, SEM_LOG).as("pessoa"));
  return recrutadoraCriaInstituicao(nome).then((instituicao) => cy.wrap(instituicao, SEM_LOG).as("instituicaoDaOutraPessoa"));
}

// ---------- Preparação ----------
Given("que outra pessoa administra o hospital {string}", (nome) => {
  prepararHospitalDaOutraPessoa(nome);
});

Given("que outra pessoa administra o hospital {string} com o arquivo {string}", (nome, arquivo) => {
  prepararHospitalDaOutraPessoa(nome).then(({ id }) =>
    pessoaFaz(RECRUTADORA, "POST", `/api/web/institutions/${id}/files`, {
      name: arquivo,
      fileUrl: `${Cypress.config("baseUrl")}${ARQUIVO_HOSPEDADO}`,
    })
  );
});

Given("que já avaliei o hospital com {int} estrela(s) e o comentário {string}", (nota, comentario) => {
  instituicaoDaOutraPessoa().then(({ id }) => {
    avaliadas.push(id);
    avaliarComo(EU, id, nota, comentario);
  });
});

Given("que a outra pessoa avaliou o hospital com {int} estrela(s) e o comentário {string}", (nota, comentario) => {
  instituicaoDaOutraPessoa().then(({ id }) => avaliarComo(RECRUTADORA, id, nota, comentario));
});

// ---------- Arquivos ----------
When("envio o arquivo {string} na página", (arquivo) => {
  RecursosInstituicaoPage.enviarArquivo(arquivo).then(({ request, response }) => {
    expect(response.statusCode).to.eq(201);
    expect(request.body.name, "nome do arquivo").to.eq(arquivo);
  });
});

Then("devo ver na página o arquivo {string} enviado por mim", (arquivo) => {
  meuNome().then((nome) => RecursosInstituicaoPage.validarArquivo(arquivo, nome));
});

Then("devo ver na página o arquivo {string} enviado pela outra pessoa", (arquivo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => RecursosInstituicaoPage.validarArquivo(arquivo, nome));
});

When("removo da página o arquivo {string}", (arquivo) => {
  RecursosInstituicaoPage.removerArquivo(arquivo).its("response.statusCode").should("eq", 200);
});

Then("a aba Arquivos deve estar vazia", () => {
  RecursosInstituicaoPage.validarSemArquivos();
});

Then("não devo poder enviar nem remover arquivos", () => {
  RecursosInstituicaoPage.validarArquivosSomenteLeitura();
});

// ---------- Avaliações ----------
When("avalio a instituição com {int} estrela(s) e o comentário {string}", (nota, comentario) => {
  RecursosInstituicaoPage.avaliar(nota, comentario).then(({ request, response }) => {
    avaliadas.push(Number(request.url.split("/").pop()));
    expect(response.statusCode).to.eq(201);
    expect(request.body).to.deep.equal({ rating: nota, comment: comentario });
  });
});

When("avalio a instituição com {int} estrela(s) sem comentário", (nota) => {
  RecursosInstituicaoPage.avaliar(nota).then(({ request, response }) => {
    avaliadas.push(Number(request.url.split("/").pop()));
    expect(response.statusCode).to.eq(201);
    expect(request.body).to.deep.equal({ rating: nota });
  });
});

When("tento enviar a avaliação sem escolher a nota", () => {
  RecursosInstituicaoPage.esperarAvaliacoes();
  RecursosInstituicaoPage.enviarSemNota();
});

Then("nenhuma avaliação deve ter sido enviada", () => {
  RecursosInstituicaoPage.validarNadaEnviadoDeAvaliacao();
});

Then("a instituição ainda não deve ter avaliações", () => {
  RecursosInstituicaoPage.validarSemAvaliacoes();
});

Then("a média da instituição deve ser {string} com {int} avaliação/avaliações", (media, total) => {
  RecursosInstituicaoPage.validarResumo(media, total);
  RecursosInstituicaoPage.validarQuantidadeDeAvaliacoes(total);
});

Then("devo ver a minha avaliação com {int} estrela(s) e o comentário {string}", (nota, comentario) => {
  meuNome().then((nome) => RecursosInstituicaoPage.validarAvaliacao(nome, nota, comentario));
});

Then("devo ver a avaliação da outra pessoa com {int} estrela(s) e o comentário {string}", (nota, comentario) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) => RecursosInstituicaoPage.validarAvaliacao(nome, nota, comentario));
});

Then("o formulário deve mostrar {string} com {int} estrela(s) e o comentário {string}", (rotulo, nota, comentario) => {
  RecursosInstituicaoPage.validarFormulario(rotulo, nota, comentario);
});

When("removo a minha avaliação", () => {
  RecursosInstituicaoPage.removerMinhaAvaliacao().its("response.statusCode").should("eq", 200);
});

Then("não devo ver a opção de remover avaliação", () => {
  RecursosInstituicaoPage.validarSemRemover();
});

When("denuncio a avaliação da outra pessoa como {string}", (motivo) => {
  cy.get("@pessoa", SEM_LOG).then(({ nome }) =>
    RecursosInstituicaoPage.denunciar(nome, motivo).then(({ request, response }) => {
      expect(response.statusCode).to.eq(201);
      expect(request.body.reason).to.eq(MOTIVOS_DE_DENUNCIA[motivo]);
    })
  );
});

Then("não devo poder denunciar a minha própria avaliação", () => {
  meuNome().then((nome) => RecursosInstituicaoPage.validarSemDenunciar(nome));
});

Then("não devo ver o formulário de avaliação", () => {
  cy.get(el.avaliacoes.resumo).should("be.visible");
  cy.get(el.avaliacoes.enviar).should("not.exist");
});
