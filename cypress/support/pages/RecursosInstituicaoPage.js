import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";

const { arquivos: a, avaliacoes: av, folhaDeOpcoes: fo, matriculas: m } = el;

// Sem armazenamento S3 no ambiente local: o envio para /uploads é simulado e devolve uma URL que já
// existe no site. O registro do arquivo na instituição (POST .../files) é real.
export function simularArmazenamento() {
  cy.intercept("POST", "**/api/web/uploads", {
    statusCode: 200,
    body: { url: `${Cypress.config("baseUrl")}/assets/img/icon-192.png` },
  }).as("enviarParaArmazenamento");
}

// Abas Arquivos e Avaliações da página, e a janela "Matrículas" das Configurações
class RecursosInstituicaoPage {
  // ---------- Arquivos ----------
  enviarArquivo(arquivo) {
    simularArmazenamento();
    cy.intercept({ method: "POST", pathname: /\/api\/web\/institutions\/\d+\/files$/ }).as("salvarArquivo");
    cy.get(a.campo).selectFile(`cypress/fixtures/${arquivo}`);
    cy.wait("@enviarParaArmazenamento");
    return cy.wait("@salvarArquivo");
  }

  arquivo(nome) {
    return cy.contains(a.item, nome);
  }

  validarArquivo(nome, autor) {
    this.arquivo(nome).find("p").first().should("have.text", nome);
    this.arquivo(nome).find("p").eq(1).should("have.text", autor);
    this.arquivo(nome).find("a").should("have.attr", "href").and("include", "/assets/img/icon-192.png");
  }

  removerArquivo(nome) {
    cy.intercept("DELETE", "**/api/web/institutions/*/files/*").as("removerArquivo");
    this.arquivo(nome).find(a.remover).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerArquivo");
  }

  validarSemArquivos() {
    cy.get(a.lista).should("have.text", "Nenhum arquivo disponível ainda.");
  }

  validarArquivosSomenteLeitura() {
    cy.get(a.caixaEnviar).should("not.be.visible");
    cy.get(a.lista).find(a.remover).should("not.exist");
  }

  // ---------- Avaliações ----------
  esperarAvaliacoes() {
    cy.get(av.resumo).should("be.visible");
  }

  marcarEstrelas(estrelas) {
    cy.get(av.estrela).eq(estrelas - 1).click();
    cy.get(av.estrelasMarcadas).should("have.length", estrelas);
  }

  avaliar(estrelas, comentario) {
    cy.intercept({ method: "POST", pathname: /\/api\/web\/reviews\/institution\/\d+$/ }).as("avaliar");
    cy.intercept({ method: "GET", pathname: /\/api\/web\/reviews\/institution\/\d+$/ }).as("recarregarAvaliacoes");
    this.marcarEstrelas(estrelas);
    cy.get(av.comentario).clear();
    if (comentario) cy.get(av.comentario).type(comentario);
    cy.get(av.enviar).click();
    return cy.wait("@avaliar").then((requisicao) => {
      cy.wait("@recarregarAvaliacoes");
      return cy.wrap(requisicao, { log: false });
    });
  }

  enviarSemNota() {
    cy.intercept({ method: "POST", pathname: /\/api\/web\/reviews\// }, cy.spy().as("envioDeAvaliacao"));
    cy.get(av.enviar).click();
  }

  validarNadaEnviadoDeAvaliacao() {
    cy.get("@envioDeAvaliacao").should("not.have.been.called");
  }

  validarResumo(media, total) {
    cy.get(av.resumo).find("span.text-3xl").should("have.text", media);
    cy.get(av.resumo).should("contain.text", `${total} avaliação(ões)`);
  }

  validarSemAvaliacoes() {
    this.validarResumo("0.0", 0);
    cy.get(av.secao).should("contain.text", "Ainda não há avaliações. Seja o primeiro a avaliar.");
    cy.get(av.item).should("not.exist");
  }

  avaliacao(nome) {
    return cy.contains(av.item, nome);
  }

  validarAvaliacao(nome, estrelas, comentario) {
    this.avaliacao(nome).find(av.estrelaCheia).should("have.length", estrelas);
    if (comentario) this.avaliacao(nome).find("p").should("have.text", comentario);
  }

  validarQuantidadeDeAvaliacoes(total) {
    cy.get(av.item).should("have.length", total);
  }

  validarFormulario(rotulo, estrelas, comentario) {
    cy.get(av.secao).find("p.text-xs.font-semibold").first().should("have.text", rotulo);
    cy.get(av.estrelasMarcadas).should("have.length", estrelas);
    cy.get(av.comentario).should("have.value", comentario);
  }

  removerMinhaAvaliacao() {
    cy.intercept("DELETE", "**/api/web/reviews/*").as("removerAvaliacao");
    cy.get(av.removerMinha).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerAvaliacao");
  }

  validarSemRemover() {
    cy.get(av.removerMinha).should("not.exist");
  }

  denunciar(nome, motivo) {
    cy.intercept("POST", "**/api/web/reviews/*/reports").as("denunciar");
    this.avaliacao(nome).find(av.denunciar).click();
    cy.contains(fo.opcao, motivo).click();
    return cy.wait("@denunciar");
  }

  validarSemDenunciar(nome) {
    this.avaliacao(nome).find(av.denunciar).should("not.exist");
  }

  // ---------- Matrículas ----------
  abrirMatriculas() {
    cy.intercept("GET", "**/api/web/institutions/*/registration-numbers").as("matriculas");
    cy.get(m.abrir).should("be.visible").click();
    cy.wait("@matriculas");
    cy.get(m.janela).should("be.visible");
  }

  validarSemMatriculas() {
    cy.get(m.secao).should("not.be.visible");
  }

  cadastrarMatriculas(numeros) {
    cy.intercept("POST", "**/api/web/institutions/*/registration-numbers").as("cadastrarMatriculas");
    cy.get(m.numeros).clear();
    cy.get(m.numeros).type(numeros.join("\n"));
    cy.get(m.adicionar).click();
    return cy.wait("@cadastrarMatriculas");
  }

  cadastrarNadaNasMatriculas() {
    cy.intercept("POST", "**/api/web/institutions/*/registration-numbers", cy.spy().as("envioDeMatriculas"));
    cy.get(m.numeros).clear();
    cy.get(m.numeros).type("   \n  ");
    cy.get(m.adicionar).click();
  }

  validarNadaEnviadoDeMatriculas() {
    cy.get("@envioDeMatriculas").should("not.have.been.called");
  }

  validarCampoDeMatriculas(valor) {
    cy.get(m.numeros).should("have.value", valor);
  }

  matricula(numero) {
    return cy.contains(`${m.item} > span`, new RegExp(`^${numero}$`)).parent();
  }

  // Na ordem da tela (número, situação)
  validarMatriculas(linhas) {
    cy.get(m.item).should("have.length", linhas.length);
    linhas.forEach(({ numero, situacao, vinculo }, indice) => {
      cy.get(m.item).eq(indice).find("> span").should("have.text", numero);
      cy.get(m.item).eq(indice).find(m.alternar).should("contain.text", situacao);
      if (vinculo) cy.get(m.item).eq(indice).find("p").first().should("have.text", vinculo);
    });
  }

  validarMatricula(numero, { situacao, vinculo, curso }) {
    if (situacao) this.matricula(numero).find(m.alternar).should("contain.text", situacao);
    if (vinculo) this.matricula(numero).find("p").first().should("have.text", vinculo);
    if (curso) this.matricula(numero).find("p").eq(1).should("have.text", curso);
  }

  alternarMatricula(numero) {
    cy.intercept("PUT", "**/api/web/institutions/*/registration-numbers/*").as("alternarMatricula");
    this.matricula(numero).find(m.alternar).click();
    return cy.wait("@alternarMatricula");
  }

  buscarMatricula(termo) {
    cy.get(m.busca).clear();
    if (termo) cy.get(m.busca).type(termo);
  }

  validarListaDeMatriculas(texto) {
    cy.get(m.lista).should("have.text", texto);
  }

  validarPagina(texto) {
    cy.get(m.paginacao).find("span").should("have.text", texto);
  }

  validarSemPaginacao() {
    cy.get(m.paginacao).should("be.empty");
  }

  proximaPagina() {
    cy.get(m.proxima).click();
  }
}

export default new RecursosInstituicaoPage();
