import { EventosElements as el } from "../elements/EventosElements";

// Janela de detalhes do evento: dados, participar, editar/excluir, compra de ingresso (só até a
// tela de pagamento, com a resposta do pagamento simulada) e gerenciamento de ingressos.
const URL_PEDIDO = "**/api/web/payments/events/*/orders";
export const ERRO_PAGAMENTO_SIMULADO = "Pagamento desativado no ambiente de teste.";

class EventoDetalhePage {
  validarAberto() {
    cy.get(el.modalDetalhe).should("be.visible");
  }

  validarDados({ titulo, data, local, descricao, criador }) {
    this.validarAberto();
    cy.get(el.detalheTitulo).should("have.text", titulo);
    if (data) cy.get(el.detalheData).should("have.text", data);
    if (local) cy.get(el.detalheLocal).should("have.text", local);
    if (descricao) cy.get(el.detalheDescricao).should("have.text", descricao);
    if (criador) cy.get(el.detalheCriador).should("be.visible").and("have.text", `Criado por ${criador}`);
  }

  validarAcoesDeDono(visiveis) {
    cy.get(el.acoesDono).should(visiveis ? "be.visible" : "not.be.visible");
    if (visiveis) {
      cy.get(el.botaoEditar).should("be.visible");
      cy.get(el.botaoExcluir).should("be.visible");
    }
  }

  validarBotaoParticipar() {
    cy.get(el.botaoParticipar).should("be.visible").and("contain", "Participar");
  }

  validarAcessoOnline() {
    cy.get(el.acoes).should("contain", "Acessar Transmissão").and("contain", "YouTube").and("contain", "Zoom");
    cy.get(el.botaoParticipar).should("not.exist");
  }

  participar() {
    cy.intercept("POST", "**/api/web/events/*/confirm").as("confirmarPresenca");
    cy.get(el.botaoParticipar).click();
    cy.wait("@confirmarPresenca").its("response.statusCode").should("eq", 200);
  }

  validarPresencaConfirmada() {
    cy.get(el.telaSucesso).should("be.visible").and("contain", "Parabéns, você confirmou sua presença neste evento!");
  }

  fecharSucesso() {
    cy.get(el.botaoFecharSucesso).click();
    cy.get(el.modalDetalhe).should("not.be.visible");
  }

  editar() {
    cy.get(el.botaoEditar).click();
  }

  clicarEmExcluir() {
    cy.intercept("DELETE", "**/api/web/events/*").as("excluirEvento");
    cy.get(el.botaoExcluir).click();
  }

  esperarExclusao() {
    cy.wait("@excluirEvento").its("response.statusCode").should("eq", 200);
    cy.get(el.modalDetalhe).should("not.be.visible");
  }

  // ---------- Compra de ingresso ----------
  abrirCompra() {
    cy.get(el.botaoComprar).should("contain", "Comprar Ingresso").click();
    cy.get(el.telaCompra).should("be.visible").and("contain", "Comprar Ingresso");
  }

  informarQuantidade(quantidade) {
    cy.get(el.quantidadeCompra).clear();
    cy.get(el.quantidadeCompra).type(String(quantidade), { delay: 0 });
  }

  escolherIngresso(tipo) {
    cy.get(el.tipoIngresso(tipo === "Meia-entrada" ? "meia" : "inteira")).check();
  }

  validarResumo({ rotulo, preco, quantidade, total }) {
    cy.get(el.resumoRotulo).should("have.text", rotulo);
    cy.get(el.resumoPreco).should("have.text", preco);
    cy.get(el.resumoQuantidade).should("have.text", String(quantidade));
    cy.get(el.resumoTotal).should("have.text", total);
  }

  validarComprovantePedido(visivel) {
    cy.get(el.secaoComprovante).should(visivel ? "be.visible" : "not.be.visible");
  }

  validarAvisoDisponibilidade(texto) {
    cy.get(el.avisoDisponibilidade).should("be.visible").and("have.text", texto);
    cy.get(el.botaoPagamento).should("be.disabled");
  }

  validarPagamentoLiberado() {
    cy.get(el.avisoDisponibilidade).should("not.be.visible");
    cy.get(el.botaoPagamento).should("be.enabled");
  }

  tentarPagarSemEnviar() {
    cy.intercept("POST", URL_PEDIDO, cy.spy().as("pedidoIngresso"));
    cy.get(el.botaoPagamento).click();
  }

  validarNenhumPedido() {
    cy.get("@pedidoIngresso").should("not.have.been.called");
    cy.get(el.telaPagamento).should("not.be.visible");
  }

  // Nenhum pedido é criado: a resposta do servidor de pagamento é simulada com um erro, então a
  // tela não sai do HealphHub e nada é cobrado
  prosseguirParaPagamento() {
    cy.intercept("POST", URL_PEDIDO, { statusCode: 503, body: { error: ERRO_PAGAMENTO_SIMULADO } }).as("pedidoIngresso");
    cy.get(el.botaoPagamento).click();
    return cy.wait("@pedidoIngresso").its("request.body");
  }

  validarTelaDePagamento(mensagem) {
    cy.get(el.telaPagamento).should("be.visible").and("contain", "Mercado Pago / Mercado Livre");
    cy.get(el.falhaPagamento).should("be.visible").and("contain", "Pagamento não confirmado");
    cy.get(el.textoFalhaPagamento).should("have.text", mensagem);
  }

  // ---------- Gerenciar ingressos ----------
  validarTelaDeIngressos() {
    cy.get(el.telaIngressos).should("be.visible").and("contain", "Gerenciamento de Ingressos");
    cy.get(el.vendas).should("not.contain", "Carregando...");
  }

  linhaDeVendas(titulo) {
    return cy.contains(`${el.vendas} > div`, titulo);
  }

  validarVendas(titulo, texto) {
    this.linhaDeVendas(titulo).should("be.visible").and("contain", texto);
  }

  abrirPedidos(titulo, id) {
    cy.intercept("GET", `**/api/web/events/${id}/orders`).as("carregarPedidos");
    this.linhaDeVendas(titulo).find(".cursor-pointer").click();
    cy.wait("@carregarPedidos").its("response.statusCode").should("be.oneOf", [200, 304]);
  }

  validarPedidos(id, texto) {
    cy.get(el.painelPedidos(id)).should("be.visible").and("contain", texto);
  }

  // ---------- Agenda e perfil ----------
  validarNaAgenda(titulo) {
    cy.get(el.agendaInicio).should("contain", titulo);
  }

  validarMeusIngressos(texto) {
    cy.get(el.meusIngressos).should("be.visible").and("contain", texto);
  }
}

export default new EventoDetalhePage();
