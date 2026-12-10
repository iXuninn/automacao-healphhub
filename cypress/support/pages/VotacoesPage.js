import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const { atleticas: at, votacoes: v, janelaVotacao: jv, janelaChapa: jc } = el;
const CAMINHO_VOTACOES = /\/api\/web\/institutions\/\d+\/athletics\/\d+\/elections$/;

// Votações (eleições) de uma atlética: ficam na aba "Votações" da janela da atlética
class VotacoesPage {
  esperarListaDepoisDe(acao) {
    cy.intercept({ method: "GET", pathname: CAMINHO_VOTACOES }).as("listaDeVotacoes");
    acao();
    return cy.wait("@listaDeVotacoes");
  }

  // Com a aba "Atléticas" da página já aberta
  abrirVotacoesDaAtletica(nome) {
    cy.contains(at.cartao, nome).click();
    cy.get(at.janela).should("be.visible");
    this.esperarListaDepoisDe(() => cy.get(at.abaVotacoes).click());
    cy.get(at.conteudoVotacoes).should("be.visible");
  }

  votacao(titulo) {
    return cy.contains(v.item, titulo);
  }

  chapa(titulo, nome) {
    return this.votacao(titulo).contains(v.chapa, nome);
  }

  // ---------- Votação ----------
  abrirNovaVotacao() {
    cy.get(v.criar).click();
    cy.get(jv.janela).should("be.visible");
    cy.get(jv.titulo).should("have.text", "Criar votação");
  }

  abrirEdicaoDaVotacao(titulo) {
    this.votacao(titulo).find(v.editar).click();
    cy.get(jv.janela).should("be.visible");
    cy.get(jv.titulo).should("have.text", "Editar votação");
  }

  preencherVotacao({ titulo, descricao }) {
    cy.get(jv.campoTitulo).clear();
    if (titulo) cy.get(jv.campoTitulo).type(titulo);
    if (descricao !== undefined) {
      cy.get(jv.descricao).clear();
      if (descricao) cy.get(jv.descricao).type(descricao);
    }
  }

  // metodo: POST (nova) ou PUT (edição)
  salvarVotacao(metodo) {
    cy.intercept({ method: metodo, pathname: /\/api\/web\/institutions\/\d+\/athletics\/\d+\/elections(\/\d+)?$/ }).as(
      "salvarVotacao"
    );
    cy.get(jv.salvar).click();
    return cy.wait("@salvarVotacao");
  }

  salvarVotacaoSemEnviar() {
    cy.intercept({ method: /POST|PUT/, pathname: /\/elections/ }, cy.spy().as("envioDeVotacao"));
    cy.get(jv.salvar).click();
  }

  validarErroDaVotacao(texto) {
    cy.get(jv.erro).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviadoDeVotacao() {
    cy.get("@envioDeVotacao").should("not.have.been.called");
  }

  validarVotacao(titulo, status, textos = []) {
    this.votacao(titulo).should("be.visible");
    if (status) this.votacao(titulo).find("span.rounded-full").first().should("have.text", status);
    textos.forEach((texto) => this.votacao(titulo).should("contain.text", texto));
  }

  validarVotacaoAusente(titulo) {
    cy.get(v.lista).should("not.contain.text", titulo);
  }

  validarSemVotacoes() {
    cy.get(v.lista).should("have.text", "Nenhuma votação cadastrada ainda para esta atlética.");
  }

  // novo: "aberta" ou "encerrada"
  mudarStatus(titulo, novo) {
    cy.intercept({ method: "PUT", pathname: /\/elections\/\d+$/ }).as("mudarStatus");
    this.votacao(titulo).find(novo === "aberta" ? v.abrir : v.encerrar).click();
    AppPage.confirmarDialogo();
    return cy.wait("@mudarStatus");
  }

  excluirVotacao(titulo) {
    cy.intercept({ method: "DELETE", pathname: /\/elections\/\d+$/ }).as("excluirVotacao");
    this.votacao(titulo).find(v.excluir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirVotacao");
  }

  // ---------- Chapas ----------
  abrirNovaChapa(titulo) {
    this.votacao(titulo).find(v.adicionarChapa).click();
    cy.get(jc.janela).should("be.visible");
    cy.get(jc.titulo).should("have.text", "Adicionar chapa");
  }

  preencherChapa({ numero, nome, descricao }) {
    if (numero) cy.get(jc.numero).type(numero);
    if (nome) cy.get(jc.nome).type(nome);
    if (descricao) cy.get(jc.descricao).type(descricao);
  }

  adicionarCandidato({ nome = "", cargo = "" }) {
    if (nome) cy.get(jc.nomeCandidato).type(nome);
    if (cargo) cy.get(jc.cargoCandidato).type(cargo);
    cy.get(jc.adicionarCandidato).click();
  }

  vincularCandidato(nome, cargo) {
    cy.get(jc.buscaCandidato).type(nome);
    cy.contains(jc.resultadoCandidato, nome).click();
    cy.get(jc.candidatoEscolhido).should("contain.text", nome);
    this.adicionarCandidato({ cargo });
  }

  validarCandidatoPendente(texto) {
    cy.get(jc.candidatos).should("contain.text", texto);
  }

  validarErroDaChapa(texto) {
    cy.get(jc.erro).should("be.visible").and("have.text", texto);
  }

  salvarChapa() {
    cy.intercept({ method: "POST", pathname: /\/elections\/\d+\/chapas$/ }).as("salvarChapa");
    cy.get(jc.salvar).click();
    return cy.wait("@salvarChapa");
  }

  salvarChapaSemEnviar() {
    cy.intercept({ method: /POST|PUT/, pathname: /\/chapas/ }, cy.spy().as("envioDeChapa"));
    cy.get(jc.salvar).click();
  }

  validarNadaEnviadoDeChapa() {
    cy.get("@envioDeChapa").should("not.have.been.called");
  }

  validarChapa(titulo, nome, textos = []) {
    this.chapa(titulo, nome).should("be.visible");
    textos.forEach((texto) => this.chapa(titulo, nome).should("contain.text", texto));
  }

  validarCandidatoVinculado(titulo, nomeChapa, nomePessoa) {
    this.chapa(titulo, nomeChapa).contains("li", nomePessoa).find(".fa-circle-check").should("exist");
  }

  excluirChapa(titulo, nome) {
    cy.intercept({ method: "DELETE", pathname: /\/chapas\/\d+$/ }).as("excluirChapa");
    this.chapa(titulo, nome).find(v.excluirChapa).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirChapa");
  }

  validarSemChapas(titulo) {
    this.votacao(titulo).should("contain.text", "Nenhuma chapa cadastrada ainda.");
  }

  // ---------- Permissões ----------
  validarSemBotaoDeVotar(titulo) {
    this.votacao(titulo).find(v.votar).should("not.exist");
  }

  validarSemResultadoParcial(titulo) {
    this.votacao(titulo).should("not.contain.text", "voto(s)");
  }

  validarVotacaoSemEdicao(titulo) {
    this.votacao(titulo).find(v.editar).should("not.exist");
    this.votacao(titulo).find(v.adicionarChapa).should("not.exist");
    this.votacao(titulo).find(v.editarChapa).should("not.exist");
    this.votacao(titulo).find(v.excluirChapa).should("not.exist");
    this.votacao(titulo).find(v.abrir).should("not.exist");
    this.votacao(titulo).find(v.encerrar).should("not.exist");
  }

  validarVisitanteSemGestao(titulo) {
    cy.get(v.caixaCriar).should("not.be.visible");
    this.validarVotacaoSemEdicao(titulo);
    this.votacao(titulo).find(v.excluir).should("not.exist");
  }
}

export default new VotacoesPage();
