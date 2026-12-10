import { When, Then } from "@badeball/cypress-cucumber-preprocessor";
import AppPage from "../pages/AppPage";
import EventoDetalhePage, { ERRO_PAGAMENTO_SIMULADO } from "../pages/EventoDetalhePage";
import { EVENTO_PADRAO } from "../eventosDados";

function meuNome() {
  return cy.window({ log: false }).then((win) => JSON.parse(win.localStorage.getItem("healphhub_user")).name);
}

// ---------- Detalhes ----------
Then("devo ver os detalhes do evento criado por mim", () => {
  meuNome().then((nome) =>
    cy.get("@evento").then(({ title }) =>
      EventoDetalhePage.validarDados({ titulo: title, data: EVENTO_PADRAO.date, local: EVENTO_PADRAO.location, descricao: EVENTO_PADRAO.description, criador: nome })
    )
  );
});

Then("devo ver os detalhes do evento criado por essa pessoa", () => {
  cy.get("@pessoa").then(({ nome }) =>
    cy.get("@evento").then(({ title }) => EventoDetalhePage.validarDados({ titulo: title, criador: nome }))
  );
});

Then("devo poder editar e excluir o evento", () => {
  EventoDetalhePage.validarAcoesDeDono(true);
});

Then("não devo poder editar nem excluir o evento", () => {
  EventoDetalhePage.validarAcoesDeDono(false);
  EventoDetalhePage.validarBotaoParticipar();
});

Then("devo ver o acesso à transmissão sem o botão Participar", () => {
  EventoDetalhePage.validarAcessoOnline();
});

When("edito o evento", () => {
  EventoDetalhePage.editar();
});

When("excluo o evento", () => {
  EventoDetalhePage.clicarEmExcluir();
  AppPage.confirmarDialogo();
  EventoDetalhePage.esperarExclusao();
});

// ---------- Participar ----------
When("confirmo presença no evento", () => {
  EventoDetalhePage.participar();
});

Then("devo ver a confirmação de presença", () => {
  EventoDetalhePage.validarPresencaConfirmada();
});

When("fecho a confirmação de presença", () => {
  EventoDetalhePage.fecharSucesso();
});

Then("devo ver o evento {string} na minha Agenda", (titulo) => {
  EventoDetalhePage.validarNaAgenda(titulo);
});

// ---------- Compra de ingresso (só até a tela de pagamento) ----------
When("abro a compra de ingresso", () => {
  EventoDetalhePage.abrirCompra();
});

When("informo {int} ingresso(s)", (quantidade) => {
  EventoDetalhePage.informarQuantidade(quantidade);
});

When("escolho o ingresso {string}", (tipo) => {
  EventoDetalhePage.escolherIngresso(tipo);
});

Then(
  "o resumo deve mostrar {string} a {string}, quantidade {int} e total {string}",
  (rotulo, preco, quantidade, total) => {
    EventoDetalhePage.validarResumo({ rotulo, preco, quantidade, total });
  }
);

Then("o envio do comprovante de meia-entrada deve estar {string}", (estado) => {
  EventoDetalhePage.validarComprovantePedido(estado === "visível");
});

Then("devo ver o aviso de disponibilidade {string}", (texto) => {
  EventoDetalhePage.validarAvisoDisponibilidade(texto);
});

Then("o pagamento deve estar liberado", () => {
  EventoDetalhePage.validarPagamentoLiberado();
});

When("tento prosseguir para o pagamento", () => {
  EventoDetalhePage.tentarPagarSemEnviar();
});

Then("nenhum pedido de ingresso deve ser criado", () => {
  EventoDetalhePage.validarNenhumPedido();
});

When("prossigo para o pagamento", () => {
  EventoDetalhePage.prosseguirParaPagamento().then((corpo) => cy.wrap(corpo, { log: false }).as("pedidoEnviado"));
});

Then("o pedido deve ser de {int} ingresso(s) {string} sem comprovante", (quantidade, tipo) => {
  cy.get("@pedidoEnviado").should("deep.equal", { ticketType: tipo, quantity: quantidade, proofUrl: null });
});

Then("devo ver a tela de pagamento com o aviso do ambiente de teste", () => {
  EventoDetalhePage.validarTelaDePagamento(ERRO_PAGAMENTO_SIMULADO);
});

// ---------- Gerenciar ingressos e perfil ----------
Then("devo ver o gerenciamento de ingressos", () => {
  EventoDetalhePage.validarTelaDeIngressos();
});

Then("o evento {string} deve mostrar {string}", (titulo, texto) => {
  EventoDetalhePage.validarVendas(titulo, texto);
});

When("abro os pedidos do evento {string}", (titulo) => {
  cy.get("@evento").then(({ id }) => EventoDetalhePage.abrirPedidos(titulo, id));
});

Then("devo ver o aviso {string} nos pedidos", (texto) => {
  cy.get("@evento").then(({ id }) => EventoDetalhePage.validarPedidos(id, texto));
});

Then("devo ver {string} em Meus Ingressos", (texto) => {
  EventoDetalhePage.validarMeusIngressos(texto);
});
