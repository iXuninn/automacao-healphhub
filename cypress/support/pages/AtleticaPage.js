import el from "../elements/InstituicoesElements";
import AppPage from "./AppPage";
import { simularArmazenamento } from "./RecursosInstituicaoPage";

const { atleticas: at, janelaAtletica: ja } = el;

const ROTA_ATLETICAS = /\/api\/web\/institutions\/\d+\/athletics(\/\d+)?$/;

// Aba Atléticas da página (cartões, criar/editar/excluir) e a janela da atlética
// (Feed, Organograma, Arquivos, Fotos). O organograma usa PaginaInstituicaoPage.usarOrganogramaDaAtletica()
class AtleticaPage {
  // ---------- Aba Atléticas ----------
  cartao(nome) {
    return cy.contains(at.cartao, nome);
  }

  validarSemAtleticas() {
    cy.get(at.lista).should("have.text", "Nenhuma atlética cadastrada ainda.");
  }

  abrirNovaAtletica() {
    cy.get(at.criar).click();
    cy.get(ja.janela).should("be.visible");
    cy.get(ja.titulo).should("have.text", "Criar atlética");
  }

  abrirEdicao(nome) {
    this.cartao(nome).find(at.editar).click();
    cy.get(ja.janela).should("be.visible");
    cy.get(ja.titulo).should("have.text", "Editar atlética");
    cy.get(ja.nome).should("have.value", nome);
  }

  preencher({ nome, modalidade, descricao }) {
    if (nome !== undefined) {
      cy.get(ja.nome).clear();
      if (nome) cy.get(ja.nome).type(nome);
    }
    if (modalidade) cy.get(ja.modalidade).select(modalidade);
    if (descricao !== undefined) {
      cy.get(ja.descricao).clear();
      if (descricao) cy.get(ja.descricao).type(descricao);
    }
  }

  adicionarGestor(nome) {
    cy.get(ja.buscaGestor).type(nome);
    cy.contains(ja.resultadoGestor, nome).click();
    cy.get(ja.gestores).should("contain.text", nome);
  }

  // Devolve a requisição de salvar a atlética (o gestor vai numa requisição separada, @gestor)
  salvar(metodo) {
    cy.intercept({ method: metodo, pathname: ROTA_ATLETICAS }).as("salvarAtletica");
    cy.intercept("POST", "**/api/web/institutions/*/athletics/*/managers").as("gestor");
    cy.get(ja.salvar).click();
    return cy.wait("@salvarAtletica");
  }

  salvarSemEnviar() {
    cy.intercept({ method: /POST|PUT/, pathname: ROTA_ATLETICAS }, cy.spy().as("envioDeAtletica"));
    cy.get(ja.salvar).click();
  }

  validarErro(texto) {
    cy.get(ja.erro).should("be.visible").and("have.text", texto);
  }

  validarNadaEnviado() {
    cy.get("@envioDeAtletica").should("not.have.been.called");
  }

  validarCartao(nome, textos = []) {
    this.cartao(nome).find(at.nome).should("have.text", nome);
    textos.forEach((texto) => this.cartao(nome).should("contain.text", texto));
  }

  validarAusente(nome) {
    cy.get(at.lista).should("not.contain.text", nome);
  }

  excluir(nome) {
    cy.intercept({ method: "DELETE", pathname: ROTA_ATLETICAS }).as("excluirAtletica");
    this.cartao(nome).find(at.excluir).click();
    AppPage.confirmarDialogo();
    return cy.wait("@excluirAtletica");
  }

  validarPermissoesNoCartao(nome, { editar, excluir }) {
    this.cartao(nome).find(at.editar).should(editar ? "exist" : "not.exist");
    this.cartao(nome).find(at.excluir).should(excluir ? "exist" : "not.exist");
    cy.get(at.caixaCriar).should("not.be.visible");
  }

  // ---------- Janela da atlética ----------
  abrirPagina(nome) {
    cy.intercept("GET", "**/api/web/feed?athleticsId=*").as("feedDaAtletica");
    this.cartao(nome).find(at.nome).click();
    cy.wait("@feedDaAtletica");
    cy.get(at.janela).should("be.visible");
    cy.get(at.nomeNaJanela).should("have.text", nome);
  }

  validarCabecalho({ modalidade, gestores }) {
    if (modalidade) cy.get(at.modalidadeNaJanela).should("have.text", modalidade);
    if (gestores) cy.get(at.gestoresNaJanela).should("have.text", `Gestor: ${gestores}`);
  }

  abrirAba(aba) {
    cy.get(at.aba(aba)).click();
    cy.get(at.conteudoAba(aba)).should("be.visible");
  }

  // Feed
  publicar(texto) {
    cy.intercept("POST", "**/api/web/feed").as("publicarNaAtletica");
    cy.get(at.textoPublicacao).type(texto);
    cy.get(at.publicar).click();
    return cy.wait("@publicarNaAtletica");
  }

  validarPublicacao(texto) {
    cy.get(at.publicacoes).should("contain.text", texto);
    cy.get(at.textoPublicacao).should("have.value", "");
  }

  // Arquivos
  enviarArquivo(arquivo) {
    simularArmazenamento();
    cy.intercept({ method: "POST", pathname: /\/athletics\/\d+\/files$/ }).as("salvarArquivoDaAtletica");
    cy.get(at.campoArquivo).selectFile(`cypress/fixtures/${arquivo}`);
    cy.wait("@enviarParaArmazenamento");
    return cy.wait("@salvarArquivoDaAtletica");
  }

  arquivo(nome) {
    return cy.contains(at.arquivo, nome);
  }

  validarArquivo(nome, autor) {
    this.arquivo(nome).find("p").first().should("have.text", nome);
    this.arquivo(nome).find("p").eq(1).should("have.text", autor);
  }

  removerArquivo(nome) {
    cy.intercept("DELETE", "**/athletics/*/files/*").as("removerArquivoDaAtletica");
    this.arquivo(nome).find(at.removerArquivo).click();
    AppPage.confirmarDialogo();
    return cy.wait("@removerArquivoDaAtletica");
  }

  validarSemArquivos() {
    cy.get(at.arquivos).should("have.text", "Nenhum arquivo disponível ainda.");
  }

  // Fotos (o botão de remover só aparece com o mouse sobre a foto)
  enviarFoto(arquivo) {
    simularArmazenamento();
    cy.intercept({ method: "POST", pathname: /\/athletics\/\d+\/photos$/ }).as("salvarFoto");
    cy.get(at.campoFoto).selectFile(`cypress/fixtures/${arquivo}`);
    cy.wait("@enviarParaArmazenamento");
    return cy.wait("@salvarFoto");
  }

  validarFotos(quantidade) {
    cy.get(at.foto).should("have.length", quantidade);
    cy.get(at.foto).find("img").should("have.attr", "src").and("include", "/assets/img/icon-192.png");
  }

  removerPrimeiraFoto() {
    cy.intercept("DELETE", "**/athletics/*/photos/*").as("removerFoto");
    cy.get(at.foto).first().find(at.removerFoto).click({ force: true });
    AppPage.confirmarDialogo();
    return cy.wait("@removerFoto");
  }

  validarSemFotos() {
    cy.get(at.fotos).should("have.text", "Nenhuma foto enviada ainda.");
  }

  // Quem não gerencia a atlética só vê
  validarJanelaSomenteLeitura() {
    cy.get(at.caixaPublicar).should("not.be.visible");
    this.abrirAba("organograma");
    cy.get(el.organogramaAtletica.caixaAdicionar).should("not.be.visible");
    this.abrirAba("arquivos");
    cy.get(at.caixaArquivo).should("not.be.visible");
    this.abrirAba("fotos");
    cy.get(at.caixaFoto).should("not.be.visible");
  }
}

export default new AtleticaPage();
