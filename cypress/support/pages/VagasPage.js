import el from "../elements/VagasElements";
import AppPage from "./AppPage";

// Botões de categoria do mural (texto da tela -> id do botão)
const CATEGORIAS = {
  "Todas as Vagas": "all",
  Plantões: "plantao",
  "Estágios & Residência": "estagio",
  "Emprego / Corpo Clínico": "emprego",
};

class VagasPage {
  // O mural e "minhas instituições" são carregados ao abrir a aba (ou já no carregamento da página):
  // registro as rotas, recarrego e espero as duas respostas.
  abrirTela() {
    cy.intercept("GET", "**/api/web/jobs").as("vagas");
    cy.intercept("GET", "**/api/web/institutions/mine").as("minhasInstituicoes");
    cy.reload();
    AppPage.navegarPara("Vagas");
    cy.wait("@vagas");
    cy.wait("@minhasInstituicoes");
    cy.get(el.tela).should("be.visible");
  }

  cartao(idVaga) {
    return cy.get(el.cartao(idVaga));
  }

  validarCartao(idVaga, textos) {
    this.cartao(idVaga).should("be.visible").within(() => {
      textos.forEach((texto) => cy.contains(texto).should("be.visible"));
    });
  }

  filtrarCategoria(nome) {
    cy.get(el.categoria(CATEGORIAS[nome])).click();
    cy.get(el.categoria(CATEGORIAS[nome])).should("have.class", "text-white");
  }

  filtrarProfissao(valor) {
    cy.get(el.filtroProfissao).select(valor);
  }

  buscar(texto) {
    cy.get(el.busca).clear();
    cy.get(el.busca).type(texto);
  }

  // Só olha as vagas criadas no cenário (pode haver outras no banco local)
  validarVisiveis(todas, visiveis) {
    todas.forEach(({ titulo, id }) => {
      cy.get(el.cartao(id)).should(visiveis.includes(titulo) ? "be.visible" : "not.be.visible");
    });
  }

  // ---------- Cabeçalho ----------
  validarConvite(texto) {
    cy.get(el.convitePublicar).should("be.visible").and("have.text", texto);
  }

  validarSemConvite() {
    cy.get(el.convitePublicar).should("not.be.visible");
  }

  validarBotao(nome, visivel) {
    const seletor = nome === "Publicar vaga" ? el.botaoPublicar : el.botaoGerenciar;
    cy.get(seletor).should(visivel ? "be.visible" : "not.be.visible");
  }

  // ---------- Candidatura ----------
  abrirCandidatura(idVaga, textoEsperado) {
    this.cartao(idVaga).find(el.botaoCandidatar).click();
    cy.get(el.modalCandidatura).should("be.visible");
    cy.get(el.vagaDaCandidatura).should("have.text", textoEsperado);
  }

  anexarCurriculo(arquivo) {
    cy.get(el.curriculo).selectFile(`cypress/fixtures/${arquivo}`);
    cy.get(el.curriculo).should(($campo) => expect($campo[0].files[0].name).to.eq(arquivo));
  }

  // Devolve a requisição de candidatura (pedido e resposta)
  enviarCandidatura(mensagem) {
    cy.intercept("POST", "**/api/web/institutions/*/jobs/*/apply").as("candidatura");
    if (mensagem) cy.get(el.mensagemCandidatura).type(mensagem);
    cy.get(el.botaoEnviarCandidatura).click();
    return cy.wait("@candidatura");
  }

  validarSucessoCandidatura() {
    cy.get(el.sucessoCandidatura).should("be.visible");
    cy.get(el.tituloModalCandidatura).should("have.text", "Candidatura enviada!");
  }

  fecharSucessoCandidatura() {
    cy.get(el.botaoFecharSucesso).click();
    cy.get(el.modalCandidatura).should("not.be.visible");
  }

  validarJaCandidatado(idVaga) {
    this.cartao(idVaga).should("contain.text", "Candidatura enviada");
    this.cartao(idVaga).find(el.botaoCandidatar).should("not.exist");
  }

  validarErroCandidatura(texto) {
    cy.get(el.erroCandidatura).should("be.visible").and("have.text", texto);
  }

  // ---------- Minhas candidaturas ----------
  abrirMinhasCandidaturas() {
    cy.intercept("GET", "**/api/web/jobs/applications/mine").as("minhasCandidaturas");
    cy.get(el.botaoMinhasCandidaturas).click();
    cy.wait("@minhasCandidaturas");
    cy.get(el.telaCandidaturas).should("be.visible");
  }

  candidatura(tituloVaga) {
    return cy.contains(el.cartaoCandidatura, tituloVaga);
  }

  validarCandidatura(tituloVaga, textos) {
    this.candidatura(tituloVaga).should("be.visible").within(() => {
      textos.forEach((texto) => cy.contains(texto).should("be.visible"));
    });
  }

  retirarCandidatura(tituloVaga) {
    cy.intercept("DELETE", "**/api/web/jobs/applications/*").as("retirar");
    this.candidatura(tituloVaga).find(el.botaoRetirar).click();
    AppPage.confirmarDialogo();
    cy.wait("@retirar").its("response.statusCode").should("eq", 200);
  }

  validarSemRetirar(tituloVaga) {
    this.candidatura(tituloVaga).find(el.botaoRetirar).should("not.exist");
  }

  validarSemCandidaturas() {
    cy.get(el.listaCandidaturas).should("contain.text", "Você ainda não se candidatou a nenhuma vaga.");
  }
}

export default new VagasPage();
