import el from "../elements/InstituicoesElements";
import { CODIGO_VERIFICACAO, usarCodigoDeTeste } from "../api/InstituicoesApi";

const v = el.verificacao;
const j = el.janelaVerificacao;

// Verificação de vínculo (pela seção "Verificação" das configurações) e reivindicação (pelo botão
// da página). As duas usam a mesma janela.
class VerificacaoInstituicaoPage {
  abrirPeloPedidoDeVerificacao() {
    cy.intercept("GET", "**/api/web/institutions/*/verification").as("estadoDaVerificacao");
    cy.get(v.pedirVerificacao).should("be.visible").click();
    cy.wait("@estadoDaVerificacao");
    cy.get(j.janela).should("be.visible");
  }

  abrirPeloBotaoReivindicar() {
    cy.intercept("GET", "**/api/web/institutions/*/verification").as("estadoDaVerificacao");
    cy.get(el.botaoReivindicar).should("be.visible").click();
    cy.wait("@estadoDaVerificacao");
    cy.get(j.janela).should("be.visible");
  }

  validarTitulo(texto) {
    cy.get(j.titulo).should("have.text", texto);
  }

  validarReceitaIndisponivel(texto) {
    cy.get(j.botaoReceita).should("be.disabled");
    cy.get(j.receitaIndisponivel).should("be.visible").and("have.text", texto);
  }

  // Devolve a resposta do pedido de código
  pedirCodigo(email) {
    cy.intercept("POST", "**/api/web/institutions/*/verification/email").as("pedirCodigo");
    cy.get(j.email).clear();
    if (email) cy.get(j.email).type(email);
    cy.get(j.enviarCodigo).click();
  }

  esperarCodigoEnviado() {
    return cy.wait("@pedirCodigo");
  }

  validarCodigoEnviadoPara(email) {
    cy.get(j.codigoEnviadoPara)
      .should("be.visible")
      .and("have.text", `Enviamos um código de 6 dígitos para ${email}. Ele vale por 30 minutos.`);
  }

  // O e-mail não sai no ambiente local: o pedido recebe pelo banco o código fixo dos testes
  digitarCodigoRecebido(idInstituicao) {
    usarCodigoDeTeste(idInstituicao);
    this.confirmarCodigo(CODIGO_VERIFICACAO);
  }

  confirmarCodigo(codigo) {
    cy.intercept("POST", "**/api/web/institutions/*/verification/confirm").as("confirmarCodigo");
    cy.get(j.codigo).clear();
    cy.get(j.codigo).type(codigo);
    cy.get(j.confirmarCodigo).click();
    return cy.wait("@confirmarCodigo");
  }

  validarErro(texto) {
    cy.get(j.erro).should("be.visible").and("have.text", texto);
  }

  validarJanelaFechada() {
    cy.get(j.janela).should("not.be.visible");
  }

  validarPedidoAtual(texto) {
    cy.get(j.pedidoAtual).should("be.visible").and("contain.text", texto);
  }

  // ---------- Seção "Verificação" das configurações ----------
  validarSelo(texto) {
    cy.get(v.selo).should("contain.text", texto);
  }

  validarDetalhe(texto) {
    cy.get(v.detalhes).should("contain.text", texto);
  }

  validarSemPedirVerificacao() {
    cy.get(v.pedirVerificacao).should("not.be.visible");
  }

  validarReivindicacaoAberta(textos) {
    textos.forEach((texto) => cy.get(v.reivindicacoesAbertas).should("contain.text", texto));
  }

  // ---------- Página ----------
  validarBotaoReivindicar(visivel) {
    cy.get(el.botaoReivindicar).should(visivel ? "be.visible" : "not.be.visible");
  }
}

export default new VerificacaoInstituicaoPage();
